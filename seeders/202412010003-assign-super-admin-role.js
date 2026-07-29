'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // First, get the user ID for Swet Patel
    const user = await queryInterface.sequelize.query(
      'SELECT id FROM "Users" WHERE email = :email',
      {
        replacements: { email: 'swet.patel@aavatto.com' },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (user.length === 0) {
      console.log('User swet.patel@aavatto.com not found');
      return;
    }

    const userId = user[0].id;

    // Get the Super Admin role ID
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

    // Check if the user-role association already exists
    const existingAssociation = await queryInterface.sequelize.query(
      'SELECT * FROM "UserRoles" WHERE "userId" = :userId AND "roleId" = :roleId',
      {
        replacements: { userId, roleId },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (existingAssociation.length === 0) {
      // Assign the Super Admin role to the user
      await queryInterface.bulkInsert('UserRoles', [{
        userId: userId,
        roleId: roleId,
        createdAt: new Date(),
        updatedAt: new Date()
      }], {});
      
      console.log('Super Admin role assigned to swet.patel@aavatto.com');
    } else {
      console.log('Super Admin role already assigned to swet.patel@aavatto.com');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Get the user ID for Swet Patel
    const user = await queryInterface.sequelize.query(
      'SELECT id FROM "Users" WHERE email = :email',
      {
        replacements: { email: 'swet.patel@aavatto.com' },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (user.length === 0) {
      return;
    }

    const userId = user[0].id;

    // Get the Super Admin role ID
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

    // Remove the Super Admin role from the user
    await queryInterface.bulkDelete('UserRoles', {
      userId: userId,
      roleId: roleId
    }, {});
  }
}; 