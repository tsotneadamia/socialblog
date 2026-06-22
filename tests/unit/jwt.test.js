require('../setup');

const { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } = require('../../src/utils/jwt');
const AppError = require('../../src/utils/AppError');

describe('JWT utilities', () => {
  const payload = { id: 'user-123', role: 'user' };

  describe('signAccessToken / verifyAccessToken', () => {
    it('signs and verifies a valid access token', () => {
      const token = signAccessToken(payload);
      expect(typeof token).toBe('string');
      const decoded = verifyAccessToken(token);
      expect(decoded.id).toBe(payload.id);
      expect(decoded.role).toBe(payload.role);
    });

    it('throws AppError(401) for an invalid token', () => {
      expect(() => verifyAccessToken('not.a.valid.token')).toThrow(AppError);
      expect(() => verifyAccessToken('not.a.valid.token')).toThrow('Invalid access token');
    });
  });

  describe('signRefreshToken / verifyRefreshToken', () => {
    it('signs and verifies a valid refresh token', () => {
      const token = signRefreshToken(payload);
      const decoded = verifyRefreshToken(token);
      expect(decoded.id).toBe(payload.id);
    });

    it('throws AppError(401) for an invalid refresh token', () => {
      expect(() => verifyRefreshToken('bad-token')).toThrow(AppError);
    });
  });
});
