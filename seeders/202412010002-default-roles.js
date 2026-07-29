'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if roles already exist
      const existingRoles = await queryInterface.sequelize.query(
        `SELECT COUNT(*) as count FROM "Roles"`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingRoles[0].count > 0) {
        console.log('✅ Some roles already exist. Checking for missing roles...');
        
        // Check which specific roles exist
        const existingRoleNames = await queryInterface.sequelize.query(
          `SELECT name FROM "Roles"`,
          { type: Sequelize.QueryTypes.SELECT }
        );
        
        const existingNames = existingRoleNames.map(r => r.name);
        console.log(`Existing roles: ${existingNames.join(', ')}`);
        
        // Define required roles
        const requiredRoles = [
          'Super Admin',
          'Admin', 
          'Content Manager',
          'Editor',
          'Viewer'
        ];
        
        // Find missing roles
        const missingRoles = requiredRoles.filter(name => !existingNames.includes(name));
        
        if (missingRoles.length > 0) {
          console.log(`⚠️ Missing roles: ${missingRoles.join(', ')}. Creating them...`);
          
          // Create missing roles
          const rolesToCreate = [];
          
          if (missingRoles.includes('Editor')) {
            rolesToCreate.push({
              name: 'Editor',
              description: 'Can create and edit content',
              status: 'Active',
              isSystem: true,
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
          
          if (missingRoles.includes('Viewer')) {
            rolesToCreate.push({
              name: 'Viewer',
              description: 'Read-only access to view content',
              status: 'Active',
              isSystem: true,
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
          
          if (rolesToCreate.length > 0) {
            await queryInterface.bulkInsert('Roles', rolesToCreate, {});
            console.log(`✅ Created ${rolesToCreate.length} missing roles`);
          }
        } else {
          console.log('✅ All required roles exist');
        }
        
        // Check if role permissions exist
        const existingRolePermissions = await queryInterface.sequelize.query(
          `SELECT COUNT(*) as count FROM "RolePermissions"`,
          { type: Sequelize.QueryTypes.SELECT }
        );

        if (existingRolePermissions[0].count > 0) {
          console.log('✅ Role permissions already exist. Skipping creation.');
          return;
        } else {
          console.log('⚠️ Roles exist but no role permissions found. Creating role permissions...');
        }
      } else {
        console.log('🆕 No roles found. Creating all 5 default roles...');
        
        // Create all 5 default roles
        const roles = [
          {
            name: 'Super Admin',
            description: 'Full system access with all permissions',
            status: 'Active',
            isSystem: true,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            name: 'Admin',
            description: 'Administrative access with most permissions',
            status: 'Active',
            isSystem: true,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            name: 'Content Manager',
            description: 'Can manage content including blogs and CMS pages',
            status: 'Active',
            isSystem: true,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            name: 'Editor',
            description: 'Can create and edit content',
            status: 'Active',
            isSystem: true,
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            name: 'Viewer',
            description: 'Read-only access to view content',
            status: 'Active',
            isSystem: true,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];

        await queryInterface.bulkInsert('Roles', roles, {});
        console.log('✅ Created all 5 default roles');
      }

      // Get all permissions for Super Admin
      const allPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\'',
        { type: Sequelize.QueryTypes.SELECT }
      );

      // Debug: Check what permissions actually exist
      const debugPermissions = await queryInterface.sequelize.query(
        'SELECT id, name, slug, status FROM "Permissions" LIMIT 5',
        { type: Sequelize.QueryTypes.SELECT }
      );
      console.log('Debug - Sample permissions:', debugPermissions);

      // Get specific permissions for other roles
      const adminPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\' AND slug NOT LIKE \'roles.%\' AND slug NOT LIKE \'permissions.%\'',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const contentManagerPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\' AND (slug LIKE \'blogs.%\' OR slug LIKE \'blog-categories.%\' OR slug LIKE \'cms.%\')',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const editorPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\' AND (slug LIKE \'blogs.create\' OR slug LIKE \'blogs.update\' OR slug LIKE \'blogs.view\' OR slug LIKE \'cms.create\' OR slug LIKE \'cms.update\' OR slug LIKE \'cms.view\')',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const viewerPermissions = await queryInterface.sequelize.query(
        'SELECT id FROM "Permissions" WHERE status = \'Active\' AND slug LIKE \'%.view\'',
        { type: Sequelize.QueryTypes.SELECT }
      );

      // Get role IDs
      const roleIds = await queryInterface.sequelize.query(
        'SELECT id, name FROM "Roles"',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const superAdminRole = roleIds.find(r => r.name === 'Super Admin');
      const adminRole = roleIds.find(r => r.name === 'Admin');
      const contentManagerRole = roleIds.find(r => r.name === 'Content Manager');
      const editorRole = roleIds.find(r => r.name === 'Editor');
      const viewerRole = roleIds.find(r => r.name === 'Viewer');

      // Log the found roles and permissions for debugging
      console.log(`Found ${allPermissions.length} total permissions`);
      console.log(`Found ${adminPermissions.length} admin permissions`);
      console.log(`Found ${contentManagerPermissions.length} content manager permissions`);
      console.log(`Found ${editorPermissions.length} editor permissions`);
      console.log(`Found ${viewerPermissions.length} viewer permissions`);

      // Assign permissions to roles
      const rolePermissions = [];

      // Super Admin gets all permissions
      if (superAdminRole && allPermissions.length > 0) {
        allPermissions.forEach(permission => {
          rolePermissions.push({
            roleId: superAdminRole.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
        console.log(`✅ Assigned ${allPermissions.length} permissions to Super Admin role`);
      }

      // Admin gets all permissions except role/permission management
      if (adminRole && adminPermissions.length > 0) {
        adminPermissions.forEach(permission => {
          rolePermissions.push({
            roleId: adminRole.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
        console.log(`✅ Assigned ${adminPermissions.length} permissions to Admin role`);
      }

      // Content Manager gets blog and CMS permissions
      if (contentManagerRole && contentManagerPermissions.length > 0) {
        contentManagerPermissions.forEach(permission => {
          rolePermissions.push({
            roleId: contentManagerRole.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
        console.log(`✅ Assigned ${contentManagerPermissions.length} permissions to Content Manager role`);
      }

      // Editor gets create/update/view permissions for blogs and CMS
      if (editorRole && editorPermissions.length > 0) {
        editorPermissions.forEach(permission => {
          rolePermissions.push({
            roleId: editorRole.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
        console.log(`✅ Assigned ${editorPermissions.length} permissions to Editor role`);
      }

      // Viewer gets only view permissions
      if (viewerRole && viewerPermissions.length > 0) {
        viewerPermissions.forEach(permission => {
          rolePermissions.push({
            roleId: viewerRole.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
        console.log(`✅ Assigned ${viewerPermissions.length} permissions to Viewer role`);
      }

      if (rolePermissions.length > 0) {
        await queryInterface.bulkInsert('RolePermissions', rolePermissions, {});
        console.log(`✅ Created ${rolePermissions.length} role permission assignments`);
      } else {
        console.log('⚠️ No role permissions to create');
      }
      console.log('✅ Default roles and role permissions created successfully.');
    } catch (error) {
      console.error('❌ Error creating roles:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('RolePermissions', null, {});
    await queryInterface.bulkDelete('Roles', null, {});
  }
}; 