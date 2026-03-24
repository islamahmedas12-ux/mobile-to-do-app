import express from 'express';
import request from 'supertest';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import 'express-async-errors';

import { authRoutes } from '../../../routes/auth.routes';
import { healthRoutes } from '../../../routes/health.routes';
import { userRoutes } from '../../../routes/user.routes';
import { errorHandler } from '../../../middleware/errorHandler';
import { createMockUser, createMockTokens } from '../../helpers/testHelpers';
import { jwtService } from '../../../services/jwt.service';

/**
 * Create test Express application
 */
export function createTestApp() {
  const app = express();

  // Basic middleware
  app.use(helmet());
  app.use(compression());
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Disable logging in tests
  if (process.env.NODE_ENV === 'test') {
    app.use(morgan('combined', { skip: () => true }));
  }

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/health', healthRoutes);
  app.use('/api/users', userRoutes);

  // Error handler
  app.use(errorHandler);

  return app;
}

/**
 * Test utilities for making authenticated requests
 */
export class TestClient {
  private app: express.Application;
  private authToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.app = createTestApp();
  }

  /**
   * Get supertest agent for making requests
   */
  get agent() {
    return request(this.app);
  }

  /**
   * Set authentication tokens
   */
  setAuth(accessToken: string, refreshToken?: string) {
    this.authToken = accessToken;
    this.refreshToken = refreshToken;
    return this;
  }

  /**
   * Clear authentication
   */
  clearAuth() {
    this.authToken = null;
    this.refreshToken = null;
    return this;
  }

  /**
   * Create authenticated user for testing
   */
  async createAuthenticatedUser(userData?: any) {
    const mockUser = createMockUser(userData);
    const tokens = createMockTokens();

    // Generate real JWT tokens for integration tests
    const realTokens = jwtService.generateTokenPair(mockUser.id, mockUser.email);

    this.setAuth(realTokens.accessToken, realTokens.refreshToken);

    return { user: mockUser, tokens: realTokens };
  }

  /**
   * Make GET request
   */
  get(path: string) {
    const req = this.agent.get(path);
    if (this.authToken) {
      req.set('Authorization', `Bearer ${this.authToken}`);
    }
    return req;
  }

  /**
   * Make POST request
   */
  post(path: string) {
    const req = this.agent.post(path);
    if (this.authToken) {
      req.set('Authorization', `Bearer ${this.authToken}`);
    }
    return req;
  }

  /**
   * Make PUT request
   */
  put(path: string) {
    const req = this.agent.put(path);
    if (this.authToken) {
      req.set('Authorization', `Bearer ${this.authToken}`);
    }
    return req;
  }

  /**
   * Make PATCH request
   */
  patch(path: string) {
    const req = this.agent.patch(path);
    if (this.authToken) {
      req.set('Authorization', `Bearer ${this.authToken}`);
    }
    return req;
  }

  /**
   * Make DELETE request
   */
  delete(path: string) {
    const req = this.agent.delete(path);
    if (this.authToken) {
      req.set('Authorization', `Bearer ${this.authToken}`);
    }
    return req;
  }
}

/**
 * Common test data generators
 */
export const testData = {
  validUser: {
    email: 'test@example.com',
    username: 'testuser',
    password: 'StrongPassword123!',
    confirmPassword: 'StrongPassword123!',
    firstName: 'Test',
    lastName: 'User'
  },

  validLogin: {
    email: 'test@example.com',
    password: 'StrongPassword123!'
  },

  invalidUser: {
    email: 'invalid-email',
    username: 'ab', // too short
    password: '123', // too weak
    confirmPassword: '456' // doesn't match
  },

  invalidLogin: {
    email: 'nonexistent@example.com',
    password: 'wrongpassword'
  }
};

/**
 * Test assertions helpers
 */
export const expectSuccessResponse = (response: request.Response, statusCode = 200) => {
  expect(response.status).toBe(statusCode);
  expect(response.body).toHaveProperty('status', 'success');
};

export const expectErrorResponse = (response: request.Response, statusCode: number) => {
  expect(response.status).toBe(statusCode);
  expect(response.body).toHaveProperty('status', 'fail');
  expect(response.body).toHaveProperty('message');
};

export const expectValidationError = (response: request.Response) => {
  expect(response.status).toBe(400);
  expect(response.body).toHaveProperty('status', 'fail');
  expect(response.body.message).toContain('validation');
};

export const expectAuthError = (response: request.Response) => {
  expect(response.status).toBe(401);
  expect(response.body).toHaveProperty('status', 'fail');
  expect(response.body.message).toMatch(/authentication|unauthorized/i);
};

export const expectUserData = (userData: any) => {
  expect(userData).toHaveProperty('id');
  expect(userData).toHaveProperty('email');
  expect(userData).toHaveProperty('username');
  expect(userData).not.toHaveProperty('passwordHash');
  expect(userData).not.toHaveProperty('twoFactorSecret');
};

export const expectTokenData = (tokenData: any) => {
  expect(tokenData).toHaveProperty('accessToken');
  expect(tokenData).toHaveProperty('refreshToken');
  expect(typeof tokenData.accessToken).toBe('string');
  expect(typeof tokenData.refreshToken).toBe('string');
  expect(tokenData.accessToken.split('.')).toHaveLength(3); // JWT format
  expect(tokenData.refreshToken.split('.')).toHaveLength(3); // JWT format
};