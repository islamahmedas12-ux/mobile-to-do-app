import { User, UserSession } from '@prisma/client';
import { TokenPair } from '../../services/jwt.service';

/**
 * Test data factories and utilities
 */

export const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-123',
  email: 'test@example.com',
  username: 'testuser',
  passwordHash: '$2b$10$hashedpassword',
  firstName: 'Test',
  lastName: 'User',
  timezone: 'UTC',
  locale: 'en',
  emailVerified: false,
  twoFactorEnabled: false,
  twoFactorSecret: null,
  avatarUrl: null,
  theme: 'LIGHT',
  createdAt: new Date(),
  updatedAt: new Date(),
  lastLoginAt: null,
  ...overrides
});

export const createMockSession = (overrides: Partial<UserSession> = {}): UserSession => ({
  id: 'session-123',
  userId: 'user-123',
  token: 'refresh-token',
  refreshToken: 'refresh-token',
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  createdAt: new Date(),
  lastUsedAt: new Date(),
  ipAddress: '127.0.0.1',
  userAgent: 'Test Agent',
  ...overrides
});

export const createMockTokens = (overrides: Partial<TokenPair> = {}): TokenPair => ({
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  accessTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
  refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  ...overrides
});

export const createMockDeviceInfo = () => ({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  ipAddress: '127.0.0.1',
  deviceType: 'web' as const
});

/**
 * Test request helpers
 */
export const createMockRequest = (overrides: any = {}) => ({
  body: {},
  params: {},
  query: {},
  headers: {},
  user: null,
  session: null,
  ip: '127.0.0.1',
  get: jest.fn((header: string) => {
    if (header === 'User-Agent') return 'Test Agent';
    return null;
  }),
  cookies: {},
  ...overrides
});

export const createMockResponse = () => {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
    redirect: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    locals: {}
  };
  return res;
};

export const createMockNext = () => jest.fn();

/**
 * Validation helpers
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidJWT = (token: string): boolean => {
  const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
  return jwtRegex.test(token);
};

/**
 * Database mock helpers
 */
export const createPrismaMock = () => ({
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
});

/**
 * Wait for async operations
 */
export const waitFor = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Error assertion helpers
 */
export const expectError = (fn: () => Promise<any>, errorType: any, message?: string) => {
  expect(fn()).rejects.toThrow(errorType);
  if (message) {
    expect(fn()).rejects.toThrow(message);
  }
};

/**
 * API Response validation helpers
 */
export const expectSuccessResponse = (response: any, data?: any) => {
  expect(response.status).toBe('success');
  if (data) {
    expect(response.data).toEqual(expect.objectContaining(data));
  }
};

export const expectErrorResponse = (response: any, message?: string) => {
  expect(response.status).toBe('fail');
  if (message) {
    expect(response.message).toContain(message);
  }
};