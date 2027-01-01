'use strict';

const THEME = { name: 'Republic Day', slug: 'republic-day' };

module.exports = {
  // Added switched off, so running this never changes the live website.
  up: async (queryInterface, Sequelize) => {
    const existing = await queryInterface.sequelize.query(
      'SELECT id FROM "themes" WHERE name = :name OR slug = :slug',
      { type: Sequelize.QueryTypes.SELECT, replacements: THEME }
    );
    if (existing.length > 0) return;

    const now = new Date();
    await queryInterface.bulkInsert('themes', [
      {
        ...THEME,
        theme_name: 'republic',
        description:
          'Kartavya Path: a marble and gold India Gate, gold jets trailing silk ribbons, silk parade drapery, drum and bugle.',
        assets: JSON.stringify({}),
        decorate_page: true,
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
        tokens: JSON.stringify({ borderRadius: 12, buttonBorderRadius: 8, customCss: '' }),
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  down: (queryInterface) => queryInterface.bulkDelete('themes', { slug: THEME.slug }),
};
