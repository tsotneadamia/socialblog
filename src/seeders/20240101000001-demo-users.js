'use strict';

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const now = new Date();

const users = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    username: 'alice',
    email: 'alice@example.com',
    role: 'user',
    bio: 'Frontend developer & coffee enthusiast.',
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    username: 'bob',
    email: 'bob@example.com',
    role: 'user',
    bio: 'Backend engineer. Loves PostgreSQL.',
  },
];

module.exports = {
  async up(queryInterface) {
    const hash = await bcrypt.hash('Password1', 12);
    await queryInterface.bulkInsert(
      'users',
      users.map((u) => ({
        ...u,
        avatarUrl: null,
        passwordHash: hash,
        isActive: true,
        refreshToken: null,
        createdAt: now,
        updatedAt: now,
      }))
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { id: users.map((u) => u.id) });
  },
};
