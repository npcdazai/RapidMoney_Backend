module.exports = (sequelize, DataTypes) => {
  const CMSPage = sequelize.define('CMSPage', {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM('Active', 'Inactive'),
      defaultValue: 'Active',
      allowNull: false,
    },
    pageData: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    notApprovedData: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: 'Stores pending changes that need approval'
    },
    pendingChanges: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: 'Stores metadata about pending changes'
    },
    approvalStatus: {
      type: DataTypes.ENUM('Approved', 'Pending', 'Rejected'),
      defaultValue: 'Approved',
      allowNull: false,
      comment: 'Current approval status of the page'
    },
    lastApprovedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      },
      comment: 'User ID who last approved the page'
    },
    lastApprovedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'Timestamp of last approval'
    }
  }, {
    tableName: 'CMSPages',
  });

  CMSPage.associate = (models) => {
    CMSPage.belongsTo(models.User, {
      foreignKey: 'lastApprovedBy',
      as: 'approvedBy'
    });
  };

  return CMSPage;
}; 