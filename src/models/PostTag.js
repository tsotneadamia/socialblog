module.exports = (sequelize, DataTypes) => {
  const PostTag = sequelize.define(
    'PostTag',
    {
      postId: { type: DataTypes.UUID, allowNull: false },
      tagId:  { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: 'post_tags', timestamps: false }
  );

  return PostTag;
};
