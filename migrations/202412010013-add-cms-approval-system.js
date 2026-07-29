'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('CMSPages', 'notApprovedData', {
      type: Sequelize.JSONB,
      allowNull: true,
      comment: 'Stores pending changes that need approval'
    });

    await queryInterface.addColumn('CMSPages', 'pendingChanges', {
      type: Sequelize.JSONB,
      allowNull: true,
      comment: 'Stores metadata about pending changes'
    });

    await queryInterface.addColumn('CMSPages', 'approvalStatus', {
      type: Sequelize.ENUM('Approved', 'Pending', 'Rejected'),
      defaultValue: 'Approved',
      allowNull: false,
      comment: 'Current approval status of the page'
    });

    await queryInterface.addColumn('CMSPages', 'lastApprovedBy', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      },
      comment: 'User ID who last approved the page'
    });

    await queryInterface.addColumn('CMSPages', 'lastApprovedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'Timestamp of last approval'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('CMSPages', 'notApprovedData');
    await queryInterface.removeColumn('CMSPages', 'pendingChanges');
    await queryInterface.removeColumn('CMSPages', 'approvalStatus');
    await queryInterface.removeColumn('CMSPages', 'lastApprovedBy');
    await queryInterface.removeColumn('CMSPages', 'lastApprovedAt');
  }
}; 