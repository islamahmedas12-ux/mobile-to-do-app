import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { config } from '../config/config';

interface ErrorResponse {
  status: string;
  message: string;
  code?: string;
  stack?: string;
  details?: any;
}

const handlePrismaError = (err: Prisma.PrismaClientKnownRequestError): AppError => {
  switch (err.code) {
    case 'P2002':
      return new AppError('Duplicate field value', 409, 'DUPLICATE_FIELD');
    case 'P2014':
      return new AppError('Invalid relation', 400, 'INVALID_RELATION');
    case 'P2003':
      return new AppError('Foreign key constraint failed', 400, 'FOREIGN_KEY_CONSTRAINT');
    case 'P2025':
      return new AppError('Record not found', 404, 'RECORD_NOT_FOUND');
    default:
      return new AppError('Database error', 500, 'DATABASE_ERROR');
  }
};

const handleValidationError = (err: any): AppError => {
  if (err.details) {
    const message = err.details.map((detail: any) => detail.message).join(', ');
    return new AppError(`Validation error: ${message}`, 400, 'VALIDATION_ERROR');
  }
  return new AppError('Validation error', 400, 'VALIDATION_ERROR');
};

const sendErrorDev = (err: AppError, res: Response) => {
  const response: ErrorResponse = {
    status: err.status,
    message: err.message,
    code: err.code,
    stack: err.stack,
    details: err
  };

  res.status(err.statusCode).json(response);
};

const sendErrorProd = (err: AppError, res: Response) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    const response: ErrorResponse = {
      status: err.status,
      message: err.message,
      code: err.code
    };

    res.status(err.statusCode).json(response);
  } else {
    // Programming or other unknown error: don't leak error details
    logger.error('ERROR:', err);

    res.status(500).json({
      status: 'error',
      message: 'Something went wrong!',
      code: 'INTERNAL_SERVER_ERROR'
    });
  }
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let error = err as AppError;

  // Set default values
  error.statusCode = error.statusCode || 500;
  error.status = error.status || 'error';

  // Log error
  logger.error(`${error.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`, {
    error: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Handle different error types
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    error = handlePrismaError(error);
  } else if (error.name === 'ValidationError') {
    error = handleValidationError(error);
  } else if (error.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token', 401, 'INVALID_TOKEN');
  } else if (error.name === 'TokenExpiredError') {
    error = new AppError('Token expired', 401, 'TOKEN_EXPIRED');
  } else if (error.name === 'CastError') {
    error = new AppError('Invalid data format', 400, 'INVALID_FORMAT');
  }

  // Send error response
  if (config.env === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};