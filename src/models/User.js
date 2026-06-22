const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
          len: [3, 50],
          is: /^[a-zA-Z0-9_]+$/,
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      avatarUrl: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: { isUrl: true },
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      role: {
        type: DataTypes.ENUM('user', 'admin'),
        defaultValue: 'user',
      },
      refreshToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      defaultScope: {
        attributes: { exclude: ['passwordHash', 'refreshToken'] },
      },
      scopes: {
        withPassword: { attributes: {} },
        withRefreshToken: { attributes: {} },
      },
    }
  );

  /**
   * Hash a plain-text password.
   * @param {string} password
   * @returns {Promise<string>}
   */
  User.hashPassword = async (password) => bcrypt.hash(password, 12);

  /**
   * Compare a plain-text password with a stored hash.
   * @param {string} candidate
   * @param {string} hash
   * @returns {Promise<boolean>}
   */
  User.prototype.comparePassword = function (candidate, hash) {
    return bcrypt.compare(candidate, hash);
  };

  /**
   * Return a safe public-facing representation (no sensitive fields).
   * @returns {object}
   */
  User.prototype.toPublicJSON = function () {
    const { id, username, email, bio, avatarUrl, role, createdAt } = this;
    return { id, username, email, bio, avatarUrl, role, createdAt };
  };

  return User;
};
