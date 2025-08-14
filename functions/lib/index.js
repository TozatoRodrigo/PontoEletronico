"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeLongOpenShifts = exports.api = void 0;
const functions = require("firebase-functions");
const punchClock_1 = require("./api/punchClock");
const approveEvent_1 = require("./api/approveEvent");
const exportReport_1 = require("./api/exportReport");
const closeLongOpenShifts_scheduled_1 = require("./api/closeLongOpenShifts.scheduled");
Object.defineProperty(exports, "closeLongOpenShifts", { enumerable: true, get: function () { return closeLongOpenShifts_scheduled_1.closeLongOpenShifts; } });
// Export all functions
exports.api = functions.https.onRequest(async (req, res) => {
    const path = req.path.split('/').filter(p => p);
    // Remove the first element which is 'api'
    path.shift();
    // Route to appropriate function based on path
    switch (path[0]) {
        case 'punchClock':
            return (0, punchClock_1.punchClock)(req, res);
        case 'approveEvent':
            return (0, approveEvent_1.approveEvent)(req, res);
        case 'exportReport':
            return (0, exportReport_1.exportReport)(req, res);
        default:
            res.status(404).send({ error: 'Function not found' });
    }
});
//# sourceMappingURL=index.js.map