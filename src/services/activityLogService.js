const { ActivityLog } = require('../../models');

class ActivityLogService {
  /**
   * Log an activity
   * @param {Object} data - Activity log data
   * @param {number} data.userId - ID of user who performed the action
   * @param {string} data.module - Module name (users, roles, blogs, cms)
   * @param {string} data.action - Action performed (create, update, delete, activate, deactivate)
   * @param {string} data.entityType - Type of entity (User, Role, Blog, CMSPage)
   * @param {number} data.entityId - ID of the entity
   * @param {string} data.entityName - Name/title of the entity
   * @param {Object} data.oldValues - Old values (for updates)
   * @param {Object} data.newValues - New values (for updates)
   * @param {string} data.ipAddress - IP address
   * @param {string} data.userAgent - User agent string
   * @param {string} data.description - Human readable description
   * @param {Object} data.metadata - Additional metadata
   */
  static async logActivity(data) {
    try {
      const {
        userId,
        module,
        action,
        entityType,
        entityId,
        entityName,
        oldValues,
        newValues,
        ipAddress,
        userAgent,
        description,
        metadata
      } = data;

      // Validate required fields
      if (!userId || !module || !action || !entityType || !entityId) {
        console.error('Missing required fields for activity log:', {
          userId: !!userId,
          module: !!module,
          action: !!action,
          entityType: !!entityType,
          entityId: !!entityId,
          data: data
        });
        throw new Error('Missing required fields for activity log');
      }

      // Create the activity log entry
      try {
        const activityLog = await ActivityLog.create({
          userId,
          module,
          action,
          entityType,
          entityId,
          entityName,
          oldValues: oldValues ? JSON.stringify(oldValues) : null,
          newValues: newValues ? JSON.stringify(newValues) : null,
          ipAddress,
          userAgent,
          description,
          metadata: metadata ? JSON.stringify(metadata) : null
        });

        return activityLog;
      } catch (dbError) {
        console.error('Database error creating activity log:', dbError);
        throw new Error(`Database error: ${dbError.message}`);
      }
    } catch (error) {
      console.error('Error logging activity:', error);
      // Don't throw error to avoid breaking main functionality
      return null;
    }
  }

  /**
   * Get activity logs with pagination and filters
   * @param {Object} options - Query options
   * @param {number} options.page - Page number
   * @param {number} options.limit - Items per page
   * @param {string} options.module - Filter by module
   * @param {string} options.action - Filter by action
   * @param {string} options.entityType - Filter by entity type
   * @param {number} options.userId - Filter by user who performed action
   * @param {string} options.startDate - Start date filter
   * @param {string} options.endDate - End date filter
   */
  static async getActivityLogs(options = {}) {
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
      } = options;

      const offset = (page - 1) * limit;
      const where = {};

      // Apply filters
      if (module) where.module = module;
      if (action) where.action = action;
      if (entityType) where.entityType = entityType;
      if (userId) where.userId = userId;

      // Date range filter
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) where.createdAt[require('sequelize').Op.gte] = new Date(startDate);
        if (endDate) where.createdAt[require('sequelize').Op.lte] = new Date(endDate);
      }

      const { count, rows } = await ActivityLog.findAndCountAll({
        where,
        include: [
          {
            model: require('../../models').User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        data: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      console.error('Error getting activity logs:', error);
      throw error;
    }
  }

  /**
   * Get activity logs for a specific entity
   * @param {string} entityType - Type of entity
   * @param {number} entityId - ID of the entity
   * @param {Object} options - Query options
   */
  static async getEntityActivityLogs(entityType, entityId, options = {}) {
    try {
      const { page = 1, limit = 20 } = options;
      const offset = (page - 1) * limit;

      const { count, rows } = await ActivityLog.findAndCountAll({
        where: {
          entityType,
          entityId
        },
        include: [
          {
            model: require('../../models').User,
            as: 'user',
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        data: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      console.error('Error getting entity activity logs:', error);
      throw error;
    }
  }

  /**
   * Get user activity summary
   * @param {number} userId - User ID
   */
  static async getUserActivitySummary(userId) {
    try {
      const activities = await ActivityLog.findAll({
        where: { userId },
        attributes: [
          'module',
          'action',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['module', 'action'],
        order: [['module', 'ASC'], ['action', 'ASC']]
      });

      return activities;
    } catch (error) {
      console.error('Error getting user activity summary:', error);
      throw error;
    }
  }

  /**
   * Clean up old activity logs (for maintenance)
   * @param {number} daysToKeep - Number of days to keep logs
   */
  static async cleanupOldLogs(daysToKeep = 365) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const deletedCount = await ActivityLog.destroy({
        where: {
          createdAt: {
            [require('sequelize').Op.lt]: cutoffDate
          }
        }
      });

      return deletedCount;
    } catch (error) {
      console.error('Error cleaning up old logs:', error);
      throw error;
    }
  }
}

module.exports = ActivityLogService; 