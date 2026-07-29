module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('Active', 'Inactive'),
      defaultValue: 'Active',
      allowNull: false,
    },
    isSystem: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
  });

  Role.associate = function(models) {
    Role.belongsToMany(models.User, { 
      through: 'UserRoles',
      foreignKey: 'roleId',
      as: 'users'
    });
    Role.belongsToMany(models.Permission, { 
      through: 'RolePermissions',
      foreignKey: 'roleId',
      as: 'permissions'
    });
  };

  return Role;
}; 