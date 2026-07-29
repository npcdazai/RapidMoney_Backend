const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');
const { testEmailConfig } = require('../utils/email');

// Test email configuration (for debugging)
router.get('/test-email', async (req, res) => {
  try {
    const isValid = await testEmailConfig();
    if (isValid) {
      res.json({ success: true, message: 'Email configuration is valid' });
    } else {
      res.status(500).json({ success: false, message: 'Email configuration is invalid' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin creates user (no password)
router.post('/admin/create-user', authMiddleware, checkPermission('users.create'), activityLogMiddleware({
  module: 'users',
  action: 'create',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromResponse,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.createUser);

// User sets password via token
router.post('/set-password', activityLogMiddleware({
  module: 'users',
  action: 'set-password',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromSetPasswordRequest,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.setPassword);

// User login
router.post('/login', activityLogMiddleware({
  module: 'users',
  action: 'login',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromLoginResponse,
  getEntityName: entityExtractors.getEntityNameFromLoginResponse,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.login);

// User logout
router.post('/logout', activityLogMiddleware({
  module: 'users',
  action: 'logout',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromLogoutRequest,
  getEntityName: entityExtractors.getEntityNameFromLogoutRequest
}), authController.logout);

// Get current user details
router.get('/me', authMiddleware, authController.me);

// Update user details
router.put('/update', authMiddleware, checkPermission('users.update'), activityLogMiddleware({
  module: 'users',
  action: 'self-update',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromRequest,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromBody
}), authController.updateUser);

// Admin update any user by ID
router.put('/admin/users/:userId', authMiddleware, checkPermission('users.update'), activityLogMiddleware({
  module: 'users',
  action: 'update',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.updateUserById);

// Admin get users list with search and pagination
router.get('/admin/users', authMiddleware, checkPermission('users.view'), authController.getUsers);

// Admin get user by ID
router.get('/admin/users/:userId', authMiddleware, checkPermission('users.view'), authController.getUserById);

// Admin force logout user (terminate all sessions)
router.post('/admin/users/:userId/force-logout', authMiddleware, checkPermission('users.update'), activityLogMiddleware({
  module: 'users',
  action: 'force-logout',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest
}), authController.forceLogoutUser);

// Forgot password
router.post('/forgot-password', activityLogMiddleware({
  module: 'users',
  action: 'forgot-password',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromForgotPasswordRequest,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.forgotPassword);
 
// Reset password
router.post('/reset-password', activityLogMiddleware({
  module: 'users',
  action: 'password-reset',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromResetPasswordRequest,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), authController.resetPassword);

module.exports = router; 