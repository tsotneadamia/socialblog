module.exports = (sequelize, DataTypes) => {
  const Like = sequelize.define(
    'Like',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: { type: DataTypes.UUID, allowNull: false },
      postId: { type: DataTypes.UUID, allowNull: false },
    },
    {
      tableName: 'likes',
      timestamps: true,
      indexes: [{ unique: true, fields: ['userId', 'postId'] }],
    }
  );

  return Like;
};
