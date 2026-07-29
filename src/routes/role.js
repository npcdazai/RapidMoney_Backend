const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');

// Role Management Routes
router.post('/create', authMiddleware, checkPermission('roles.create'), activityLogMiddleware({
  module: 'roles',
  action: 'create',
  entityType: 'Role',
  getEntityId: entityExtractors.getEntityIdFromResponse,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), roleController.createRole);
router.get('/list', authMiddleware, checkPermission('roles.view'), roleController.listRoles);
router.get('/:id', authMiddleware, checkPermission('roles.view'), roleController.getRoleById);
router.put('/update/:id', authMiddleware, checkPermission('roles.update'), activityLogMiddleware({
  module: 'roles',
  action: 'update',
  entityType: 'Role',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), roleController.updateRole);
router.delete('/delete/:id', authMiddleware, checkPermission('roles.delete'), activityLogMiddleware({
  module: 'roles',
  action: 'delete',
  entityType: 'Role',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest
}), roleController.deleteRole);

// User Role Assignment Routes
router.post('/assign', authMiddleware, checkPermission('roles.update'), activityLogMiddleware({
  module: 'roles',
  action: 'role-assign',
  entityType: 'User',
  getEntityId: entityExtractors.getEntityIdFromBody,
  getEntityName: entityExtractors.getNameFromBody,
  getNewValues: entityExtractors.getNewValuesFromBody
}), roleController.assignRoleToUser);
router.get('/user/:userId', authMiddleware, checkPermission('roles.view'), roleController.getUserRoles);

module.exports = router; 