import * as functions from 'firebase-functions';
import { punchClock } from './api/punchClock';
import { approveEvent } from './api/approveEvent';
import { exportReport } from './api/exportReport';
import { closeLongOpenShifts } from './api/closeLongOpenShifts.scheduled';

// Export all functions
export const api = functions.https.onRequest(async (req, res) => {
  const path = req.path.split('/').filter(p => p);
  
  // Remove the first element which is 'api'
  path.shift();
  
  // Route to appropriate function based on path
  switch (path[0]) {
    case 'punchClock':
      return punchClock(req, res);
    case 'approveEvent':
      return approveEvent(req, res);
    case 'exportReport':
      return exportReport(req, res);
    default:
      res.status(404).send({ error: 'Function not found' });
  }
});

// Export scheduled functions
export { closeLongOpenShifts };