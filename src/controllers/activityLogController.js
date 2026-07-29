const ActivityLogService = require('../services/activityLogService');
const { successResponse, errorResponse } = require('../utils/response');
const messages = require('../utils/messages');

class ActivityLogController {
  /**
   * Get all activity logs with pagination and filters
   */
  static async getActivityLogs(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        module,
        action,
        entityType,
        userId,
        startDate,
        endDate
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        module,
        action,
        entityType,
        userId: userId ? parseInt(userId) : undefined,
        startDate,
        endDate
      };

      const result = await ActivityLogService.getActivityLogs(options);

      return successResponse(
        res,
        messages.ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY,
        result,
        200
      );
    } catch (error) {
      console.error('Error getting activity logs:', error);
      return errorResponse(
        res,
        messages.ACTIVITY_LOGS_RETRIEVAL_FAILED,
        500,
        null
      );
    }
  }

  /**
   * Get activity logs for a specific entity
   */
  static async getEntityActivityLogs(req, res) {
    try {
      const { entityType, entityId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      if (!entityType || !entityId) {
              return errorResponse(
        res,
        messages.INVALID_ENTITY_PARAMETERS,
        400,
        null
      );
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await ActivityLogService.getEntityActivityLogs(
        entityType,
        parseInt(entityId),
        options
      );

      return successResponse(
        res,
        messages.ENTITY_ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY,
        result,
        200
      );
    } catch (error) {
      console.error('Error getting entity activity logs:', error);
      return errorResponse(
        res,
        messages.ENTITY_ACTIVITY_LOGS_RETRIEVAL_FAILED,
        500,
        null
      );
    }
  }

  /**
   * Get user activity summary
   */
  static async getUserActivitySummary(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
              return errorResponse(
        res,
        messages.USER_ID_REQUIRED,
        400,
        null
      );
      }

      const result = await ActivityLogService.getUserActivitySummary(parseInt(userId));

      return successResponse(
        res,
        messages.USER_ACTIVITY_SUMMARY_RETRIEVED_SUCCESSFULLY,
        result,
        200
      );
    } catch (error) {
      console.error('Error getting user activity summary:', error);
      return errorResponse(
        res,
        messages.USER_ACTIVITY_SUMMARY_RETRIEVAL_FAILED,
        500,
        null
      );
    }
  }

  /**
   * Get activity logs for the current user
   */
  static async getMyActivityLogs(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        userId
      };

      const result = await ActivityLogService.getActivityLogs(options);

      return successResponse(
        res,
        messages.MY_ACTIVITY_LOGS_RETRIEVED_SUCCESSFULLY,
        result,
        200
      );
    } catch (error) {
      console.error('Error getting my activity logs:', error);
      return errorResponse(
        res,
        messages.MY_ACTIVITY_LOGS_RETRIEVAL_FAILED,
        500,
        null
      );
    }
  }

  /**
   * Clean up old activity logs (admin only)
   */
  static async cleanupOldLogs(req, res) {
    try {
      const { daysToKeep = 365 } = req.body;

      // Check if user has admin permission
      if (!req.user.roles.some(role => 
        role.permissions.some(perm => 
          perm.slug === 'activity-logs.manage' || perm.slug === '*'
        )
      )) {
              return errorResponse(
        res,
        messages.INSUFFICIENT_PERMISSIONS,
        403,
        null
      );
      }

      const deletedCount = await ActivityLogService.cleanupOldLogs(parseInt(daysToKeep));

      return successResponse(
        res,
        messages.OLD_ACTIVITY_LOGS_CLEANED_UP_SUCCESSFULLY,
        { deletedCount },
        200
      );
    } catch (error) {
      console.error('Error cleaning up old logs:', error);
      return errorResponse(
        res,
        messages.OLD_ACTIVITY_LOGS_CLEANUP_FAILED,
        500,
        null
      );
    }
  }
}

module.exports = ActivityLogController; 