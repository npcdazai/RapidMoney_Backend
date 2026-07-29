module.exports = (sequelize, DataTypes) => {
  const Blog = sequelize.define('Blog', {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Visible', 'Hidden'),
      defaultValue: 'Visible',
      allowNull: false,
    },
    featuredImg: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    seo: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    relatedBlogs: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    authId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'Blogs',
  });

  Blog.associate = function(models) {
    Blog.belongsTo(models.User, { foreignKey: 'authId', as: 'author' });
    Blog.belongsTo(models.BlogCategory, { foreignKey: 'categoryId', as: 'category' });
  };

  return Blog;
}; 