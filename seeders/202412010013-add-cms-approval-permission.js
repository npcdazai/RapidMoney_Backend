'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if permission already exists
      const existingPermission = await queryInterface.sequelize.query(
        `SELECT id FROM "Permissions" WHERE slug = 'cms.approve'`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingPermission.length > 0) {
        console.log('✅ CMS approval permission already exists');
        
        // Check if it's already assigned to Super Admin role
        const existingSuperAdminPermission = await queryInterface.sequelize.query(
          `SELECT rp.id FROM "RolePermissions" rp 
           JOIN "Roles" r ON r.id = rp."roleId" 
           WHERE r.name = 'Super Admin' AND rp."permissionId" = ?`,
          { 
            replacements: [existingPermission[0].id],
            type: Sequelize.QueryTypes.SELECT 
          }
        );

        // Check if it's already assigned to Admin role
        const existingAdminPermission = await queryInterface.sequelize.query(
          `SELECT rp.id FROM "RolePermissions" rp 
           JOIN "Roles" r ON r.id = rp."roleId" 
           WHERE r.name = 'Admin' AND rp."permissionId" = ?`,
          { 
            replacements: [existingPermission[0].id],
            type: Sequelize.QueryTypes.SELECT 
          }
        );

        // Assign to Super Admin if not already assigned
        if (existingSuperAdminPermission.length === 0) {
          const [superAdminRole] = await queryInterface.sequelize.query(
            `SELECT id FROM "Roles" WHERE name = 'Super Admin'`,
            { type: Sequelize.QueryTypes.SELECT }
          );

          if (superAdminRole) {
            await queryInterface.bulkInsert('RolePermissions', [
              {
                roleId: superAdminRole.id,
                permissionId: existingPermission[0].id,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            ], {});
            console.log('✅ CMS approval permission assigned to Super Admin role');
          }
        } else {
          console.log('✅ CMS approval permission already assigned to Super Admin role');
        }

        // Assign to Admin if not already assigned
        if (existingAdminPermission.length === 0) {
          const [adminRole] = await queryInterface.sequelize.query(
            `SELECT id FROM "Roles" WHERE name = 'Admin'`,
            { type: Sequelize.QueryTypes.SELECT }
          );

          if (adminRole) {
            await queryInterface.bulkInsert('RolePermissions', [
              {
                roleId: adminRole.id,
                permissionId: existingPermission[0].id,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            ], {});
            console.log('✅ CMS approval permission assigned to Admin role');
          }
        } else {
          console.log('✅ CMS approval permission already assigned to Admin role');
        }
        return;
      }

      // Add the new CMS approval permission
      await queryInterface.bulkInsert('Permissions', [
        {
          name: 'Approve CMS Page Updates',
          slug: 'cms.approve',
          module: 'CMS',
          action: 'approve',
          description: 'Approve CMS page updates',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ], {});

      // Get the permission ID
      const [permission] = await queryInterface.sequelize.query(
        `SELECT id FROM "Permissions" WHERE slug = 'cms.approve'`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (permission[0]) {
        // Find the Super Admin role by name
        const [superAdminRole] = await queryInterface.sequelize.query(
          `SELECT id FROM "Roles" WHERE name = 'Super Admin'`,
          { type: Sequelize.QueryTypes.SELECT }
        );

        // Find the Admin role by name
        const [adminRole] = await queryInterface.sequelize.query(
          `SELECT id FROM "Roles" WHERE name = 'Admin'`,
          { type: Sequelize.QueryTypes.SELECT }
        );

        const rolePermissions = [];

        // Assign to Super Admin role
        if (superAdminRole) {
          rolePermissions.push({
            roleId: superAdminRole.id,
            permissionId: permission[0].id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          console.log('✅ CMS approval permission assigned to Super Admin role');
        } else {
          console.log('⚠️ Super Admin role not found');
        }

        // Assign to Admin role
        if (adminRole) {
          rolePermissions.push({
            roleId: adminRole.id,
            permissionId: permission[0].id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          console.log('✅ CMS approval permission assigned to Admin role');
        } else {
          console.log('⚠️ Admin role not found');
        }

        // Insert all role permissions
        if (rolePermissions.length > 0) {
          await queryInterface.bulkInsert('RolePermissions', rolePermissions, {});
          console.log(`✅ CMS approval permission created and assigned to ${rolePermissions.length} roles`);
        } else {
          console.log('⚠️ No roles found, permission created but not assigned');
        }
      }
    } catch (error) {
      console.error('❌ Error in seeder:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the permission from role permissions
    await queryInterface.bulkDelete('RolePermissions', {
      permissionId: queryInterface.sequelize.literal(`(SELECT id FROM "Permissions" WHERE slug = 'cms.approve')`)
    });

    // Remove the permission
    await queryInterface.bulkDelete('Permissions', {
      slug: 'cms.approve'
    });
  }
}; 