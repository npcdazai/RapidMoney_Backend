'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Check if permissions already exist
      const existingPermissions = await queryInterface.sequelize.query(
        `SELECT COUNT(*) as count FROM "Permissions" WHERE slug IN ('activity-logs.view', 'activity-logs.manage')`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingPermissions[0].count > 0) {
        console.log('Activity log permissions already exist, skipping...');
        return;
      }

      // Insert activity log permissions
      await queryInterface.bulkInsert('Permissions', [
        {
          name: 'View Activity Logs',
          slug: 'activity-logs.view',
          module: 'Activity Logs',
          action: 'view',
          description: 'View system activity logs',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Manage Activity Logs',
          slug: 'activity-logs.manage',
          module: 'Activity Logs',
          action: 'manage',
          description: 'Manage and clean up activity logs',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);

      console.log('Activity log permissions created successfully');
    } catch (error) {
      console.error('Error creating activity log permissions:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // Remove activity log permissions
      await queryInterface.bulkDelete('Permissions', {
        slug: {
          [Sequelize.Op.in]: ['activity-logs.view', 'activity-logs.manage']
        }
      });

      console.log('Activity log permissions removed successfully');
    } catch (error) {
      console.error('Error removing activity log permissions:', error);
      throw error;
    }
  }
}; 