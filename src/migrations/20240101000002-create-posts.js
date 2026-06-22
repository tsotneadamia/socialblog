'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('posts', {
      id:            { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      title:         { type: Sequelize.STRING(200), allowNull: false },
      slug:          { type: Sequelize.STRING(220), allowNull: false, unique: true },
      body:          { type: Sequelize.TEXT, allowNull: false },
      summary:       { type: Sequelize.STRING(500) },
      coverImageUrl: { type: Sequelize.STRING },
      status:        { type: Sequelize.ENUM('draft', 'published', 'archived'), defaultValue: 'draft' },
      authorId:      { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      likesCount:    { type: Sequelize.INTEGER, defaultValue: 0 },
      commentsCount: { type: Sequelize.INTEGER, defaultValue: 0 },
      viewsCount:    { type: Sequelize.INTEGER, defaultValue: 0 },
      publishedAt:   { type: Sequelize.DATE },
      createdAt:     { type: Sequelize.DATE, allowNull: false },
      updatedAt:     { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('posts', ['slug']);
    await queryInterface.addIndex('posts', ['authorId']);
    await queryInterface.addIndex('posts', ['status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('posts');
  },
};
