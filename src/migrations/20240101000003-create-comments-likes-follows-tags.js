'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // comments
    await queryInterface.createTable('comments', {
      id:        { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      body:      { type: Sequelize.TEXT, allowNull: false },
      postId:    { type: Sequelize.UUID, allowNull: false, references: { model: 'posts', key: 'id' }, onDelete: 'CASCADE' },
      authorId:  { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      parentId:  { type: Sequelize.UUID, references: { model: 'comments', key: 'id' }, onDelete: 'CASCADE' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('comments', ['postId']);
    await queryInterface.addIndex('comments', ['authorId']);

    // likes
    await queryInterface.createTable('likes', {
      id:        { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      userId:    { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      postId:    { type: Sequelize.UUID, allowNull: false, references: { model: 'posts', key: 'id' }, onDelete: 'CASCADE' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('likes', ['userId', 'postId'], { unique: true });

    // follows
    await queryInterface.createTable('follows', {
      followerId:  { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      followingId: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      createdAt:   { type: Sequelize.DATE, allowNull: false },
      updatedAt:   { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('follows', ['followerId', 'followingId'], { unique: true });

    // tags
    await queryInterface.createTable('tags', {
      id:        { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name:      { type: Sequelize.STRING(50), allowNull: false, unique: true },
      slug:      { type: Sequelize.STRING(55), allowNull: false, unique: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    // post_tags
    await queryInterface.createTable('post_tags', {
      postId: { type: Sequelize.UUID, allowNull: false, references: { model: 'posts', key: 'id' }, onDelete: 'CASCADE' },
      tagId:  { type: Sequelize.UUID, allowNull: false, references: { model: 'tags', key: 'id' }, onDelete: 'CASCADE' },
    });
    await queryInterface.addIndex('post_tags', ['postId', 'tagId'], { unique: true });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('post_tags');
    await queryInterface.dropTable('tags');
    await queryInterface.dropTable('follows');
    await queryInterface.dropTable('likes');
    await queryInterface.dropTable('comments');
  },
};
