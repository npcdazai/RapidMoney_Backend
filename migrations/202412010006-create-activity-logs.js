'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ActivityLogs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      module: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Module name: users, roles, blogs, cms, etc.'
      },
      action: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Action performed: create, update, delete, activate, deactivate, etc.'
      },
      entityType: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Type of entity: User, Role, Blog, CMSPage, etc.'
      },
      entityId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'ID of the entity that was affected'
      },
      entityName: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: 'Name/title of the entity for easier identification'
      },
      oldValues: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'JSON string of old values (for updates)'
      },
      newValues: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'JSON string of new values (for updates)'
      },
      ipAddress: {
        type: Sequelize.STRING(45),
        allowNull: true,
        comment: 'IP address of the user who performed the action'
      },
      userAgent: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'User agent string'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Human readable description of the action'
      },
      metadata: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: 'Additional metadata in JSON format'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('ActivityLogs', ['userId']);
    await queryInterface.addIndex('ActivityLogs', ['module']);
    await queryInterface.addIndex('ActivityLogs', ['action']);
    await queryInterface.addIndex('ActivityLogs', ['entityType']);
    await queryInterface.addIndex('ActivityLogs', ['entityId']);
    await queryInterface.addIndex('ActivityLogs', ['createdAt']);
    await queryInterface.addIndex('ActivityLogs', ['module', 'action']);
    await queryInterface.addIndex('ActivityLogs', ['entityType', 'entityId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ActivityLogs');
  }
}; 