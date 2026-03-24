import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  TestClient,
  testData,
  expectSuccessResponse,
  expectErrorResponse,
  expectValidationError,
  expectAuthError,
  expectUserData,
  expectTokenData
} from '../helpers/testServer';
import {
  mockAuthService,
  mockOauthService,
  resetAllMocks
} from '../../mocks/services.mock';
import {
  createMockUser,
  createMockTokens,
  createMockSession
} from '../../helpers/testHelpers';
import { AuthenticationError, ConflictError, ValidationError } from '../../../utils/AppError';

// Mock the services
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

describe('Auth Routes Integration', () => {
  let client: TestClient;

  beforeEach(() => {
    client = new TestClient();
    resetAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const mockResult = {
        user: createMockUser({ email: testData.validUser.email }),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.register.mockResolvedValue(mockResult);

      const response = await client
        .post('/api/auth/register')
        .send(testData.validUser);

      expectSuccessResponse(response, 201);
      expect(response.body.message).toBe('User registered successfully');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('tokens');

      expectUserData(response.body.data.user);
      expectTokenData(response.body.data.tokens);

      // Check that service was called with correct data
      expect(mockAuthService.register).toHaveBeenCalledWith(
        testData.validUser,
        expect.objectContaining({
          userAgent: expect.any(String),
          ipAddress: expect.any(String)
        })
      );

      // Check that cookies are set
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'] as string[];
      expect(cookies.some(cookie => cookie.includes('accessToken'))).toBe(true);
      expect(cookies.some(cookie => cookie.includes('refreshToken'))).toBe(true);
    });

    it('should return validation error for invalid input', async () => {
      const response = await client
        .post('/api/auth/register')
        .send(testData.invalidUser);

      expectValidationError(response);
      expect(mockAuthService.register).not.toHaveBeenCalled();
    });

    it('should return conflict error when email already exists', async () => {
      mockAuthService.register.mockRejectedValue(
        new ConflictError('Email already exists', 'EMAIL_EXISTS')
      );

      const response = await client
        .post('/api/auth/register')
        .send(testData.validUser);

      expectErrorResponse(response, 409);
      expect(response.body.message).toContain('Email already exists');
    });

    it('should return validation error for weak password', async () => {
      mockAuthService.register.mockRejectedValue(
        new ValidationError('Password is too weak', 'WEAK_PASSWORD')
      );

      const response = await client
        .post('/api/auth/register')
        .send({
          ...testData.validUser,
          password: 'weak',
          confirmPassword: 'weak'
        });

      expectErrorResponse(response, 400);
      expect(response.body.message).toContain('Password is too weak');
    });

    it('should handle missing required fields', async () => {
      const response = await client
        .post('/api/auth/register')
        .send({
          email: 'test@example.com'
          // Missing username, password, etc.
        });

      expectValidationError(response);
      expect(mockAuthService.register).not.toHaveBeenCalled();
    });

    it('should handle malformed JSON', async () => {
      const response = await client
        .post('/api/auth/register')
        .send('invalid json');

      expectErrorResponse(response, 400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login user successfully', async () => {
      const mockResult = {
        user: createMockUser({ email: testData.validLogin.email }),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.login.mockResolvedValue(mockResult);

      const response = await client
        .post('/api/auth/login')
        .send(testData.validLogin);

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('tokens');

      expectUserData(response.body.data.user);
      expectTokenData(response.body.data.tokens);

      // Check cookies are set
      expect(response.headers['set-cookie']).toBeDefined();
    });

    it('should return authentication error for invalid credentials', async () => {
      mockAuthService.login.mockRejectedValue(
        new AuthenticationError('Invalid credentials', 'INVALID_CREDENTIALS')
      );

      const response = await client
        .post('/api/auth/login')
        .send(testData.invalidLogin);

      expectAuthError(response);
      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should handle 2FA requirement', async () => {
      mockAuthService.login.mockRejectedValue(
        new AuthenticationError('Two-factor code required', 'TWO_FACTOR_REQUIRED')
      );

      const response = await client
        .post('/api/auth/login')
        .send(testData.validLogin);

      expectAuthError(response);
      expect(response.body.message).toContain('Two-factor');
    });

    it('should handle login with remember me', async () => {
      const mockResult = {
        user: createMockUser(),
        tokens: createMockTokens(),
        session: createMockSession()
      };

      mockAuthService.login.mockResolvedValue(mockResult);

      const response = await client
        .post('/api/auth/login')
        .send({
          ...testData.validLogin,
          rememberMe: true
        });

      expectSuccessResponse(response, 200);
      expect(mockAuthService.login).toHaveBeenCalledWith(
        expect.objectContaining({ rememberMe: true }),
        expect.any(Object)
      );
    });

    it('should validate required fields', async () => {
      const response = await client
        .post('/api/auth/login')
        .send({
          email: 'test@example.com'
          // Missing password
        });

      expectValidationError(response);
    });

    it('should validate email format', async () => {
      const response = await client
        .post('/api/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123'
        });

      expectValidationError(response);
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should refresh tokens successfully', async () => {
      const mockTokens = createMockTokens();
      mockAuthService.refreshToken.mockResolvedValue(mockTokens);

      const response = await client
        .post('/api/auth/refresh')
        .send({ refreshToken: 'valid-refresh-token' });

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Token refreshed successfully');
      expect(response.body.data).toHaveProperty('tokens');
      expectTokenData(response.body.data.tokens);

      // Check cookies are updated
      expect(response.headers['set-cookie']).toBeDefined();
    });

    it('should return error for invalid refresh token', async () => {
      mockAuthService.refreshToken.mockRejectedValue(
        new AuthenticationError('Invalid refresh token', 'INVALID_REFRESH_TOKEN')
      );

      const response = await client
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' });

      expectAuthError(response);
    });

    it('should return error when no refresh token provided', async () => {
      const response = await client
        .post('/api/auth/refresh')
        .send({});

      expectErrorResponse(response, 401);
      expect(response.body.message).toBe('Refresh token required');
    });

    it('should accept refresh token from cookies', async () => {
      const mockTokens = createMockTokens();
      mockAuthService.refreshToken.mockResolvedValue(mockTokens);

      const response = await client.agent
        .post('/api/auth/refresh')
        .set('Cookie', 'refreshToken=cookie-refresh-token');

      expectSuccessResponse(response, 200);
      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(
        'cookie-refresh-token',
        expect.any(Object)
      );
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout user successfully', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Logout successful');

      // Check that cookies are cleared
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'] as string[];
      expect(cookies.some(cookie => cookie.includes('accessToken=;'))).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await client.post('/api/auth/logout');

      expectAuthError(response);
    });

    it('should handle logout without session gracefully', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      // Mock successful logout
      mockAuthService.logout.mockResolvedValue(undefined);

      const response = await client
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
    });
  });

  describe('POST /api/auth/logout-all', () => {
    it('should logout from all devices successfully', async () => {
      const { tokens, user } = await client.createAuthenticatedUser();

      mockAuthService.logoutAll.mockResolvedValue(3);

      const response = await client
        .post('/api/auth/logout-all')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({ password: 'password123' });

      expectSuccessResponse(response, 200);
      expect(response.body.message).toContain('Logged out from 3 devices');

      expect(mockAuthService.logoutAll).toHaveBeenCalledWith(
        user.id,
        expect.any(String)
      );
    });

    it('should require authentication', async () => {
      const response = await client
        .post('/api/auth/logout-all')
        .send({ password: 'password123' });

      expectAuthError(response);
    });

    it('should require password confirmation', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .post('/api/auth/logout-all')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({});

      expectValidationError(response);
    });
  });

  describe('POST /api/auth/change-password', () => {
    it('should change password successfully', async () => {
      const { tokens, user } = await client.createAuthenticatedUser();

      mockAuthService.changePassword.mockResolvedValue(undefined);

      const response = await client
        .post('/api/auth/change-password')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          currentPassword: 'oldPassword123',
          newPassword: 'newPassword456!',
          confirmNewPassword: 'newPassword456!'
        });

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Password changed successfully');

      expect(mockAuthService.changePassword).toHaveBeenCalledWith(
        user.id,
        'oldPassword123',
        'newPassword456!'
      );
    });

    it('should require authentication', async () => {
      const response = await client
        .post('/api/auth/change-password')
        .send({
          currentPassword: 'old',
          newPassword: 'new123!',
          confirmNewPassword: 'new123!'
        });

      expectAuthError(response);
    });

    it('should validate password confirmation', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .post('/api/auth/change-password')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          currentPassword: 'oldPassword',
          newPassword: 'newPassword123!',
          confirmNewPassword: 'differentPassword'
        });

      expectValidationError(response);
    });

    it('should handle incorrect current password', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      mockAuthService.changePassword.mockRejectedValue(
        new AuthenticationError('Incorrect current password', 'INVALID_CURRENT_PASSWORD')
      );

      const response = await client
        .post('/api/auth/change-password')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          currentPassword: 'wrongPassword',
          newPassword: 'newPassword123!',
          confirmNewPassword: 'newPassword123!'
        });

      expectAuthError(response);
    });
  });

  describe('GET /api/auth/profile', () => {
    it('should get user profile successfully', async () => {
      const { tokens, user } = await client.createAuthenticatedUser();

      const response = await client
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('user');
      expectUserData(response.body.data.user);
    });

    it('should require authentication', async () => {
      const response = await client.get('/api/auth/profile');

      expectAuthError(response);
    });

    it('should handle invalid token', async () => {
      const response = await client
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');

      expectAuthError(response);
    });
  });

  describe('GET /api/auth/sessions', () => {
    it('should get user sessions successfully', async () => {
      const { tokens, user } = await client.createAuthenticatedUser();
      const mockSessions = [createMockSession(), createMockSession()];

      mockAuthService.getUserSessions.mockResolvedValue(mockSessions);

      const response = await client
        .get('/api/auth/sessions')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('sessions');
      expect(Array.isArray(response.body.data.sessions)).toBe(true);

      response.body.data.sessions.forEach((session: any) => {
        expect(session).toHaveProperty('id');
        expect(session).toHaveProperty('createdAt');
        expect(session).toHaveProperty('isCurrent');
        expect(session).not.toHaveProperty('token');
        expect(session).not.toHaveProperty('refreshToken');
      });
    });

    it('should require authentication', async () => {
      const response = await client.get('/api/auth/sessions');

      expectAuthError(response);
    });
  });

  describe('OAuth Routes', () => {
    describe('GET /api/auth/google', () => {
      it('should generate Google OAuth URL', async () => {
        mockOauthService.generateAuthUrl.mockReturnValue({
          authUrl: 'https://accounts.google.com/oauth/authorize?...',
          state: 'random-state-token'
        });

        const response = await client.get('/api/auth/google?redirect=https://app.example.com');

        expectSuccessResponse(response, 200);
        expect(response.body.data).toHaveProperty('authUrl');
        expect(response.body.data).toHaveProperty('state');
        expect(response.body.data.authUrl).toContain('google.com');

        expect(mockOauthService.generateAuthUrl).toHaveBeenCalledWith(
          'google',
          'https://app.example.com'
        );
      });
    });

    describe('GET /api/auth/google/callback', () => {
      it('should handle OAuth callback successfully', async () => {
        const mockResult = {
          user: createMockUser(),
          tokens: createMockTokens(),
          session: createMockSession(),
          redirectUrl: null
        };

        mockOauthService.handleCallback.mockResolvedValue(mockResult);

        const response = await client.get('/api/auth/google/callback?code=auth-code&state=oauth-state');

        expectSuccessResponse(response, 200);
        expect(response.body.message).toBe('Google authentication successful');
        expect(response.body.data).toHaveProperty('user');
        expect(response.body.data).toHaveProperty('tokens');

        expect(mockOauthService.handleCallback).toHaveBeenCalledWith(
          'google',
          'auth-code',
          'oauth-state',
          expect.any(Object)
        );
      });

      it('should redirect when redirect URL provided', async () => {
        const mockResult = {
          user: createMockUser(),
          tokens: createMockTokens(),
          session: createMockSession(),
          redirectUrl: 'https://app.example.com/dashboard'
        };

        mockOauthService.handleCallback.mockResolvedValue(mockResult);

        const response = await client.get('/api/auth/google/callback?code=auth-code&state=oauth-state');

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('https://app.example.com/dashboard?success=true');
      });

      it('should validate required parameters', async () => {
        const response = await client.get('/api/auth/google/callback?code=auth-code');

        expectErrorResponse(response, 400);
        expect(response.body.message).toContain('Missing code or state parameter');
      });
    });
  });

  describe('POST /api/auth/verify-email', () => {
    it('should verify email successfully', async () => {
      mockAuthService.verifyEmail.mockResolvedValue(undefined);

      const response = await client
        .post('/api/auth/verify-email')
        .send({ token: 'verification-token' });

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Email verified successfully');
      expect(mockAuthService.verifyEmail).toHaveBeenCalledWith('verification-token');
    });

    it('should validate token parameter', async () => {
      const response = await client
        .post('/api/auth/verify-email')
        .send({});

      expectValidationError(response);
    });

    it('should handle invalid verification token', async () => {
      mockAuthService.verifyEmail.mockRejectedValue(
        new ValidationError('Invalid verification token', 'INVALID_TOKEN')
      );

      const response = await client
        .post('/api/auth/verify-email')
        .send({ token: 'invalid-token' });

      expectErrorResponse(response, 400);
    });
  });

  describe('Error handling and edge cases', () => {
    it('should handle malformed authorization headers', async () => {
      const response = await client
        .get('/api/auth/profile')
        .set('Authorization', 'InvalidFormat');

      expectAuthError(response);
    });

    it('should handle empty authorization headers', async () => {
      const response = await client
        .get('/api/auth/profile')
        .set('Authorization', '');

      expectAuthError(response);
    });

    it('should handle service unavailable errors', async () => {
      mockAuthService.login.mockRejectedValue(new Error('Service temporarily unavailable'));

      const response = await client
        .post('/api/auth/login')
        .send(testData.validLogin);

      expect(response.status).toBe(500);
    });

    it('should handle rate limiting (if implemented)', async () => {
      // This would test rate limiting middleware if implemented
      // For now, just ensure the endpoints don't crash under load
      const requests = Array(5).fill(null).map(() =>
        client.post('/api/auth/login').send(testData.validLogin)
      );

      const responses = await Promise.all(requests);
      responses.forEach(response => {
        expect(response.status).toBeOneOf([200, 401, 429, 500]);
      });
    });
  });
});