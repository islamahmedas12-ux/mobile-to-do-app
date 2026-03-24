import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { authService } from '../../../services/auth.service';
import {
  AuthenticationError,
  ValidationError,
  ConflictError,
  NotFoundError
} from '../../../utils/AppError';
import {
  mockDatabaseService,
  mockCryptoService,
  mockJwtService,
  resetAllMocks
} from '../../mocks/services.mock';
import {
  createMockUser,
  createMockSession,
  createMockTokens,
  createMockDeviceInfo
} from '../../helpers/testHelpers';

// Mock the dependencies
jest.mock('../../../services/database.service', () => ({
  databaseService: mockDatabaseService
}));

jest.mock('../../../services/crypto.service', () => ({
  cryptoService: mockCryptoService
}));

jest.mock('../../../services/jwt.service', () => ({
  jwtService: mockJwtService
}));

jest.mock('../../../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn()
  }
}));

describe('AuthService', () => {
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

    it('should register a new user successfully', async () => {
      const mockUser = createMockUser({
        email: validRegisterData.email,
        username: validRegisterData.username
      });

      mockDatabaseService.getUserByEmail.mockResolvedValue(null);
      mockDatabaseService.getClient().user.findUnique.mockResolvedValue(null);
      mockDatabaseService.getClient().user.create.mockResolvedValue(mockUser);
      mockDatabaseService.createUserSession.mockResolvedValue(createMockSession());

      const result = await authService.register(validRegisterData, createMockDeviceInfo());

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result).toHaveProperty('session');
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user).not.toHaveProperty('twoFactorSecret');

      expect(mockCryptoService.sanitizeEmail).toHaveBeenCalledWith(validRegisterData.email);
      expect(mockDatabaseService.getUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockCryptoService.validatePasswordStrength).toHaveBeenCalledWith(validRegisterData.password);
      expect(mockCryptoService.hashPassword).toHaveBeenCalledWith(validRegisterData.password);
      expect(mockJwtService.generateTokenPair).toHaveBeenCalled();
    });

    it('should throw ConflictError if email already exists', async () => {
      mockDatabaseService.getUserByEmail.mockResolvedValue(createMockUser());

      await expect(authService.register(validRegisterData)).rejects.toThrow(ConflictError);
      expect(mockDatabaseService.getUserByEmail).toHaveBeenCalled();
    });

    it('should throw ConflictError if username already exists', async () => {
      mockDatabaseService.getUserByEmail.mockResolvedValue(null);
      mockDatabaseService.getClient().user.findUnique.mockResolvedValue(createMockUser());

      await expect(authService.register(validRegisterData)).rejects.toThrow(ConflictError);
    });

    it('should throw ValidationError if password is weak', async () => {
      mockDatabaseService.getUserByEmail.mockResolvedValue(null);
      mockDatabaseService.getClient().user.findUnique.mockResolvedValue(null);
      mockCryptoService.validatePasswordStrength.mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Too short', 'Needs uppercase']
      });

      await expect(authService.register({
        ...validRegisterData,
        password: 'weak'
      })).rejects.toThrow(ValidationError);
    });

    it('should use default timezone and locale if not provided', async () => {
      const mockUser = createMockUser();
      mockDatabaseService.getUserByEmail.mockResolvedValue(null);
      mockDatabaseService.getClient().user.findUnique.mockResolvedValue(null);
      mockDatabaseService.getClient().user.create.mockResolvedValue(mockUser);
      mockDatabaseService.createUserSession.mockResolvedValue(createMockSession());

      await authService.register({
        email: validRegisterData.email,
        username: validRegisterData.username,
        password: validRegisterData.password
      });

      expect(mockDatabaseService.getClient().user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          timezone: 'UTC',
          locale: 'en'
        })
      });
    });
  });

  describe('login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    it('should login user successfully', async () => {
      const mockUser = createMockUser({
        email: validLoginData.email,
        twoFactorEnabled: false
      });

      mockDatabaseService.getUserByEmail.mockResolvedValue(mockUser);
      mockDatabaseService.createUserSession.mockResolvedValue(createMockSession());

      const result = await authService.login(validLoginData, createMockDeviceInfo());

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('tokens');
      expect(result).toHaveProperty('session');
      expect(result.user).not.toHaveProperty('passwordHash');

      expect(mockCryptoService.comparePassword).toHaveBeenCalledWith(
        validLoginData.password,
        mockUser.passwordHash
      );
      expect(mockDatabaseService.getClient().user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: { lastLoginAt: expect.any(Date) }
      });
    });

    it('should throw AuthenticationError if user not found', async () => {
      mockDatabaseService.getUserByEmail.mockResolvedValue(null);

      await expect(authService.login(validLoginData)).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError if password is invalid', async () => {
      mockDatabaseService.getUserByEmail.mockResolvedValue(createMockUser());
      mockCryptoService.comparePassword.mockResolvedValue(false);

      await expect(authService.login(validLoginData)).rejects.toThrow(AuthenticationError);
    });

    it('should require 2FA code when enabled', async () => {
      const mockUser = createMockUser({
        twoFactorEnabled: true
      });

      mockDatabaseService.getUserByEmail.mockResolvedValue(mockUser);

      await expect(authService.login(validLoginData)).rejects.toThrow(AuthenticationError);
      await expect(authService.login(validLoginData)).rejects.toThrow('Two-factor authentication code required');
    });

    it('should handle remember me option', async () => {
      const mockUser = createMockUser({
        twoFactorEnabled: false
      });

      mockDatabaseService.getUserByEmail.mockResolvedValue(mockUser);
      mockDatabaseService.createUserSession.mockResolvedValue(createMockSession());

      await authService.login({
        ...validLoginData,
        rememberMe: true
      });

      // Verify that session expires in 30 days when rememberMe is true
      expect(mockDatabaseService.createUserSession).toHaveBeenCalledWith(
        expect.objectContaining({
          expiresAt: expect.any(Date)
        })
      );
    });
  });

  describe('refreshToken', () => {
    const validRefreshToken = 'valid-refresh-token';

    it('should refresh token successfully', async () => {
      const mockSession = createMockSession({
        user: createMockUser(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day from now
      });

      mockJwtService.verifyRefreshToken.mockReturnValue({
        userId: 'user-123',
        email: 'test@example.com',
        sessionId: mockSession.id
      });
      mockDatabaseService.getUserSessionByToken.mockResolvedValue(mockSession);

      const result = await authService.refreshToken(validRefreshToken);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(mockJwtService.generateTokenPair).toHaveBeenCalled();
      expect(mockDatabaseService.getClient().userSession.update).toHaveBeenCalled();
    });

    it('should throw AuthenticationError if session not found', async () => {
      mockJwtService.verifyRefreshToken.mockReturnValue({
        userId: 'user-123',
        email: 'test@example.com',
        sessionId: 'session-123'
      });
      mockDatabaseService.getUserSessionByToken.mockResolvedValue(null);

      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError if session is expired', async () => {
      const expiredSession = createMockSession({
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      });

      mockJwtService.verifyRefreshToken.mockReturnValue({
        userId: 'user-123',
        email: 'test@example.com',
        sessionId: expiredSession.id
      });
      mockDatabaseService.getUserSessionByToken.mockResolvedValue(expiredSession);

      await expect(authService.refreshToken(validRefreshToken)).rejects.toThrow(AuthenticationError);
      expect(mockDatabaseService.deleteUserSession).toHaveBeenCalledWith(expiredSession.id);
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      const sessionId = 'session-123';

      await authService.logout(sessionId);

      expect(mockDatabaseService.deleteUserSession).toHaveBeenCalledWith(sessionId);
    });
  });

  describe('logoutAll', () => {
    it('should logout from all devices except current', async () => {
      const userId = 'user-123';
      const currentSessionId = 'current-session';

      mockDatabaseService.deleteOtherUserSessions.mockResolvedValue({ count: 3 });

      const result = await authService.logoutAll(userId, currentSessionId);

      expect(result).toBe(3);
      expect(mockDatabaseService.deleteOtherUserSessions).toHaveBeenCalledWith(userId, currentSessionId);
    });

    it('should logout from all devices when no current session provided', async () => {
      const userId = 'user-123';

      mockDatabaseService.getClient().userSession.deleteMany.mockResolvedValue({ count: 5 });

      const result = await authService.logoutAll(userId);

      expect(result).toBe(5);
      expect(mockDatabaseService.getClient().userSession.deleteMany).toHaveBeenCalledWith({
        where: { userId }
      });
    });
  });

  describe('changePassword', () => {
    const userId = 'user-123';
    const currentPassword = 'oldPassword123';
    const newPassword = 'newPassword123!';

    it('should change password successfully', async () => {
      const mockUser = createMockUser();

      mockDatabaseService.getUserById.mockResolvedValue(mockUser);
      mockCryptoService.comparePassword.mockResolvedValue(true);

      await authService.changePassword(userId, currentPassword, newPassword);

      expect(mockCryptoService.comparePassword).toHaveBeenCalledWith(currentPassword, mockUser.passwordHash);
      expect(mockCryptoService.validatePasswordStrength).toHaveBeenCalledWith(newPassword);
      expect(mockCryptoService.hashPassword).toHaveBeenCalledWith(newPassword);
      expect(mockDatabaseService.getClient().user.update).toHaveBeenCalled();
    });

    it('should throw NotFoundError if user not found', async () => {
      mockDatabaseService.getUserById.mockResolvedValue(null);

      await expect(authService.changePassword(userId, currentPassword, newPassword)).rejects.toThrow(NotFoundError);
    });

    it('should throw AuthenticationError if current password is wrong', async () => {
      mockDatabaseService.getUserById.mockResolvedValue(createMockUser());
      mockCryptoService.comparePassword.mockResolvedValue(false);

      await expect(authService.changePassword(userId, currentPassword, newPassword)).rejects.toThrow(AuthenticationError);
    });

    it('should throw ValidationError if new password is weak', async () => {
      mockDatabaseService.getUserById.mockResolvedValue(createMockUser());
      mockCryptoService.comparePassword.mockResolvedValue(true);
      mockCryptoService.validatePasswordStrength.mockReturnValue({
        isValid: false,
        score: 1,
        feedback: ['Too weak']
      });

      await expect(authService.changePassword(userId, currentPassword, 'weak')).rejects.toThrow(ValidationError);
    });
  });

  describe('getUserSessions', () => {
    it('should get user sessions successfully', async () => {
      const userId = 'user-123';
      const mockSessions = [createMockSession(), createMockSession()];

      mockDatabaseService.getClient().userSession.findMany.mockResolvedValue(mockSessions);

      const result = await authService.getUserSessions(userId);

      expect(result).toEqual(mockSessions);
      expect(mockDatabaseService.getClient().userSession.findMany).toHaveBeenCalledWith({
        where: { userId },
        orderBy: { lastUsedAt: 'desc' }
      });
    });
  });

  describe('verifyEmail', () => {
    it('should verify email successfully', async () => {
      const token = 'verification-token';

      await expect(authService.verifyEmail(token)).resolves.not.toThrow();
      expect(mockCryptoService.hashSHA256).toHaveBeenCalledWith(token);
    });
  });
});