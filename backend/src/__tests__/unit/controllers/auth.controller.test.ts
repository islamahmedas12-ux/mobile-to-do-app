import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { authController } from '../../../controllers/auth.controller';
import {
  mockAuthService,
  mockOauthService,
  resetAllMocks
} from '../../mocks/services.mock';
import {
  createMockRequest,
  createMockResponse,
  createMockNext,
  createMockUser,
  createMockTokens,
  createMockSession
} from '../../helpers/testHelpers';
import { AuthenticationError, ValidationError } from '../../../utils/AppError';

// Mock the dependencies
jest.mock('../../../services/auth.service', () => ({
  authService: mockAuthService
}));

jest.mock('../../../services/oauth.service', () => ({
  oauthService: mockOauthService
}));

jest.mock('../../../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn()
  }
}));

jest.mock('../../../config/config', () => ({
  config: {
    env: 'test'
  }
}));

describe('AuthController', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('register', () => {
    const validRegisterData = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'StrongPassword123!',
      firstName: 'Test',
      lastName: 'User'
    };

    it('should register user successfully', async () => {
      const req = createMockRequest({
        body: validRegisterData,
        ip: '127.0.0.1'
      });
      const res = createMockResponse();
      const next = createMockNext();

      const mockResult = {
        user: createMockUser(),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.register.mockResolvedValue(mockResult);

      await authController.register(req, res, next);

      expect(mockAuthService.register).toHaveBeenCalledWith(
        validRegisterData,
        {
          userAgent: 'Test Agent',
          ipAddress: '127.0.0.1'
        }
      );

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'User registered successfully',
        data: {
          user: mockResult.user,
          tokens: mockResult.tokens
        }
      });

      expect(res.cookie).toHaveBeenCalledTimes(2); // Access and refresh tokens
      expect(next).not.toHaveBeenCalled();
    });

    it('should set secure cookies correctly', async () => {
      const req = createMockRequest({ body: validRegisterData });
      const res = createMockResponse();
      const next = createMockNext();

      const mockResult = {
        user: createMockUser(),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.register.mockResolvedValue(mockResult);

      await authController.register(req, res, next);

      expect(res.cookie).toHaveBeenCalledWith('accessToken', mockResult.tokens.accessToken, {
        httpOnly: true,
        secure: false, // test environment
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
      });

      expect(res.cookie).toHaveBeenCalledWith('refreshToken', mockResult.tokens.refreshToken, {
        httpOnly: true,
        secure: false, // test environment
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
    });

    it('should handle registration errors', async () => {
      const req = createMockRequest({ body: validRegisterData });
      const res = createMockResponse();
      const next = createMockNext();

      const error = new ValidationError('Email already exists', 'EMAIL_EXISTS');
      mockAuthService.register.mockRejectedValue(error);

      await authController.register(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    it('should login user successfully', async () => {
      const req = createMockRequest({
        body: validLoginData,
        ip: '127.0.0.1'
      });
      const res = createMockResponse();
      const next = createMockNext();

      const mockResult = {
        user: createMockUser(),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.login.mockResolvedValue(mockResult);

      await authController.login(req, res, next);

      expect(mockAuthService.login).toHaveBeenCalledWith(
        validLoginData,
        {
          userAgent: 'Test Agent',
          ipAddress: '127.0.0.1'
        }
      );

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Login successful',
        data: {
          user: mockResult.user,
          tokens: mockResult.tokens
        }
      });

      expect(res.cookie).toHaveBeenCalledTimes(2);
    });

    it('should handle invalid credentials', async () => {
      const req = createMockRequest({ body: validLoginData });
      const res = createMockResponse();
      const next = createMockNext();

      const error = new AuthenticationError('Invalid credentials', 'INVALID_CREDENTIALS');
      mockAuthService.login.mockRejectedValue(error);

      await authController.login(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('refreshToken', () => {
    it('should refresh token from request body', async () => {
      const refreshToken = 'valid-refresh-token';
      const req = createMockRequest({
        body: { refreshToken },
        ip: '127.0.0.1'
      });
      const res = createMockResponse();
      const next = createMockNext();

      const mockTokens = createMockTokens();
      mockAuthService.refreshToken.mockResolvedValue(mockTokens);

      await authController.refreshToken(req, res, next);

      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(
        refreshToken,
        {
          userAgent: 'Test Agent',
          ipAddress: '127.0.0.1'
        }
      );

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Token refreshed successfully',
        data: { tokens: mockTokens }
      });
    });

    it('should refresh token from cookies', async () => {
      const refreshToken = 'valid-refresh-token';
      const req = createMockRequest({
        body: {},
        cookies: { refreshToken }
      });
      const res = createMockResponse();
      const next = createMockNext();

      const mockTokens = createMockTokens();
      mockAuthService.refreshToken.mockResolvedValue(mockTokens);

      await authController.refreshToken(req, res, next);

      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(refreshToken, expect.any(Object));
    });

    it('should return error if no refresh token provided', async () => {
      const req = createMockRequest({
        body: {},
        cookies: {}
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.refreshToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Refresh token required',
        code: 'REFRESH_TOKEN_REQUIRED'
      });
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      const req = createMockRequest({
        session: { id: 'session-123' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.logout(req, res, next);

      expect(mockAuthService.logout).toHaveBeenCalledWith('session-123');
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Logout successful'
      });
    });

    it('should handle logout without session', async () => {
      const req = createMockRequest({ session: null });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.logout(req, res, next);

      expect(mockAuthService.logout).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Logout successful'
      });
    });
  });

  describe('logoutAll', () => {
    it('should logout from all devices successfully', async () => {
      const req = createMockRequest({
        user: createMockUser(),
        session: { id: 'session-123' },
        body: { password: 'password123' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockAuthService.logoutAll.mockResolvedValue(3);

      await authController.logoutAll(req, res, next);

      expect(mockAuthService.logoutAll).toHaveBeenCalledWith('user-123', 'session-123');
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Logged out from 3 devices'
      });
    });

    it('should return error if user not authenticated', async () => {
      const req = createMockRequest({
        user: null,
        body: { password: 'password123' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.logoutAll(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Authentication required'
      });
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const req = createMockRequest({
        user: createMockUser(),
        body: {
          currentPassword: 'oldPassword',
          newPassword: 'newPassword123!'
        }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.changePassword(req, res, next);

      expect(mockAuthService.changePassword).toHaveBeenCalledWith(
        'user-123',
        'oldPassword',
        'newPassword123!'
      );
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Password changed successfully'
      });
    });

    it('should return error if user not authenticated', async () => {
      const req = createMockRequest({
        user: null,
        body: { currentPassword: 'old', newPassword: 'new' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.changePassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Authentication required'
      });
    });
  });

  describe('getProfile', () => {
    it('should get user profile successfully', async () => {
      const mockUser = createMockUser();
      const req = createMockRequest({ user: mockUser });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.getProfile(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: {
          user: mockUser
        }
      });
    });

    it('should return error if user not authenticated', async () => {
      const req = createMockRequest({ user: null });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.getProfile(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Authentication required'
      });
    });
  });

  describe('getSessions', () => {
    it('should get user sessions successfully', async () => {
      const mockSessions = [createMockSession(), createMockSession()];
      const req = createMockRequest({
        user: createMockUser(),
        session: { id: 'session-123' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      mockAuthService.getUserSessions.mockResolvedValue(mockSessions);

      await authController.getSessions(req, res, next);

      expect(mockAuthService.getUserSessions).toHaveBeenCalledWith('user-123');
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: {
          sessions: expect.arrayContaining([
            expect.objectContaining({
              id: expect.any(String),
              isCurrent: expect.any(Boolean)
            })
          ])
        }
      });
    });
  });

  describe('OAuth methods', () => {
    describe('googleAuth', () => {
      it('should generate Google auth URL', async () => {
        const req = createMockRequest({
          query: { redirect: 'https://example.com/callback' }
        });
        const res = createMockResponse();
        const next = createMockNext();

        const mockResponse = {
          authUrl: 'https://accounts.google.com/oauth/authorize?...',
          state: 'random-state'
        };

        mockOauthService.generateAuthUrl.mockReturnValue(mockResponse);

        await authController.googleAuth(req, res, next);

        expect(mockOauthService.generateAuthUrl).toHaveBeenCalledWith('google', 'https://example.com/callback');
        expect(res.json).toHaveBeenCalledWith({
          status: 'success',
          data: mockResponse
        });
      });
    });

    describe('googleCallback', () => {
      it('should handle Google OAuth callback successfully', async () => {
        const req = createMockRequest({
          query: {
            code: 'auth-code',
            state: 'oauth-state'
          }
        });
        const res = createMockResponse();
        const next = createMockNext();

        const mockResult = {
          user: createMockUser(),
          tokens: createMockTokens(),
          session: createMockSession(),
          redirectUrl: null
        };

        mockOauthService.handleCallback.mockResolvedValue(mockResult);

        await authController.googleCallback(req, res, next);

        expect(mockOauthService.handleCallback).toHaveBeenCalledWith(
          'google',
          'auth-code',
          'oauth-state',
          expect.any(Object)
        );

        expect(res.json).toHaveBeenCalledWith({
          status: 'success',
          message: 'Google authentication successful',
          data: {
            user: mockResult.user,
            tokens: mockResult.tokens
          }
        });
      });

      it('should redirect when redirectUrl is provided', async () => {
        const req = createMockRequest({
          query: { code: 'auth-code', state: 'oauth-state' }
        });
        const res = createMockResponse();
        const next = createMockNext();

        const mockResult = {
          user: createMockUser(),
          tokens: createMockTokens(),
          session: createMockSession(),
          redirectUrl: 'https://example.com/success'
        };

        mockOauthService.handleCallback.mockResolvedValue(mockResult);

        await authController.googleCallback(req, res, next);

        expect(res.redirect).toHaveBeenCalledWith('https://example.com/success?success=true');
        expect(res.json).not.toHaveBeenCalled();
      });

      it('should return error for missing parameters', async () => {
        const req = createMockRequest({
          query: { code: 'auth-code' } // missing state
        });
        const res = createMockResponse();
        const next = createMockNext();

        await authController.googleCallback(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
          status: 'fail',
          message: 'Missing code or state parameter'
        });
      });
    });
  });

  describe('verifyEmail', () => {
    it('should verify email successfully', async () => {
      const req = createMockRequest({
        body: { token: 'verification-token' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      await authController.verifyEmail(req, res, next);

      expect(mockAuthService.verifyEmail).toHaveBeenCalledWith('verification-token');
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        message: 'Email verified successfully'
      });
    });
  });
});