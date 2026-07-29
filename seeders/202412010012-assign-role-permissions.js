'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      console.log('🔐 Assigning permissions to all roles...');
      
      // Get all active permissions
      const allPermissions = await queryInterface.sequelize.query(
        'SELECT id, slug FROM "Permissions" WHERE status = \'Active\' ORDER BY id',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      console.log(`📋 Found ${allPermissions.length} active permissions`);
      
      // Get all roles
      const roles = await queryInterface.sequelize.query(
        'SELECT id, name FROM "Roles" WHERE status = \'Active\' ORDER BY id',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      console.log(`👥 Found ${roles.length} active roles`);
      
      // Check existing role permissions
      const existingRolePermissions = await queryInterface.sequelize.query(
        'SELECT "roleId", "permissionId" FROM "RolePermissions"',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      console.log(`🔗 Found ${existingRolePermissions.length} existing role permissions`);
      
      // Group existing permissions by role
      const rolePermissionMap = {};
      existingRolePermissions.forEach(rp => {
        if (!rolePermissionMap[rp.roleId]) {
          rolePermissionMap[rp.roleId] = [];
        }
        rolePermissionMap[rp.roleId].push(rp.permissionId);
      });
      
      // Define permissions for each role
      const rolePermissionsToCreate = [];
      
      roles.forEach(role => {
        const existingPerms = rolePermissionMap[role.id] || [];
        console.log(`\n📝 Processing role: ${role.name} (ID: ${role.id})`);
        console.log(`   Existing permissions: ${existingPerms.length}`);
        
        let permissionsToAssign = [];
        
        switch (role.name) {
          case 'Super Admin':
            // Super Admin gets all permissions
            permissionsToAssign = allPermissions.filter(p => !existingPerms.includes(p.id));
            console.log(`   Super Admin: ${permissionsToAssign.length} new permissions to assign`);
            break;
            
          case 'Admin':
            // Admin gets all permissions except role/permission management
            permissionsToAssign = allPermissions.filter(p => 
              !existingPerms.includes(p.id) && 
              !p.slug.startsWith('roles.') && 
              !p.slug.startsWith('permissions.')
            );
            console.log(`   Admin: ${permissionsToAssign.length} new permissions to assign`);
            break;
            
          case 'Content Manager':
            // Content Manager gets blog, blog-categories, and CMS permissions
            permissionsToAssign = allPermissions.filter(p => 
              !existingPerms.includes(p.id) && 
              (p.slug.startsWith('blogs.') || p.slug.startsWith('blog-categories.') || p.slug.startsWith('cms.'))
            );
            console.log(`   Content Manager: ${permissionsToAssign.length} new permissions to assign`);
            break;
            
          case 'Editor':
            // Editor gets create/update/view permissions for blogs and CMS
            permissionsToAssign = allPermissions.filter(p => 
              !existingPerms.includes(p.id) && 
              (p.slug === 'blogs.create' || p.slug === 'blogs.update' || p.slug === 'blogs.view' || 
               p.slug === 'cms.create' || p.slug === 'cms.update' || p.slug === 'cms.view')
            );
            console.log(`   Editor: ${permissionsToAssign.length} new permissions to assign`);
            break;
            
          case 'Viewer':
            // Viewer gets only view permissions
            permissionsToAssign = allPermissions.filter(p => 
              !existingPerms.includes(p.id) && 
              p.slug.endsWith('.view')
            );
            console.log(`   Viewer: ${permissionsToAssign.length} new permissions to assign`);
            break;
            
          default:
            console.log(`   Unknown role: ${role.name} - skipping`);
            break;
        }
        
        // Add permissions to create list
        permissionsToAssign.forEach(permission => {
          rolePermissionsToCreate.push({
            roleId: role.id,
            permissionId: permission.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
      });
      
      if (rolePermissionsToCreate.length > 0) {
        console.log(`\n✅ Creating ${rolePermissionsToCreate.length} new role permission assignments...`);
        await queryInterface.bulkInsert('RolePermissions', rolePermissionsToCreate, {});
        console.log(`✅ Successfully created ${rolePermissionsToCreate.length} role permission assignments`);
      } else {
        console.log('\n✅ All roles already have their permissions assigned');
      }
      
      // Final verification
      const finalRolePermissions = await queryInterface.sequelize.query(
        'SELECT "roleId", COUNT(*) as count FROM "RolePermissions" GROUP BY "roleId"',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      console.log('\n📊 Final role permission counts:');
      finalRolePermissions.forEach(rp => {
        const roleName = roles.find(r => r.id === rp.roleId)?.name || 'Unknown';
        console.log(`   ${roleName}: ${rp.count} permissions`);
      });
      
    } catch (error) {
      console.error('❌ Error assigning role permissions:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      console.log('🔄 Reverting role permissions assignment...');
      
      // Remove all role permissions except Super Admin
      const superAdminRole = await queryInterface.sequelize.query(
        'SELECT id FROM "Roles" WHERE name = \'Super Admin\' LIMIT 1',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      if (superAdminRole.length > 0) {
        const superAdminId = superAdminRole[0].id;
        
        // Remove all role permissions except Super Admin
        await queryInterface.sequelize.query(
          'DELETE FROM "RolePermissions" WHERE "roleId" != ?',
          {
            replacements: [superAdminId],
            type: Sequelize.QueryTypes.DELETE
          }
        );
        
        console.log('✅ Removed role permissions from all roles except Super Admin');
      }
      
    } catch (error) {
      console.error('❌ Error reverting role permissions:', error);
      throw error;
    }
  }
}; 