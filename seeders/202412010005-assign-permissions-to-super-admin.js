'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Get the Super Admin role
      const superAdminRole = await queryInterface.sequelize.query(
        'SELECT id FROM "Roles" WHERE name = :name',
        {
          replacements: { name: 'Super Admin' },
          type: Sequelize.QueryTypes.SELECT
        }
      );

      if (superAdminRole.length === 0) {
        console.log('Super Admin role not found');
        return;
      }

      const roleId = superAdminRole[0].id;

      // Get all active permissions
      const allPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\'',
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (allPermissions.length === 0) {
        console.log('No permissions found');
        return;
      }

      // Check existing role-permission associations
      const existingAssociations = await queryInterface.sequelize.query(
        'SELECT "permissionId" FROM "RolePermissions" WHERE "roleId" = :roleId',
        {
          replacements: { roleId },
          type: Sequelize.QueryTypes.SELECT
        }
      );

      const existingPermissionIds = existingAssociations.map(assoc => assoc.permissionId);

      // Create new role-permission associations for permissions not already assigned
      const newRolePermissions = [];
      allPermissions.forEach(permission => {
        if (!existingPermissionIds.includes(permission.id)) {
          newRolePermissions.push({
            roleId: roleId,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      });

      if (newRolePermissions.length > 0) {
        await queryInterface.bulkInsert('RolePermissions', newRolePermissions, {});
        console.log(`Assigned ${newRolePermissions.length} permissions to Super Admin role`);
      } else {
        console.log('All permissions already assigned to Super Admin role');
      }

    } catch (error) {
      console.error('Error assigning permissions to Super Admin:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      // Get the Super Admin role
      const superAdminRole = await queryInterface.sequelize.query(
        'SELECT id FROM "Roles" WHERE name = :name',
        {
          replacements: { name: 'Super Admin' },
          type: Sequelize.QueryTypes.SELECT
        }
      );

      if (superAdminRole.length === 0) {
        return;
      }

      const roleId = superAdminRole[0].id;

      // Remove all role-permission associations for Super Admin
      await queryInterface.bulkDelete('RolePermissions', {
        roleId: roleId
      }, {});

      console.log('Removed all permissions from Super Admin role');
    } catch (error) {
      console.error('Error removing permissions from Super Admin:', error);
      throw error;
    }
  }
}; 