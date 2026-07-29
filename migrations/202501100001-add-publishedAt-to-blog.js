"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableDescription = await queryInterface.describeTable('Blogs');

    if (!tableDescription.publishedAt) {
      await queryInterface.addColumn('Blogs', 'publishedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });

      // Set publishedAt to createdAt for existing blogs
      await queryInterface.sequelize.query(
        'UPDATE "Blogs" SET "publishedAt" = "createdAt" WHERE "publishedAt" IS NULL'
      );
    }
  },
  down: async (queryInterface, Sequelize) => {
    const tableDescription = await queryInterface.describeTable('Blogs');

    if (tableDescription.publishedAt) {
      await queryInterface.removeColumn('Blogs', 'publishedAt');
    }
  },
};
