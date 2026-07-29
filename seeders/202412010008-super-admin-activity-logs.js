'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Get Super Admin role ID
      const superAdminRole = await queryInterface.sequelize.query(
        `SELECT id FROM "Roles" WHERE name = 'Super Admin' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (superAdminRole.length === 0) {
        console.log('Super Admin role not found, skipping...');
        return;
      }

      const roleId = superAdminRole[0].id;

      // Get activity log permission IDs
      const activityLogPermissions = await queryInterface.sequelize.query(
        `SELECT id FROM "Permissions" WHERE slug IN ('activity-logs.view', 'activity-logs.manage')`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (activityLogPermissions.length === 0) {
        console.log('Activity log permissions not found, skipping...');
        return;
      }

      // Check if permissions are already assigned
      const existingAssignments = await queryInterface.sequelize.query(
        `SELECT COUNT(*) as count FROM "RolePermissions" WHERE "roleId" = ? AND "permissionId" IN (?)`,
        {
          replacements: [roleId, activityLogPermissions.map(p => p.id)],
          type: Sequelize.QueryTypes.SELECT
        }
      );

      if (existingAssignments[0].count > 0) {
        console.log('Activity log permissions already assigned to Super Admin, skipping...');
        return;
      }

      // Assign permissions to Super Admin role
      const rolePermissionData = activityLogPermissions.map(permission => ({
        roleId: roleId,
        permissionId: permission.id,
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      await queryInterface.bulkInsert('RolePermissions', rolePermissionData);

      console.log('Activity log permissions assigned to Super Admin successfully');
    } catch (error) {
      console.error('Error assigning activity log permissions to Super Admin:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // Get Super Admin role ID
      const superAdminRole = await queryInterface.sequelize.query(
        `SELECT id FROM "Roles" WHERE name = 'Super Admin' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (superAdminRole.length === 0) {
        console.log('Super Admin role not found, skipping...');
        return;
      }

      const roleId = superAdminRole[0].id;

      // Get activity log permission IDs
      const activityLogPermissions = await queryInterface.sequelize.query(
        `SELECT id FROM "Permissions" WHERE slug IN ('activity-logs.view', 'activity-logs.manage')`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (activityLogPermissions.length === 0) {
        console.log('Activity log permissions not found, skipping...');
        return;
      }

      // Remove permissions from Super Admin role
      await queryInterface.bulkDelete('RolePermissions', {
        roleId: roleId,
        permissionId: {
          [Sequelize.Op.in]: activityLogPermissions.map(p => p.id)
        }
      });

      console.log('Activity log permissions removed from Super Admin successfully');
    } catch (error) {
      console.error('Error removing activity log permissions from Super Admin:', error);
      throw error;
    }
  }
}; 