const express = require('express');
const router = express.Router();
const themeController = require('../controllers/themeController');
const authMiddleware = require('../middlewares/authMiddleware');
const { checkPermission, requireAdminRole } = require('../middlewares/permissionMiddleware');
const { activityLogMiddleware, entityExtractors } = require('../middlewares/activityLogMiddleware');

// Public endpoint consumed by RapidMoney_Frontend
router.get('/public/active', themeController.publicGetActiveTheme);

// Admin-only endpoints (requires Super Admin or Admin role + themes.* permission)
router.get(
  '/list',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.view'),
  themeController.listThemes
);

router.get(
  '/get/:id',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.view'),
  themeController.getThemeById
);

router.post(
  '/create',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.create'),
  activityLogMiddleware({
    module: 'themes',
    action: 'create',
    entityType: 'Theme',
    getEntityId: entityExtractors.getEntityIdFromResponse,
    getEntityName: entityExtractors.getEntityNameFromMultipleSources,
    getNewValues: entityExtractors.getNewValuesFromResponse,
  }),
  themeController.createTheme
);

router.put(
  '/update/:id',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.update'),
  activityLogMiddleware({
    module: 'themes',
    action: 'update',
    entityType: 'Theme',
    getEntityId: entityExtractors.getEntityIdFromParams,
    getEntityName: entityExtractors.getEntityNameFromMultipleSources,
    getOldValues: entityExtractors.getOldValuesFromRequest,
    getNewValues: entityExtractors.getNewValuesFromResponse,
  }),
  themeController.updateTheme
);

router.put(
  '/activate/:id',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.update'),
  activityLogMiddleware({
    module: 'themes',
    action: 'activate',
    entityType: 'Theme',
    getEntityId: entityExtractors.getEntityIdFromParams,
    getEntityName: entityExtractors.getEntityNameFromMultipleSources,
    getNewValues: entityExtractors.getNewValuesFromResponse,
  }),
  themeController.activateTheme
);

router.delete(
  '/delete/:id',
  authMiddleware,
  requireAdminRole,
  checkPermission('themes.delete'),
  activityLogMiddleware({
    module: 'themes',
    action: 'delete',
    entityType: 'Theme',
    getEntityId: entityExtractors.getEntityIdFromParams,
    getEntityName: entityExtractors.getEntityNameFromMultipleSources,
    getOldValues: entityExtractors.getOldValuesFromRequest,
  }),
  themeController.deleteTheme
);

module.exports = router;
