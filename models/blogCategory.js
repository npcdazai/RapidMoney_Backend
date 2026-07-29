module.exports = (sequelize, DataTypes) => {
  const BlogCategory = sequelize.define('BlogCategory', {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    seo: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  }, {
    tableName: 'BlogCategories',
  });
  return BlogCategory;
}; 