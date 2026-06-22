'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id:           { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      username:     { type: Sequelize.STRING(50), allowNull: false, unique: true },
      email:        { type: Sequelize.STRING, allowNull: false, unique: true },
      passwordHash: { type: Sequelize.STRING, allowNull: false },
      bio:          { type: Sequelize.TEXT },
      avatarUrl:    { type: Sequelize.STRING },
      isActive:     { type: Sequelize.BOOLEAN, defaultValue: true },
      role:         { type: Sequelize.ENUM('user', 'admin'), defaultValue: 'user' },
      refreshToken: { type: Sequelize.TEXT },
      createdAt:    { type: Sequelize.DATE, allowNull: false },
      updatedAt:    { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('users', ['email']);
    await queryInterface.addIndex('users', ['username']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
