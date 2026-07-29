'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // First, check if the user exists
      const user = await queryInterface.sequelize.query(
        `SELECT id FROM "Users" WHERE email = 'swet.patel@aavatto.com' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (user.length === 0) {
        console.log('❌ User swet.patel@aavatto.com not found. Skipping role assignment.');
        return;
      }

      const userId = user[0].id;

      // Check if the Super Admin role exists
      const superAdminRole = await queryInterface.sequelize.query(
        `SELECT id FROM "Roles" WHERE name = 'Super Admin' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (superAdminRole.length === 0) {
        console.log('❌ Super Admin role not found. Skipping role assignment.');
        return;
      }

      const roleId = superAdminRole[0].id;

      // Check if role assignment already exists
      const existingAssignment = await queryInterface.sequelize.query(
        `SELECT id FROM "UserRoles" WHERE "userId" = ${userId} AND "roleId" = ${roleId} LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingAssignment.length > 0) {
        console.log('✅ Super Admin role already assigned to swet.patel@aavatto.com');
        return;
      }

      // Assign Super Admin role to the user
      await queryInterface.bulkInsert('UserRoles', [{
        userId: userId,
        roleId: roleId,
        createdAt: new Date(),
        updatedAt: new Date()
      }], {});

      console.log('✅ Super Admin role successfully assigned to swet.patel@aavatto.com');
    } catch (error) {
      console.error('❌ Error assigning Super Admin role:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      // Remove Super Admin role assignment from the user
      const user = await queryInterface.sequelize.query(
        `SELECT id FROM "Users" WHERE email = 'swet.patel@aavatto.com' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (user.length === 0) {
        console.log('❌ User swet.patel@aavatto.com not found. Skipping role removal.');
        return;
      }

      const userId = user[0].id;

      const superAdminRole = await queryInterface.sequelize.query(
        `SELECT id FROM "Roles" WHERE name = 'Super Admin' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (superAdminRole.length === 0) {
        console.log('❌ Super Admin role not found. Skipping role removal.');
        return;
      }

      const roleId = superAdminRole[0].id;

      await queryInterface.bulkDelete('UserRoles', {
        userId: userId,
        roleId: roleId
      }, {});

      console.log('✅ Super Admin role successfully removed from swet.patel@aavatto.com');
    } catch (error) {
      console.error('❌ Error removing Super Admin role:', error);
      throw error;
    }
  }
}; 