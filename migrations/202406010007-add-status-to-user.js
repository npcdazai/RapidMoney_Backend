"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if the status column already exists
    const tableDescription = await queryInterface.describeTable("Users");
    
    if (!tableDescription.status) {
      await queryInterface.addColumn("Users", "status", {
        type: Sequelize.ENUM('Active', 'Inactive'),
        defaultValue: 'Active',
        allowNull: false,
      });
    }
  },
  down: async (queryInterface, Sequelize) => {
    // Check if the status column exists before trying to remove it
    const tableDescription = await queryInterface.describeTable("Users");
    
    if (tableDescription.status) {
      await queryInterface.removeColumn("Users", "status");
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Users_status";');
    }
  },
}; 