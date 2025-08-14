"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportReport = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage();
// Export report function
exports.exportReport = functions.https.onRequest(async (req, res) => {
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
        const { from, to, tenantId } = req.body;
        if (!from || !to || !tenantId) {
            res.status(400).send({ error: 'Missing required fields' });
            return;
        }
        // Validate date format
        const fromDate = new Date(from);
        const toDate = new Date(to);
        if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
            res.status(400).send({ error: 'Invalid date format' });
            return;
        }
        if (fromDate > toDate) {
            res.status(400).send({ error: 'From date cannot be after to date' });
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
        // Generate report data
        const reportData = await generateReportData(tenantId, fromDate, toDate);
        // Convert to CSV
        const csvContent = convertToCSV(reportData);
        // Save to Storage
        const year = fromDate.getFullYear();
        const month = String(fromDate.getMonth() + 1).padStart(2, '0');
        const fileName = `reports/${year}-${month}/report_${Date.now()}.csv`;
        const bucket = storage.bucket();
        const file = bucket.file(`tenants/${tenantId}/${fileName}`);
        await file.save(csvContent, {
            metadata: {
                contentType: 'text/csv',
            },
        });
        // Make file publicly readable
        await file.makePublic();
        // Get public URL
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/tenants/${tenantId}/${fileName}`;
        // Save report metadata to Firestore
        const report = {
            period: {
                from: fromDate,
                to: toDate
            },
            aggregates: reportData
        };
        await db.collection('tenants').doc(tenantId).collection('reports').add(report);
        // Return success response with URL
        res.status(200).send({
            success: true,
            url: publicUrl
        });
    }
    catch (error) {
        console.error('Error in exportReport function:', error);
        res.status(500).send({ error: 'Internal server error' });
    }
});
// Generate report data
async function generateReportData(tenantId, from, to) {
    // This is a simplified implementation
    // In a real application, you would aggregate actual shift data
    // Get all users in the tenant
    const usersSnapshot = await db.collection('tenants').doc(tenantId).collection('users').get();
    const users = usersSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
    // Generate dummy report data
    const reportData = users.map((user) => {
        var _a;
        return ({
            userId: user.id,
            userName: ((_a = user.personal) === null || _a === void 0 ? void 0 : _a.name) || 'Unknown',
            totalMinutes: Math.floor(Math.random() * 2400), // 0-40 hours
            breaksMinutes: Math.floor(Math.random() * 120), // 0-2 hours
            overtimeMinutes: Math.floor(Math.random() * 120), // 0-2 hours
            offsiteCount: Math.floor(Math.random() * 5) // 0-5 offsite events
        });
    });
    return reportData;
}
// Convert report data to CSV
function convertToCSV(data) {
    if (data.length === 0)
        return '';
    // Create header
    const headers = Object.keys(data[0]).join(',');
    // Create rows
    const rows = data.map(row => Object.values(row).map(value => `"${String(value).replace(/"/g, '""')}"`).join(','));
    return [headers, ...rows].join('\n');
}
//# sourceMappingURL=exportReport.js.map