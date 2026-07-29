"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if the bio column already exists
    const tableDescription = await queryInterface.describeTable('Users');
    
    if (!tableDescription.bio) {
      await queryInterface.addColumn('Users', 'bio', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }
  },
  down: async (queryInterface, Sequelize) => {
    // Check if the bio column exists before trying to remove it
    const tableDescription = await queryInterface.describeTable('Users');
    
    if (tableDescription.bio) {
      await queryInterface.removeColumn('Users', 'bio');
    }
  },
}; 