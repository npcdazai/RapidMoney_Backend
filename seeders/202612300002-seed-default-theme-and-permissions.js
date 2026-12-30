'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    // 1. Seed Themes permissions
    const themePermissions = [
      {
        name: 'View Themes',
        slug: 'themes.view',
        module: 'Themes',
        action: 'view',
        description: 'Can view website themes',
        status: 'Active',
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Create Themes',
        slug: 'themes.create',
        module: 'Themes',
        action: 'create',
        description: 'Can create website themes',
        status: 'Active',
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Update Themes',
        slug: 'themes.update',
        module: 'Themes',
        action: 'update',
        description: 'Can update and activate website themes',
        status: 'Active',
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Delete Themes',
        slug: 'themes.delete',
        module: 'Themes',
        action: 'delete',
        description: 'Can delete website themes',
        status: 'Active',
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const perm of themePermissions) {
      const existing = await queryInterface.sequelize.query(
        `SELECT id FROM "Permissions" WHERE slug = :slug LIMIT 1`,
        { replacements: { slug: perm.slug }, type: Sequelize.QueryTypes.SELECT }
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('Permissions', [perm], {});
      }
    }

    // 2. Assign Themes permissions ONLY to Super Admin, Admin, and Full Admin Access roles
    const adminRoles = await queryInterface.sequelize.query(
      `SELECT id FROM "Roles" WHERE name IN ('Super Admin', 'Admin', 'Full Admin Access')`,
      { type: Sequelize.QueryTypes.SELECT }
    );
    const insertedPerms = await queryInterface.sequelize.query(
      `SELECT id FROM "Permissions" WHERE slug IN ('themes.view', 'themes.create', 'themes.update', 'themes.delete')`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const rolePermsToInsert = [];
    for (const role of adminRoles) {
      for (const perm of insertedPerms) {
        const existingRp = await queryInterface.sequelize.query(
          `SELECT id FROM "RolePermissions" WHERE "roleId" = :roleId AND "permissionId" = :permissionId LIMIT 1`,
          {
            replacements: { roleId: role.id, permissionId: perm.id },
            type: Sequelize.QueryTypes.SELECT,
          }
        );
        if (existingRp.length === 0) {
          rolePermsToInsert.push({
            roleId: role.id,
            permissionId: perm.id,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    }

    if (rolePermsToInsert.length > 0) {
      await queryInterface.bulkInsert('RolePermissions', rolePermsToInsert, {});
    }

    // 3. Seed default theme in themes table
    const existingTheme = await queryInterface.sequelize.query(
      `SELECT id FROM "themes" WHERE slug = 'rapidmoney-default' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (existingTheme.length === 0) {
      await queryInterface.bulkInsert(
        'themes',
        [
          {
            name: 'RapidMoney Default',
            slug: 'rapidmoney-default',
            description: 'Default RapidMoney brand palette and design tokens.',
            isActive: true,
            isDefault: true,
            colors: JSON.stringify({
              primaryColor: '#79CA00',
              secondaryColor: '#6C63FF',
              primaryBtnColor: '#B7FB52',
              secondaryBtnColor: '#4D43FE',
              primaryDropShadow: '#32FF20',
              purpleColor: '#6941C6',
              background: '#ffffff',
              foreground: '#171717',
              transparentBg: '#F9FAFF',
              darkBg: '#000101',
              headingTextColor: '#000000',
              contentTextColor: '#00000087',
              borderColor: '#C7C7C7',
            }),
            tokens: JSON.stringify({
              borderRadius: 12,
              buttonBorderRadius: 8,
              customCss: '',
            }),
            createdAt: now,
            updatedAt: now,
          },
        ],
        {}
      );
    }
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('themes', { slug: 'rapidmoney-default' }, {});
    await queryInterface.sequelize.query(
      `DELETE FROM "RolePermissions" WHERE "permissionId" IN (SELECT id FROM "Permissions" WHERE module = 'Themes')`
    );
    await queryInterface.bulkDelete('Permissions', { module: 'Themes' }, {});
  },
};
