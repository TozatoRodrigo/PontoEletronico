import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { haversine } from '../utils/geo';
import { EventType } from '../types';

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// Punch clock function
export const punchClock = functions.https.onRequest(async (req, res) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Firebase-AppCheck');

  if (req.method === 'OPTIONS') {
    res.end();
    return;
  }

  try {
    // Validate App Check token
    // In a real implementation, you would validate the App Check token here
    // For now, we'll skip this validation for simplicity

    // Validate request body
    const { tenantId, type, lat, lon, accuracyM, deviceId } = req.body;
    
    if (!tenantId || !type || lat === undefined || lon === undefined || accuracyM === undefined || !deviceId) {
      res.status(400).send({ error: 'Missing required fields' });
      return;
    }
    
    // Validate user authentication
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send({ error: 'Missing or invalid authorization header' });
      return;
    }
    
    const idToken = authHeader.split('Bearer ')[1];
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const userId = decodedToken.uid;
    
    // Get tenant data
    const tenantDoc = await db.collection('tenants').doc(tenantId).get();
    if (!tenantDoc.exists) {
      res.status(404).send({ error: 'Tenant not found' });
      return;
    }
    
    const tenantData: any = tenantDoc.data();
    if (!tenantData) {
      res.status(500).send({ error: 'Error reading tenant data' });
      return;
    }
    
    // Check if user belongs to tenant
    const userDoc = await db.collection('tenants').doc(tenantId).collection('users').doc(userId).get();
    if (!userDoc.exists) {
      res.status(403).send({ error: 'User does not belong to this tenant' });
      return;
    }
    
    const userData: any = userDoc.data();
    if (!userData) {
      res.status(500).send({ error: 'Error reading user data' });
      return;
    }
    
    // Get user's policy
    const policyId = userData.employment?.policyId;
    if (!policyId) {
      res.status(400).send({ error: 'User has no assigned policy' });
      return;
    }
    
    const policyDoc = await db.collection('tenants').doc(tenantId).collection('policies').doc(policyId).get();
    if (!policyDoc.exists) {
      res.status(404).send({ error: 'Policy not found' });
      return;
    }
    
    const policyData: any = policyDoc.data();
    if (!policyData) {
      res.status(500).send({ error: 'Error reading policy data' });
      return;
    }
    
    // Validate event type sequence
    const lastEventQuery = await db.collection('tenants').doc(tenantId).collection('events')
      .where('userId', '==', userId)
      .orderBy('serverTime', 'desc')
      .limit(1)
      .get();
    
    let lastEvent: any = null;
    if (!lastEventQuery.empty) {
      const doc = lastEventQuery.docs[0];
      lastEvent = { id: doc.id, ...doc.data() };
    }
    
    // Validate event sequence
    if (!isValidEventSequence(lastEvent?.type, type)) {
      res.status(400).send({ error: 'Invalid event sequence' });
      return;
    }
    
    // Calculate location status
    let locationStatus: 'ONSITE' | 'OFFSITE' | 'UNKNOWN' = 'UNKNOWN';
    let distanceToGeofence = 0;
    
    if (tenantData.geofence && lat !== null && lon !== null) {
      distanceToGeofence = haversine(
        lat, 
        lon, 
        tenantData.geofence.center.lat, 
        tenantData.geofence.center.lon
      );
      
      if (accuracyM <= policyData.gpsAccuracyMaxM) {
        if (distanceToGeofence <= tenantData.geofence.radiusM) {
          locationStatus = 'ONSITE';
        } else {
          locationStatus = 'OFFSITE';
        }
      }
    }
    
    // Determine event status
    let status: 'OK' | 'PENDING' = 'OK';
    if (locationStatus === 'OFFSITE' && !policyData.allowOffsite) {
      status = 'PENDING';
    } else if (accuracyM > policyData.gpsAccuracyMaxM) {
      status = 'PENDING';
    }
    
    // Create event document
    const event: any = {
      userId,
      type,
      serverTime: new Date(),
      client: {
        lat,
        lon,
        accuracyM,
        capturedAt: new Date().toISOString(),
        deviceId
      },
      locationStatus,
      status,
      shiftId: lastEvent?.shiftId // Inherit shiftId from last event if exists
    };
    
    // Save event to Firestore
    const eventRef = await db.collection('tenants').doc(tenantId).collection('events').add(event);
    
    // Handle shift creation/update
    let shiftId = event.shiftId;
    
    if (type === 'CHECK_IN') {
      // Create new shift
      const shift: any = {
        userId,
        startEventId: eventRef.id,
        status: 'OPEN'
      };
      
      const shiftRef = await db.collection('tenants').doc(tenantId).collection('shifts').add(shift);
      shiftId = shiftRef.id;
      
      // Update event with shiftId
      await eventRef.update({ shiftId });
      event.shiftId = shiftId;
    } else if (shiftId && (type === 'CHECK_OUT')) {
      // Close existing shift
      const shiftRef = db.collection('tenants').doc(tenantId).collection('shifts').doc(shiftId);
      await shiftRef.update({ 
        endEventId: eventRef.id,
        status: 'CLOSED'
      });
    }
    
    // Return success response
    res.status(200).send({
      id: eventRef.id,
      ...event
    });
  } catch (error) {
    console.error('Error in punchClock function:', error);
    res.status(500).send({ error: 'Internal server error' });
  }
});

// Validate event sequence
function isValidEventSequence(lastEventType: EventType | undefined, currentEventType: EventType): boolean {
  if (!lastEventType) {
    // First event must be CHECK_IN
    return currentEventType === 'CHECK_IN';
  }
  
  switch (lastEventType) {
    case 'CHECK_IN':
      return currentEventType === 'BREAK_START' || currentEventType === 'CHECK_OUT';
    case 'BREAK_START':
      return currentEventType === 'BREAK_END';
    case 'BREAK_END':
      return currentEventType === 'CHECK_OUT' || currentEventType === 'BREAK_START';
    case 'CHECK_OUT':
      return currentEventType === 'CHECK_IN';
    default:
      return false;
  }
}