'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if user already exists
      const existingUser = await queryInterface.sequelize.query(
        `SELECT id FROM "Users" WHERE email = 'swet.patel@aavatto.com' LIMIT 1`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      if (existingUser.length > 0) {
        console.log('✅ User swet.patel@aavatto.com already exists. Skipping creation.');
        return;
      }

      // Create user if it doesn't exist
      const hash = await bcrypt.hash('Swet@2631', 10);
      await queryInterface.bulkInsert('Users', [{
        firstName: 'Swet',
        lastName: 'Patel',
        email: 'swet.patel@aavatto.com',
        profileImg: null,
        password: hash,
        passwordSet: true,
        status: 'Active',
        bio: null,
        createdAt: new Date(),
        updatedAt: new Date()
      }], {});
      
      console.log('✅ User swet.patel@aavatto.com created successfully.');
    } catch (error) {
      console.error('❌ Error creating user:', error);
      throw error;
    }
  },
  
  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Users', { email: 'swet.patel@aavatto.com' }, {});
  }
}; 