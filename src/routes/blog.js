const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');

router.post('/create', authMiddleware, checkPermission('blogs.create'), activityLogMiddleware({
  module: 'blogs',
  action: 'create',
  entityType: 'Blog',
  getEntityId: entityExtractors.getEntityIdFromResponse,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), blogController.createBlog);
router.put('/update/:id', authMiddleware, checkPermission('blogs.update'), activityLogMiddleware({
  module: 'blogs',
  action: 'update',
  entityType: 'Blog',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest,
  getNewValues: entityExtractors.getNewValuesFromResponse
}), blogController.updateBlog);
router.get('/list', authMiddleware, checkPermission('blogs.view'), blogController.listBlogs);
router.get('/get/:id', authMiddleware, checkPermission('blogs.view'), blogController.getBlogById);
router.delete('/delete/:id', authMiddleware, checkPermission('blogs.delete'), activityLogMiddleware({
  module: 'blogs',
  action: 'delete',
  entityType: 'Blog',
  getEntityId: entityExtractors.getEntityIdFromParams,
  getEntityName: entityExtractors.getEntityNameFromMultipleSources,
  getOldValues: entityExtractors.getOldValuesFromRequest
}), blogController.deleteBlog);
router.get('/public/list', blogController.publicListBlogs);
router.get('/public/slug/:slug', blogController.publicGetBlogBySlug);

module.exports = router; 