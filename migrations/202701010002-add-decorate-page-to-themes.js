'use strict';

module.exports = {
  // Whether the theme's design also decorates the home page's sections.
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn('themes', 'decorate_page', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    }),

  down: (queryInterface) => queryInterface.removeColumn('themes', 'decorate_page'),
};
