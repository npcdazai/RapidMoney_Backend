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
