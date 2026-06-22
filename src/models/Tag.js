module.exports = (sequelize, DataTypes) => {
  const Tag = sequelize.define(
    'Tag',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: { len: [1, 50] },
      },
      slug: {
        type: DataTypes.STRING(55),
        allowNull: false,
        unique: true,
      },
    },
    { tableName: 'tags', timestamps: true }
  );

  return Tag;
};
