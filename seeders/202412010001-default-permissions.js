'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      const permissions = [
        // User Management Permissions
        {
          name: 'View Users',
          slug: 'users.view',
          module: 'Users',
          action: 'view',
          description: 'Can view user list and details',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Create Users',
          slug: 'users.create',
          module: 'Users',
          action: 'create',
          description: 'Can create new users',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Update Users',
          slug: 'users.update',
          module: 'Users',
          action: 'update',
          description: 'Can update user information',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        // {
        //   name: 'Delete Users',
        //   slug: 'users.delete',
        //   module: 'Users',
        //   action: 'delete',
        //   description: 'Can delete users',
        //   status: 'Active',
        //   createdAt: new Date(),
        //   updatedAt: new Date()
        // },
        
        // CMS Management Permissions
        {
          name: 'View CMS Pages',
          slug: 'cms.view',
          module: 'CMS',
          action: 'view',
          description: 'Can view CMS pages',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        // {
        //   name: 'Create CMS Pages',
        //   slug: 'cms.create',
        //   module: 'CMS',
        //   action: 'create',
        //   description: 'Can create new CMS pages',
        //   status: 'Active',
        //   createdAt: new Date(),
        //   updatedAt: new Date()
        // },
        {
          name: 'Update CMS Pages',
          slug: 'cms.update',
          module: 'CMS',
          action: 'update',
          description: 'Can update CMS pages',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        // {
        //   name: 'Delete CMS Pages',
        //   slug: 'cms.delete',
        //   module: 'CMS',
        //   action: 'delete',
        //   description: 'Can delete CMS pages',
        //   status: 'Active',
        //   createdAt: new Date(),
        //   updatedAt: new Date()
        // },
        
        // Blog Management Permissions
        {
          name: 'View Blogs',
          slug: 'blogs.view',
          module: 'Blogs',
          action: 'view',
          description: 'Can view blog posts',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Create Blogs',
          slug: 'blogs.create',
          module: 'Blogs',
          action: 'create',
          description: 'Can create new blog posts',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Update Blogs',
          slug: 'blogs.update',
          module: 'Blogs',
          action: 'update',
          description: 'Can update blog posts',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Delete Blogs',
          slug: 'blogs.delete',
          module: 'Blogs',
          action: 'delete',
          description: 'Can delete blog posts',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        
        // Blog Categories Management
        {
          name: 'View Blog Categories',
          slug: 'blog-categories.view',
          module: 'BlogCategories',
          action: 'view',
          description: 'Can view blog categories',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Create Blog Categories',
          slug: 'blog-categories.create',
          module: 'BlogCategories',
          action: 'create',
          description: 'Can create new blog categories',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Update Blog Categories',
          slug: 'blog-categories.update',
          module: 'BlogCategories',
          action: 'update',
          description: 'Can update blog categories',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        // {
        //   name: 'Delete Blog Categories',
        //   slug: 'blog-categories.delete',
        //   module: 'BlogCategories',
        //   action: 'delete',
        //   description: 'Can delete blog categories',
        //   status: 'Active',
        //   createdAt: new Date(),
        //   updatedAt: new Date()
        // },
        
        // Role & Permission Management
        {
          name: 'View Roles',
          slug: 'roles.view',
          module: 'Roles',
          action: 'view',
          description: 'Can view roles',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Create Roles',
          slug: 'roles.create',
          module: 'Roles',
          action: 'create',
          description: 'Can create new roles',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Update Roles',
          slug: 'roles.update',
          module: 'Roles',
          action: 'update',
          description: 'Can update roles',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Delete Roles',
          slug: 'roles.delete',
          module: 'Roles',
          action: 'delete',
          description: 'Can delete roles',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        
        // Permissions Management
        {
          name: 'View Permissions',
          slug: 'permissions.view',
          module: 'Permissions',
          action: 'view',
          description: 'Can view permissions',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          name: 'Manage Permissions',
          slug: 'permissions.manage',
          module: 'Permissions',
          action: 'manage',
          description: 'Can manage permissions',
          status: 'Active',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Check if permissions already exist
      const existingPermissions = await queryInterface.sequelize.query(
        `SELECT COUNT(*) as count FROM "Permissions"`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingPermissions[0].count > 0) {
        console.log('✅ Permissions already exist. Skipping creation.');
        return;
      }

      // Insert permissions only if they don't exist
      await queryInterface.bulkInsert('Permissions', permissions, {});
      console.log('✅ Default permissions created successfully.');
    } catch (error) {
      console.error('❌ Error creating permissions:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', null, {});
  }
}; 