"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if the relatedBlogs column already exists
    const tableDescription = await queryInterface.describeTable('Blogs');
    
    if (!tableDescription.relatedBlogs) {
      await queryInterface.addColumn('Blogs', 'relatedBlogs', {
        type: Sequelize.JSONB,
        allowNull: true,
      });
    }
  },
  down: async (queryInterface, Sequelize) => {
    // Check if the relatedBlogs column exists before trying to remove it
    const tableDescription = await queryInterface.describeTable('Blogs');
    
    if (tableDescription.relatedBlogs) {
      await queryInterface.removeColumn('Blogs', 'relatedBlogs');
    }
  },
}; 