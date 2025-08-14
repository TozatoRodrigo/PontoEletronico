"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeLongOpenShifts = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();
// Scheduled function to close long open shifts
exports.closeLongOpenShifts = functions.pubsub
    .schedule('every 30 minutes from 06:00 to 00:00')
    .timeZone('America/Sao_Paulo')
    .onRun(async (context) => {
    try {
        console.log('Running closeLongOpenShifts function');
        // Get all tenants
        const tenantsSnapshot = await db.collection('tenants').get();
        for (const tenantDoc of tenantsSnapshot.docs) {
            const tenantId = tenantDoc.id;
            console.log(`Processing tenant: ${tenantId}`);
            // Get tenant policies to determine max shift hours
            const policiesSnapshot = await db.collection('tenants').doc(tenantId).collection('policies').get();
            const policies = policiesSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
            // Process each policy
            for (const policy of policies) {
                const maxShiftHours = policy.maxShiftHours || 8;
                const maxShiftMs = maxShiftHours * 60 * 60 * 1000; // Convert to milliseconds
                const cutoffTime = new Date(Date.now() - maxShiftMs);
                console.log(`Processing policy: ${policy.id}, cutoff time: ${cutoffTime.toISOString()}`);
                // Find open shifts that started before cutoff time
                const openShiftsQuery = db.collection('tenants').doc(tenantId).collection('shifts')
                    .where('status', '==', 'OPEN')
                    .where('createdAt', '<', cutoffTime);
                const openShiftsSnapshot = await openShiftsQuery.get();
                for (const shiftDoc of openShiftsSnapshot.docs) {
                    const shiftData = shiftDoc.data();
                    console.log(`Closing shift: ${shiftDoc.id}`);
                    // Create automatic CHECK_OUT event
                    const autoCheckoutEvent = {
                        userId: shiftData.userId,
                        type: 'CHECK_OUT',
                        serverTime: new Date(),
                        client: {
                            lat: 0,
                            lon: 0,
                            accuracyM: 0,
                            capturedAt: new Date().toISOString(),
                            deviceId: 'SYSTEM'
                        },
                        locationStatus: 'UNKNOWN',
                        status: 'PENDING', // Mark as pending for admin review
                        shiftId: shiftDoc.id
                    };
                    // Save the automatic checkout event
                    const eventRef = await db.collection('tenants').doc(tenantId).collection('events').add(autoCheckoutEvent);
                    // Update shift to closed status
                    await shiftDoc.ref.update({
                        endEventId: eventRef.id,
                        status: 'CLOSED'
                    });
                    console.log(`Created automatic checkout event: ${eventRef.id} for shift: ${shiftDoc.id}`);
                }
            }
        }
        console.log('closeLongOpenShifts function completed');
        return null;
    }
    catch (error) {
        console.error('Error in closeLongOpenShifts function:', error);
        throw error;
    }
});
//# sourceMappingURL=closeLongOpenShifts.scheduled.js.map