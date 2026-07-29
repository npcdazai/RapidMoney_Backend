"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE "Blogs"
      SET "publishedAt" = "createdAt"
      WHERE id IN (
        SELECT id FROM "Blogs" ORDER BY id DESC LIMIT 6
      )
    `);
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE "Blogs"
      SET "publishedAt" = NULL
      WHERE id IN (
        SELECT id FROM "Blogs" ORDER BY id DESC LIMIT 6
      )
    `);
  },
};
