module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    profileImg: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true, // Will be null until user sets password
    },
    passwordSet: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('Active', 'Inactive'),
      defaultValue: 'Active',
      allowNull: false,
    },
  });

  User.associate = function(models) {
    User.belongsToMany(models.Role, { 
      through: 'UserRoles',
      foreignKey: 'userId',
      as: 'roles'
    });
    User.hasMany(models.Token, { foreignKey: 'userId' });
    User.hasMany(models.Blog, { foreignKey: 'authId', as: 'blogs' });
  };

  return User;
}; 