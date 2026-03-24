import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { ValidationError } from '../utils/AppError';

export interface ValidationSchema {
  body?: z.ZodSchema;
  query?: z.ZodSchema;
  params?: z.ZodSchema;
  headers?: z.ZodSchema;
}

/**
 * Middleware to validate request data using Zod schemas
 */
export const validate = (schema: ValidationSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate body
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }

      // Validate query parameters
      if (schema.query) {
        req.query = await schema.query.parseAsync(req.query);
      }

      // Validate route parameters
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }

      // Validate headers
      if (schema.headers) {
        req.headers = await schema.headers.parseAsync(req.headers);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          received: err.received
        }));

        const errorMessage = validationErrors
          .map(err => `${err.field}: ${err.message}`)
          .join('; ');

        return next(new ValidationError(errorMessage, 'VALIDATION_ERROR'));
      }

      next(error);
    }
  };
};

/**
 * Middleware to validate request body only
 */
export const validateBody = (schema: z.ZodSchema) => {
  return validate({ body: schema });
};

/**
 * Middleware to validate query parameters only
 */
export const validateQuery = (schema: z.ZodSchema) => {
  return validate({ query: schema });
};

/**
 * Middleware to validate route parameters only
 */
export const validateParams = (schema: z.ZodSchema) => {
  return validate({ params: schema });
};

/**
 * Custom validation for file uploads
 */
export const validateFileUpload = (options: {
  maxSize?: number;
  allowedMimeTypes?: string[];
  required?: boolean;
}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { maxSize = 5 * 1024 * 1024, allowedMimeTypes, required = false } = options;

    // Check if file is required
    if (required && (!req.files || Object.keys(req.files).length === 0)) {
      return next(new ValidationError('File is required', 'FILE_REQUIRED'));
    }

    // If no files uploaded and not required, continue
    if (!req.files || Object.keys(req.files).length === 0) {
      return next();
    }

    // Validate each uploaded file
    const files = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();

    for (const file of files) {
      // Check file size
      if (file.size > maxSize) {
        return next(new ValidationError(
          `File size too large. Maximum allowed size is ${maxSize} bytes`,
          'FILE_TOO_LARGE'
        ));
      }

      // Check MIME type
      if (allowedMimeTypes && !allowedMimeTypes.includes(file.mimetype)) {
        return next(new ValidationError(
          `Invalid file type. Allowed types: ${allowedMimeTypes.join(', ')}`,
          'INVALID_FILE_TYPE'
        ));
      }
    }

    next();
  };
};

/**
 * Sanitize request data to prevent XSS and injection attacks
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  const sanitizeValue = (value: any): any => {
    if (typeof value === 'string') {
      // Remove potential XSS characters
      return value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .trim();
    }

    if (Array.isArray(value)) {
      return value.map(sanitizeValue);
    }

    if (value && typeof value === 'object') {
      const sanitized: any = {};
      Object.keys(value).forEach(key => {
        sanitized[key] = sanitizeValue(value[key]);
      });
      return sanitized;
    }

    return value;
  };

  // Sanitize body
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }

  next();
};

/**
 * Rate limiting per user
 */
export const rateLimitPerUser = (maxRequests: number, windowMs: number) => {
  const requestCounts = new Map<string, { count: number; resetTime: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id || req.ip;
    const now = Date.now();

    if (!requestCounts.has(userId)) {
      requestCounts.set(userId, { count: 1, resetTime: now + windowMs });
      return next();
    }

    const userInfo = requestCounts.get(userId)!;

    if (now > userInfo.resetTime) {
      // Reset the counter
      userInfo.count = 1;
      userInfo.resetTime = now + windowMs;
      return next();
    }

    if (userInfo.count >= maxRequests) {
      return next(new ValidationError(
        'Too many requests. Please try again later.',
        'RATE_LIMIT_EXCEEDED'
      ));
    }

    userInfo.count++;
    next();
  };
};

/**
 * Validate pagination parameters
 */
export const validatePagination = (req: Request, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const sortBy = req.query.sortBy as string;
  const sortOrder = req.query.sortOrder as string;

  // Validate page number
  if (page < 1) {
    return next(new ValidationError('Page number must be greater than 0', 'INVALID_PAGE'));
  }

  // Validate limit
  if (limit < 1 || limit > 100) {
    return next(new ValidationError('Limit must be between 1 and 100', 'INVALID_LIMIT'));
  }

  // Validate sort order
  if (sortOrder && !['asc', 'desc'].includes(sortOrder.toLowerCase())) {
    return next(new ValidationError('Sort order must be "asc" or "desc"', 'INVALID_SORT_ORDER'));
  }

  // Add validated pagination to request
  req.pagination = {
    page,
    limit,
    skip: (page - 1) * limit,
    sortBy: sortBy || 'createdAt',
    sortOrder: (sortOrder?.toLowerCase() as 'asc' | 'desc') || 'desc'
  };

  next();
};

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      pagination?: {
        page: number;
        limit: number;
        skip: number;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
      };
    }
  }
}