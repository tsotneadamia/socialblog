require('../setup');

const request = require('supertest');

// Mock the entire models module so no real DB is needed
jest.mock('../../src/models', () => {
  const users = new Map();
  const MockUser = {
    findOne: jest.fn(({ where }) => {
      if (where.email) return Promise.resolve(users.get(where.email) || null);
      if (where.username) {
        for (const u of users.values()) {
          if (u.username === where.username) return Promise.resolve(u);
        }
      }
      return Promise.resolve(null);
    }),
    findByPk: jest.fn((id) => {
      for (const u of users.values()) {
        if (u.id === id) return Promise.resolve(u);
      }
      return Promise.resolve(null);
    }),
    create: jest.fn((data) => {
      const user = {
        ...data,
        id: 'mock-user-id',
        role: 'user',
        isActive: true,
        update: jest.fn().mockResolvedValue(true),
        toPublicJSON: () => ({ id: 'mock-user-id', username: data.username, email: data.email, role: 'user' }),
        comparePassword: jest.fn().mockResolvedValue(true),
      };
      users.set(data.email, user);
      return Promise.resolve(user);
    }),
    hashPassword: jest.fn((pw) => Promise.resolve(`hashed_${pw}`)),
    update: jest.fn().mockResolvedValue([1]),
    unscoped: jest.fn().mockReturnThis(),
  };
  return { User: MockUser, Post: {}, Comment: {}, Like: {}, Follow: {}, Tag: {}, PostTag: {}, sequelize: {} };
});

const app = require('../../src/app');

describe('POST /api/v1/auth/register', () => {
  it('returns 201 with tokens on valid registration', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      username: 'testuser',
      email: 'test@example.com',
      password: 'Password1',
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
  });

  it('returns 422 when password is too weak', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      username: 'testuser2',
      email: 'test2@example.com',
      password: 'weak',
    });
    expect(res.status).toBe(422);
  });

  it('returns 422 when email is invalid', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      username: 'testuser3',
      email: 'not-an-email',
      password: 'Password1',
    });
    expect(res.status).toBe(422);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('returns 401 when no token provided', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
