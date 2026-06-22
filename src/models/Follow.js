module.exports = (sequelize, DataTypes) => {
  const Follow = sequelize.define(
    'Follow',
    {
      followerId: { type: DataTypes.UUID, allowNull: false },
      followingId: { type: DataTypes.UUID, allowNull: false },
    },
    {
      tableName: 'follows',
      timestamps: true,
      indexes: [{ unique: true, fields: ['followerId', 'followingId'] }],
    }
  );

  return Follow;
};
