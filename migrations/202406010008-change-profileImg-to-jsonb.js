"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove the old column
    await queryInterface.removeColumn('Users', 'profileImg');
    // Add the new column as JSONB
    await queryInterface.addColumn('Users', 'profileImg', {
      type: Sequelize.JSONB,
      allowNull: true,
    });
  },
  down: async (queryInterface, Sequelize) => {
    // Remove JSONB column
    await queryInterface.removeColumn('Users', 'profileImg');
    // Add back as STRING
    await queryInterface.addColumn('Users', 'profileImg', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
}; 