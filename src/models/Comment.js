module.exports = (sequelize, DataTypes) => {
  const Comment = sequelize.define(
    'Comment',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: { len: [1, 2000] },
      },
      postId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      authorId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      parentId: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'null = top-level comment; set = reply to another comment',
      },
    },
    {
      tableName: 'comments',
      timestamps: true,
      indexes: [
        { fields: ['postId'] },
        { fields: ['authorId'] },
        { fields: ['parentId'] },
      ],
    }
  );

  return Comment;
};
