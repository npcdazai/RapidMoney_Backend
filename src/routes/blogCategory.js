const express = require('express');
const router = express.Router();
const blogCategoryController = require('../controllers/blogCategoryController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');

router.post('/create', authMiddleware, checkPermission('blog-categories.create'), activityLogMiddleware({
  module: 'blog-categories',
  action: 'create',
  entityType: 'BlogCategory',
  getEntityId: entityExtractors.getEntityIdFromResponse,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), blogCategoryController.createCategory);
router.put('/update/:id', authMiddleware, checkPermission('blog-categories.update'), activityLogMiddleware({
  module: 'blog-categories',
  action: 'update',
  entityType: 'BlogCategory',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), blogCategoryController.updateCategory);
router.get('/list', authMiddleware, checkPermission('blog-categories.view'), blogCategoryController.listCategories);
router.get('/get/:id', authMiddleware, checkPermission('blog-categories.view'), blogCategoryController.getCategoryById);
router.delete('/delete/:id', authMiddleware, checkPermission('blog-categories.delete'), activityLogMiddleware({
  module: 'blog-categories',
  action: 'delete',
  entityType: 'BlogCategory',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest
}), blogCategoryController.deleteCategory);
router.get('/public/list', blogCategoryController.publicListCategories);

module.exports = router; 