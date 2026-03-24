import { jest } from '@jest/globals';
import { createMockUser, createMockSession, createMockTokens } from '../helpers/testHelpers';

/**
 * Database Service Mock
 */
export const mockDatabaseService = {
  getClient: jest.fn(() => ({
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn()
    },
    userSession: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn()
    },
    $disconnect: jest.fn()
  })),
  connect: jest.fn().mockResolvedValue(undefined),
  disconnect: jest.fn().mockResolvedValue(undefined),
  healthCheck: jest.fn().mockResolvedValue(true),
  getUserByEmail: jest.fn(),
  getUserById: jest.fn(),
  createUserSession: jest.fn(),
  getUserSessionByToken: jest.fn(),
  deleteUserSession: jest.fn(),
  deleteOtherUserSessions: jest.fn().mockResolvedValue({ count: 0 })
};

/**
 * Crypto Service Mock
 */
export const mockCryptoService = {
  hashPassword: jest.fn().mockResolvedValue('$2b$10$hashedpassword'),
  comparePassword: jest.fn().mockResolvedValue(true),
  sanitizeEmail: jest.fn((email: string) => email.toLowerCase().trim()),
  validatePasswordStrength: jest.fn().mockReturnValue({
    isValid: true,
    score: 4,
    feedback: []
  }),
  hashSHA256: jest.fn().mockReturnValue('hashed-token'),
  generateSecureToken: jest.fn().mockReturnValue('secure-token')
};

/**
 * JWT Service Mock
 */
export const mockJwtService = {
  generateTokenPair: jest.fn(() => createMockTokens()),
  verifyAccessToken: jest.fn().mockReturnValue({
    userId: 'user-123',
    email: 'test@example.com',
    sessionId: 'session-123'
  }),
  verifyRefreshToken: jest.fn().mockReturnValue({
    userId: 'user-123',
    email: 'test@example.com',
    sessionId: 'session-123'
  }),
  generateAccessToken: jest.fn().mockReturnValue('mock-access-token'),
  generateRefreshToken: jest.fn().mockReturnValue('mock-refresh-token')
};

/**
 * Auth Service Mock
 */
export const mockAuthService = {
  register: jest.fn().mockResolvedValue({
    user: createMockUser(),
    tokens: createMockTokens(),
    session: createMockSession()
  }),
  login: jest.fn().mockResolvedValue({
    user: createMockUser(),
    tokens: createMockTokens(),
    session: createMockSession()
  }),
  refreshToken: jest.fn().mockResolvedValue(createMockTokens()),
  logout: jest.fn().mockResolvedValue(undefined),
  logoutAll: jest.fn().mockResolvedValue(2),
  changePassword: jest.fn().mockResolvedValue(undefined),
  getUserSessions: jest.fn().mockResolvedValue([createMockSession()]),
  verifyEmail: jest.fn().mockResolvedValue(undefined)
};

/**
 * OAuth Service Mock
 */
export const mockOauthService = {
  generateAuthUrl: jest.fn().mockReturnValue({
    authUrl: 'https://oauth.provider.com/auth',
    state: 'oauth-state-token'
  }),
  handleCallback: jest.fn().mockResolvedValue({
    user: createMockUser(),
    tokens: createMockTokens(),
    session: createMockSession(),
    redirectUrl: null
  })
};

/**
 * Logger Mock
 */
export const mockLogger = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
};

/**
 * Reset all mocks
 */
export const resetAllMocks = () => {
  jest.clearAllMocks();

  // Reset specific mock implementations
  mockDatabaseService.healthCheck.mockResolvedValue(true);
  mockCryptoService.comparePassword.mockResolvedValue(true);
  mockCryptoService.validatePasswordStrength.mockReturnValue({
    isValid: true,
    score: 4,
    feedback: []
  });
};