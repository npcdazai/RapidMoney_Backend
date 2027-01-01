'use strict';

const NEW_YEAR_THEMES = [
  {
    name: 'New Year Gold',
    slug: 'new-year-gold',
    theme_name: 'newyear-gold',
    description:
      'Black, green and gold: 3D gold year, hanging ornaments, gift greeting and city fireworks.',
  },
  {
    name: 'New Year Celebration',
    slug: 'new-year-celebration',
    theme_name: 'newyear',
    description:
      'Balloons, countdown, gift greeting and city fireworks. Same artwork as the Cready New Year theme.',
  },
];

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // Which design the website renders: 'default', 'newyear' or 'newyear-gold'.
      await queryInterface.addColumn(
        'themes',
        'theme_name',
        { type: Sequelize.STRING, allowNull: false, defaultValue: 'default' },
        { transaction }
      );
      // Pictures replaced from the admin: { "<picture>": { url, name } }.
      await queryInterface.addColumn(
        'themes',
        'assets',
        { type: Sequelize.JSONB, allowNull: false, defaultValue: {} },
        { transaction }
      );

      const existing = await queryInterface.sequelize.query(
        'SELECT name, slug FROM "themes"',
        { type: Sequelize.QueryTypes.SELECT, transaction }
      );
      const missing = NEW_YEAR_THEMES.filter(
        ({ name, slug }) => !existing.some((row) => row.name === name || row.slug === slug)
      );
      if (missing.length === 0) return;

      // Added switched off, so running this never changes the live website.
      const now = new Date();
      await queryInterface.bulkInsert(
        'themes',
        missing.map((theme) => ({
          ...theme,
          assets: JSON.stringify({}),
          isActive: false,
          isDefault: false,
          colors: JSON.stringify({
            primaryColor: '#79CA00',
            secondaryColor: '#6C63FF',
            primaryBtnColor: '#B7FB52',
            secondaryBtnColor: '#4D43FE',
            primaryDropShadow: '#32FF20',
            purpleColor: '#6941C6',
            background: '#ffffff',
            foreground: '#171717',
            transparentBg: '#F9FAFF',
            darkBg: '#000101',
            headingTextColor: '#000000',
            contentTextColor: '#00000087',
            borderColor: '#C7C7C7',
          }),
          tokens: JSON.stringify({
            borderRadius: 12,
            buttonBorderRadius: 8,
            customCss: '',
          }),
          createdAt: now,
          updatedAt: now,
        })),
        { transaction }
      );
    });
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete(
        'themes',
        { slug: NEW_YEAR_THEMES.map(({ slug }) => slug) },
        { transaction }
      );
      await queryInterface.removeColumn('themes', 'assets', { transaction });
      await queryInterface.removeColumn('themes', 'theme_name', { transaction });
    });
  },
};
