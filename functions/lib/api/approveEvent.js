"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.approveEvent = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();
// Approve event function
exports.approveEvent = functions.https.onRequest(async (req, res) => {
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
        const { eventId, status, tenantId } = req.body;
        if (!eventId || !status || !tenantId) {
            res.status(400).send({ error: 'Missing required fields' });
            return;
        }
        // Validate status
        if (status !== 'OK' && status !== 'REJECTED') {
            res.status(400).send({ error: 'Invalid status' });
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
        // Check if user is admin or manager
        const userDoc = await db.collection('tenants').doc(tenantId).collection('users').doc(userId).get();
        if (!userDoc.exists) {
            res.status(403).send({ error: 'User does not belong to this tenant' });
            return;
        }
        const userData = userDoc.data();
        if (!userData) {
            res.status(500).send({ error: 'Error reading user data' });
            return;
        }
        if (userData.role !== 'admin' && userData.role !== 'manager') {
            res.status(403).send({ error: 'Insufficient permissions' });
            return;
        }
        // Get event
        const eventRef = db.collection('tenants').doc(tenantId).collection('events').doc(eventId);
        const eventDoc = await eventRef.get();
        if (!eventDoc.exists) {
            res.status(404).send({ error: 'Event not found' });
            return;
        }
        const eventData = eventDoc.data();
        // Check if event is pending
        if (eventData.status !== 'PENDING') {
            res.status(400).send({ error: 'Event is not pending approval' });
            return;
        }
        // Save audit record
        const auditData = {
            actorUserId: userId,
            action: `EVENT_${status}`,
            target: {
                collection: 'events',
                id: eventId
            },
            before: { status: eventData.status },
            after: { status },
            ts: new Date()
        };
        await db.collection('tenants').doc(tenantId).collection('audit').add(auditData);
        // Update event status
        await eventRef.update({ status });
        // If event is rejected and it's a CHECK_OUT, we might need to reopen the shift
        if (status === 'REJECTED' && eventData.type === 'CHECK_OUT' && eventData.shiftId) {
            const shiftRef = db.collection('tenants').doc(tenantId).collection('shifts').doc(eventData.shiftId);
            await shiftRef.update({
                endEventId: admin.firestore.FieldValue.delete(),
                status: 'OPEN'
            });
        }
        // Return success response
        res.status(200).send({ success: true });
    }
    catch (error) {
        console.error('Error in approveEvent function:', error);
        res.status(500).send({ error: 'Internal server error' });
    }
});
//# sourceMappingURL=approveEvent.js.map