import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { authenticate, requireEmailVerification } from '../../../middleware/auth.middleware';
import { AuthenticationError, ValidationError } from '../../../utils/AppError';
import {
  createMockRequest,
  createMockResponse,
  createMockNext,
  createMockUser
} from '../../helpers/testHelpers';
import { mockJwtService, mockDatabaseService } from '../../mocks/services.mock';

// Mock the JWT service
jest.mock('../../../services/jwt.service', () => ({
  jwtService: mockJwtService
}));

// Mock the database service
jest.mock('../../../services/database.service', () => ({
  databaseService: mockDatabaseService
}));

describe('Auth Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should authenticate user with valid Bearer token', async () => {
      const mockUser = createMockUser();
      const req = createMockRequest({
        headers: { authorization: 'Bearer valid-jwt-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);

      await authenticate(req, res, next);

      expect(req.user).toEqual(mockUser);
      expect(req.session).toEqual({ id: 'session-123' });
      expect(next).toHaveBeenCalledWith();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should authenticate user with token from cookies', async () => {
      const mockUser = createMockUser();
      const req = createMockRequest({
        cookies: { accessToken: 'cookie-jwt-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);

      await authenticate(req, res, next);

      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalledWith();
    });

    it('should return 401 when no token provided', async () => {
      const req = createMockRequest({
        headers: {},
        cookies: {}
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Access token required',
        code: 'ACCESS_TOKEN_REQUIRED'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when token is invalid', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer invalid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockImplementation(() => {
        throw new AuthenticationError('Invalid token', 'INVALID_TOKEN');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Invalid access token',
        code: 'INVALID_ACCESS_TOKEN'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when user not found in database', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer valid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: 'nonexistent-user',
        email: 'test@example.com',
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(null);

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'User not found',
        code: 'USER_NOT_FOUND'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle malformed Authorization header', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Invalid-Format' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Access token required',
        code: 'ACCESS_TOKEN_REQUIRED'
      });
    });

    it('should handle empty Authorization header', async () => {
      const req = createMockRequest({
        headers: { authorization: '' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Access token required',
        code: 'ACCESS_TOKEN_REQUIRED'
      });
    });

    it('should handle expired tokens', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer expired-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockImplementation(() => {
        throw new AuthenticationError('Token expired', 'TOKEN_EXPIRED');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Invalid access token',
        code: 'INVALID_ACCESS_TOKEN'
      });
    });

    it('should handle database errors gracefully', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer valid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: 'user-123',
        email: 'test@example.com',
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockRejectedValue(new Error('Database error'));

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should prefer Authorization header over cookies', async () => {
      const mockUser = createMockUser();
      const req = createMockRequest({
        headers: { authorization: 'Bearer header-token' },
        cookies: { accessToken: 'cookie-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);

      await authenticate(req, res, next);

      expect(mockJwtService.verifyAccessToken).toHaveBeenCalledWith('header-token');
      expect(req.user).toEqual(mockUser);
    });

    it('should handle case-insensitive Bearer prefix', async () => {
      const mockUser = createMockUser();
      const req = createMockRequest({
        headers: { authorization: 'bearer valid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);

      await authenticate(req, res, next);

      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalledWith();
    });
  });

  describe('requireEmailVerification', () => {
    it('should pass through when user email is verified', async () => {
      const req = createMockRequest({
        user: createMockUser({ emailVerified: true })
      });
      const res = createMockResponse();
      const next = createMockNext();

      await requireEmailVerification(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should return 403 when user email is not verified', async () => {
      const req = createMockRequest({
        user: createMockUser({ emailVerified: false })
      });
      const res = createMockResponse();
      const next = createMockNext();

      await requireEmailVerification(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Email verification required',
        code: 'EMAIL_VERIFICATION_REQUIRED'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when user is not authenticated', async () => {
      const req = createMockRequest({ user: null });
      const res = createMockResponse();
      const next = createMockNext();

      await requireEmailVerification(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Authentication required',
        code: 'AUTHENTICATION_REQUIRED'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle undefined emailVerified field', async () => {
      const req = createMockRequest({
        user: createMockUser({ emailVerified: undefined as any })
      });
      const res = createMockResponse();
      const next = createMockNext();

      await requireEmailVerification(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Email verification required',
        code: 'EMAIL_VERIFICATION_REQUIRED'
      });
    });

    it('should handle null emailVerified field', async () => {
      const req = createMockRequest({
        user: createMockUser({ emailVerified: null as any })
      });
      const res = createMockResponse();
      const next = createMockNext();

      await requireEmailVerification(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('Middleware chaining', () => {
    it('should work when chained together', async () => {
      const mockUser = createMockUser({ emailVerified: true });
      const req = createMockRequest({
        headers: { authorization: 'Bearer valid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: mockUser.id,
        email: mockUser.email,
        sessionId: 'session-123'
      });

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);

      // First middleware
      await authenticate(req, res, next);

      // Simulate that first middleware succeeded and req.user is set
      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalledWith();

      // Reset next mock for second middleware
      next.mockClear();

      // Second middleware
      await requireEmailVerification(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should stop chain when first middleware fails', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer invalid-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockImplementation(() => {
        throw new AuthenticationError('Invalid token', 'INVALID_TOKEN');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();

      // requireEmailVerification should not be called if authenticate fails
      // But if it somehow gets called, it should also fail
      await requireEmailVerification(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Security considerations', () => {
    it('should not expose sensitive information in error responses', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer malicious-token-with-sensitive-data' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockImplementation(() => {
        throw new Error('Database password is 123456'); // Sensitive error
      });

      await authenticate(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Invalid access token',
        code: 'INVALID_ACCESS_TOKEN'
      });

      // Should not include the sensitive error message
      const responseCall = res.json.mock.calls[0][0];
      expect(responseCall.message).not.toContain('Database password');
    });

    it('should handle malicious JWT payloads safely', async () => {
      const req = createMockRequest({
        headers: { authorization: 'Bearer malicious-jwt' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockReturnValue({
        userId: '../../../etc/passwd',
        email: '<script>alert("xss")</script>',
        sessionId: 'DROP TABLE users;'
      } as any);

      mockDatabaseService.getUserById.mockResolvedValue(null);

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(mockDatabaseService.getUserById).toHaveBeenCalledWith('../../../etc/passwd');
    });

    it('should handle very long tokens', async () => {
      const longToken = 'a'.repeat(10000);
      const req = createMockRequest({
        headers: { authorization: `Bearer ${longToken}` }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockJwtService.verifyAccessToken.mockImplementation(() => {
        throw new AuthenticationError('Token too long', 'TOKEN_TOO_LONG');
      });

      await authenticate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });
});