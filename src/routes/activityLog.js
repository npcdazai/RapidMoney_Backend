const express = require('express');
const router = express.Router();
const ActivityLogController = require('../controllers/activityLogController');
const authMiddleware = require('../middlewares/authMiddleware');

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Get all activity logs (admin only)
router.get('/', ActivityLogController.getActivityLogs);

// Get activity logs for a specific entity
router.get('/entity/:entityType/:entityId', ActivityLogController.getEntityActivityLogs);

// Get user activity summary
router.get('/user/:userId/summary', ActivityLogController.getUserActivitySummary);

// Get current user's activity logs
router.get('/my-logs', ActivityLogController.getMyActivityLogs);

// Clean up old activity logs (admin only)
router.post('/cleanup', ActivityLogController.cleanupOldLogs);

module.exports = router; 