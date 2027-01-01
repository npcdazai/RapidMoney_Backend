module.exports = (sequelize, DataTypes) => {
  const Theme = sequelize.define(
    'Theme',
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      // Which design the website renders (see src/utils/siteThemes.js).
      theme_name: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'default',
      },
      // Pictures replaced from the admin: { "<picture>": { url, name } }.
      assets: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      // Whether the design also decorates the home page's sections.
      decorate_page: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      isDefault: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      colors: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      tokens: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      updatedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: 'themes',
    }
  );

  Theme.associate = function (models) {
    Theme.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Theme.belongsTo(models.User, { foreignKey: 'updatedBy', as: 'updater' });
  };

  return Theme;
};
