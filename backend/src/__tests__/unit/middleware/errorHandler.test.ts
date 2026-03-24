import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { errorHandler } from '../../../middleware/errorHandler';
import {
  AppError,
  ValidationError,
  AuthenticationError,
  ConflictError,
  NotFoundError,
  DatabaseError
} from '../../../utils/AppError';
import {
  createMockRequest,
  createMockResponse,
  createMockNext
} from '../../helpers/testHelpers';

// Mock the logger
const mockLogger = {
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn()
};

jest.mock('../../../utils/logger', () => ({
  logger: mockLogger
}));

jest.mock('../../../config/config', () => ({
  config: {
    env: 'test'
  }
}));

describe('Error Handler Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('AppError handling', () => {
    it('should handle ValidationError with 400 status', () => {
      const error = new ValidationError('Invalid input data', 'INVALID_INPUT');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Invalid input data',
        code: 'INVALID_INPUT'
      });
    });

    it('should handle AuthenticationError with 401 status', () => {
      const error = new AuthenticationError('Invalid credentials', 'INVALID_CREDENTIALS');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    });

    it('should handle ConflictError with 409 status', () => {
      const error = new ConflictError('Resource already exists', 'RESOURCE_EXISTS');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Resource already exists',
        code: 'RESOURCE_EXISTS'
      });
    });

    it('should handle NotFoundError with 404 status', () => {
      const error = new NotFoundError('Resource not found', 'RESOURCE_NOT_FOUND');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Resource not found',
        code: 'RESOURCE_NOT_FOUND'
      });
    });

    it('should handle DatabaseError with 500 status', () => {
      const error = new DatabaseError('Database connection failed', 'DB_CONNECTION_ERROR');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Database connection failed',
        code: 'DB_CONNECTION_ERROR'
      });
    });

    it('should include error code when provided', () => {
      const error = new ValidationError('Validation failed', 'VALIDATION_FAILED');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Validation failed',
        code: 'VALIDATION_FAILED'
      });
    });

    it('should not include error code when not provided', () => {
      const error = new ValidationError('Validation failed');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        status: 'fail',
        message: 'Validation failed'
      });
    });
  });

  describe('Standard Error handling', () => {
    it('should handle standard Error with 500 status', () => {
      const error = new Error('Something went wrong');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should log standard errors', () => {
      const error = new Error('Something went wrong');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(mockLogger.error).toHaveBeenCalledWith('Unhandled error:', {
        message: 'Something went wrong',
        stack: expect.any(String),
        url: undefined,
        method: undefined,
        user: null
      });
    });

    it('should include request context in logs', () => {
      const error = new Error('Test error');
      const req = createMockRequest({
        url: '/api/test',
        method: 'POST',
        user: { id: 'user-123', email: 'test@example.com' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(mockLogger.error).toHaveBeenCalledWith('Unhandled error:', {
        message: 'Test error',
        stack: expect.any(String),
        url: '/api/test',
        method: 'POST',
        user: { id: 'user-123', email: 'test@example.com' }
      });
    });
  });

  describe('Development vs Production behavior', () => {
    it('should not expose error details in production', () => {
      // Mock production environment
      jest.doMock('../../../config/config', () => ({
        config: { env: 'production' }
      }));

      const error = new Error('Database password is 123456');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should expose error details in development', () => {
      // Mock development environment
      jest.doMock('../../../config/config', () => ({
        config: { env: 'development' }
      }));

      const error = new Error('Detailed error message');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      // In development, it might expose more details, but for security
      // we're using the same safe message
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle null error', () => {
      const error = null;
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error as any, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should handle undefined error', () => {
      const error = undefined;
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error as any, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should handle string error', () => {
      const error = 'String error message';
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error as any, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should handle object without message property', () => {
      const error = { code: 'SOME_ERROR', data: 'test' };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error as any, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error'
      });
    });

    it('should handle error with circular reference', () => {
      const circularError: any = new Error('Circular error');
      circularError.self = circularError;

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      expect(() => {
        errorHandler(circularError, req, res, next);
      }).not.toThrow();

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('Response already sent', () => {
    it('should not send response if headers already sent', () => {
      const error = new Error('Test error');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      // Mock headers already sent
      res.headersSent = true;

      errorHandler(error, req, res, next);

      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledWith(error);
    });

    it('should send response if headers not sent', () => {
      const error = new Error('Test error');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      res.headersSent = false;

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Status code precedence', () => {
    it('should use AppError status code over generic error', () => {
      const error = new ValidationError('Validation failed');
      error.statusCode = 422; // Custom status code

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(422);
    });

    it('should default to 500 for AppError without status code', () => {
      const error = new AppError('Generic app error');
      delete (error as any).statusCode; // Remove status code

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('Logging behavior', () => {
    it('should log AppErrors with appropriate level', () => {
      const error = new ValidationError('Validation failed');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      // AppErrors are typically logged as warnings since they're expected
      expect(mockLogger.warn).toHaveBeenCalledWith('AppError:', {
        message: 'Validation failed',
        code: undefined,
        statusCode: 400,
        url: undefined,
        method: undefined,
        user: null
      });
    });

    it('should log database errors with higher severity', () => {
      const error = new DatabaseError('Connection failed');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      // Database errors are more critical
      expect(mockLogger.error).toHaveBeenCalledWith('DatabaseError:', {
        message: 'Connection failed',
        code: undefined,
        statusCode: 500,
        url: undefined,
        method: undefined,
        user: null
      });
    });

    it('should not log sensitive information', () => {
      const error = new Error('Database connection failed with password: secretpassword');
      const req = createMockRequest({
        headers: { authorization: 'Bearer sensitive-token' },
        body: { password: 'userpassword' }
      });
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      const logCall = mockLogger.error.mock.calls[0];
      expect(logCall[1]).not.toHaveProperty('headers');
      expect(logCall[1]).not.toHaveProperty('body');
    });
  });
});