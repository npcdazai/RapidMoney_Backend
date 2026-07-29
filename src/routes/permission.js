const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');

// Permission Management Routes
router.post('/create', authMiddleware, checkPermission('permissions.manage'), permissionController.createPermission);
router.get('/list', authMiddleware, checkPermission('permissions.view'), permissionController.listPermissions);
router.get('/modules', authMiddleware, checkPermission('permissions.view'), permissionController.getAvailableModules);
router.get('/module/:module', authMiddleware, checkPermission('permissions.view'), permissionController.getPermissionsByModule);
router.get('/get/:id', authMiddleware, checkPermission('permissions.view'), permissionController.getPermissionById);
router.put('/update/:id', authMiddleware, checkPermission('permissions.manage'), permissionController.updatePermission);
router.delete('/delete/:id', authMiddleware, checkPermission('permissions.manage'), permissionController.deletePermission);

module.exports = router; 