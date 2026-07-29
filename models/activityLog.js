'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ActivityLog extends Model {
    static associate(models) {
      // ActivityLog belongs to User (who performed the action)
      ActivityLog.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });
    }
  }

  ActivityLog.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    module: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'Module name: users, roles, blogs, cms, etc.'
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'Action performed: create, update, delete, activate, deactivate, etc.'
    },
    entityType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'Type of entity: User, Role, Blog, CMSPage, etc.'
    },
    entityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'ID of the entity that was affected'
    },
    entityName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Name/title of the entity for easier identification'
    },
    oldValues: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of old values (for updates)'
    },
    newValues: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON string of new values (for updates)'
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
      comment: 'IP address of the user who performed the action'
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'User agent string'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Human readable description of the action'
    },
    metadata: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Additional metadata in JSON format'
    }
  }, {
    sequelize,
    modelName: 'ActivityLog',
    tableName: 'ActivityLogs',
    timestamps: true,
    indexes: [
      {
        fields: ['userId']
      },
      {
        fields: ['module']
      },
      {
        fields: ['action']
      },
      {
        fields: ['entityType']
      },
      {
        fields: ['entityId']
      },
      {
        fields: ['createdAt']
      },
      {
        fields: ['module', 'action']
      },
      {
        fields: ['entityType', 'entityId']
      }
    ]
  });

  return ActivityLog;
}; 