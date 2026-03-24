import { jest } from '@jest/globals';
import { databaseService } from '../services/database.service';

// Mock console methods to reduce noise in test output
const originalConsole = global.console;

beforeAll(async () => {
  // Reduce console noise during tests
  global.console = {
    ...originalConsole,
    log: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    error: originalConsole.error // Keep error logs for debugging
  };
});

afterAll(async () => {
  // Restore original console
  global.console = originalConsole;

  // Disconnect from database
  if (databaseService.getClient()) {
    await databaseService.disconnect();
  }
});

beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// Global test configuration
jest.setTimeout(30000); // 30 seconds timeout for all tests

// Mock environment variables for tests
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret-key-for-testing-only';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.BCRYPT_ROUNDS = '10';

// Global test helpers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidEmail(): R;
      toBeValidJWT(): R;
      toHaveProperty(key: string, value?: any): R;
    }
  }
}