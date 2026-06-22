'use strict';

const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

// ── Model imports ──────────────────────────────────────────────────────────
const User    = require('./User')(sequelize, Sequelize.DataTypes);
const Post    = require('./Post')(sequelize, Sequelize.DataTypes);
const Comment = require('./Comment')(sequelize, Sequelize.DataTypes);
const Like    = require('./Like')(sequelize, Sequelize.DataTypes);
const Follow  = require('./Follow')(sequelize, Sequelize.DataTypes);
const Tag     = require('./Tag')(sequelize, Sequelize.DataTypes);
const PostTag = require('./PostTag')(sequelize, Sequelize.DataTypes);

// ── Associations ────────────────────────────────────────────────────────────

// User ↔ Post
User.hasMany(Post, { foreignKey: 'authorId', as: 'posts', onDelete: 'CASCADE' });
Post.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

// User ↔ Comment
User.hasMany(Comment, { foreignKey: 'authorId', as: 'comments', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

// Post ↔ Comment
Post.hasMany(Comment, { foreignKey: 'postId', as: 'comments', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'postId', as: 'post' });

// Self-referencing Comment (replies)
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies', onDelete: 'CASCADE' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parent' });

// Likes
User.hasMany(Like, { foreignKey: 'userId', onDelete: 'CASCADE' });
Post.hasMany(Like, { foreignKey: 'postId', onDelete: 'CASCADE' });
Like.belongsTo(User, { foreignKey: 'userId' });
Like.belongsTo(Post, { foreignKey: 'postId' });

// Follows (self-referencing through Follow junction)
User.belongsToMany(User, {
  through: Follow,
  as: 'following',
  foreignKey: 'followerId',
  otherKey: 'followingId',
});
User.belongsToMany(User, {
  through: Follow,
  as: 'followers',
  foreignKey: 'followingId',
  otherKey: 'followerId',
});

// Post ↔ Tag (many-to-many)
Post.belongsToMany(Tag, { through: PostTag, as: 'tags' });
Tag.belongsToMany(Post, { through: PostTag, as: 'posts' });

module.exports = { sequelize, Sequelize, User, Post, Comment, Like, Follow, Tag, PostTag };
