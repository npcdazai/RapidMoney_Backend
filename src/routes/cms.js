const express = require('express');
const router = express.Router();
const cmsController = require('../controllers/cmsController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');

router.post('/create', authMiddleware, checkPermission('cms.create'), activityLogMiddleware({
  module: 'cms',
  action: 'create',
  entityType: 'CMSPage',
  getEntityId: entityExtractors.getEntityIdFromResponse,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), cmsController.createPage);

router.put('/update/:id', authMiddleware, checkPermission('cms.update'), activityLogMiddleware({
  module: 'cms',
  action: 'update',
  entityType: 'CMSPage',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), cmsController.updatePage);

// New approval endpoints
router.post('/approve/:id', authMiddleware, checkPermission('cms.approve'), activityLogMiddleware({
  module: 'cms',
  action: 'approve',
  entityType: 'CMSPage',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), cmsController.approveChanges);

// Add separate route for reject action to ensure proper logging
router.post('/reject/:id', authMiddleware, checkPermission('cms.approve'), activityLogMiddleware({
  module: 'cms',
  action: 'reject',
  entityType: 'CMSPage',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), cmsController.rejectChanges);

router.get('/pending-approvals', authMiddleware, checkPermission('cms.approve'), cmsController.getPendingApprovals);

router.get('/change-diff/:id', authMiddleware, checkPermission('cms.approve'), cmsController.getChangeDiff);

router.get('/list', authMiddleware, checkPermission('cms.view'), cmsController.listPages);
router.get('/get/:id', authMiddleware, checkPermission('cms.view'), cmsController.getPageById);
router.get('/public/:slug', cmsController.getPageBySlug);

module.exports = router; 