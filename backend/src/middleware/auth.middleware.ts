import { Request, Response, NextFunction } from 'express';
import { jwtService, JwtPayload } from '../services/jwt.service';
import { databaseService } from '../services/database.service';
import { AuthenticationError, AuthorizationError } from '../utils/AppError';
import { logger } from '../utils/logger';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        username: string;
        firstName?: string;
        lastName?: string;
        emailVerified: boolean;
        twoFactorEnabled: boolean;
      };
      session?: {
        id: string;
        token: string;
        expiresAt: Date;
      };
    }
  }
}

/**
 * Middleware to authenticate user using JWT
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract token from Authorization header or cookies
    let token = jwtService.extractTokenFromHeader(req.headers.authorization);

    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AuthenticationError('No token provided', 'NO_TOKEN'));
    }

    // Verify token
    const payload: JwtPayload = jwtService.verifyAccessToken(token);

    // Get session from database
    const session = await databaseService.getUserSessionByToken(payload.sessionId);

    if (!session) {
      return next(new AuthenticationError('Session not found', 'SESSION_NOT_FOUND'));
    }

    // Check if session is expired
    if (session.expiresAt < new Date()) {
      await databaseService.deleteUserSession(session.id);
      return next(new AuthenticationError('Session expired', 'SESSION_EXPIRED'));
    }

    // Check if user is still valid
    if (!session.user) {
      return next(new AuthenticationError('User not found', 'USER_NOT_FOUND'));
    }

    // Update session last used time
    await databaseService.updateUserSession(session.id, {
      lastUsedAt: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Attach user and session to request
    req.user = {
      id: session.user.id,
      email: session.user.email,
      username: session.user.username,
      firstName: session.user.firstName,
      lastName: session.user.lastName,
      emailVerified: session.user.emailVerified,
      twoFactorEnabled: session.user.twoFactorEnabled
    };

    req.session = {
      id: session.id,
      token: session.token,
      expiresAt: session.expiresAt
    };

    next();
  } catch (error) {
    logger.error('Authentication error:', error);

    if (error instanceof AuthenticationError) {
      return next(error);
    }

    return next(new AuthenticationError('Authentication failed', 'AUTH_FAILED'));
  }
};

/**
 * Middleware to check if user is authenticated but not required
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authenticate(req, res, () => {
      // Continue even if authentication fails
      next();
    });
  } catch (error) {
    // Log error but continue without authentication
    logger.debug('Optional authentication failed:', error);
    next();
  }
};

/**
 * Middleware to check if user email is verified
 */
export const requireEmailVerification = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AuthenticationError('Authentication required', 'AUTH_REQUIRED'));
  }

  if (!req.user.emailVerified) {
    return next(new AuthorizationError(
      'Email verification required',
      'EMAIL_VERIFICATION_REQUIRED'
    ));
  }

  next();
};

/**
 * Middleware to check if user has two-factor authentication enabled (if required)
 */
export const requireTwoFactor = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AuthenticationError('Authentication required', 'AUTH_REQUIRED'));
  }

  // Check if two-factor is required for this user (can be based on role, settings, etc.)
  const twoFactorRequired = req.user.twoFactorEnabled;

  if (twoFactorRequired && !req.session) {
    return next(new AuthorizationError(
      'Two-factor authentication required',
      'TWO_FACTOR_REQUIRED'
    ));
  }

  next();
};

/**
 * Middleware to check user permissions/roles
 */
export const authorize = (...allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required', 'AUTH_REQUIRED'));
    }

    try {
      // Get user with roles from database
      const userWithRoles = await databaseService.getUserById(req.user.id, false);

      if (!userWithRoles) {
        return next(new AuthenticationError('User not found', 'USER_NOT_FOUND'));
      }

      // For now, we'll implement basic role checking
      // In a more complex system, you might check project-specific roles
      const userRoles = ['user']; // Default role

      // Check if user has any of the required roles
      const hasPermission = allowedRoles.length === 0 ||
                           allowedRoles.some(role => userRoles.includes(role));

      if (!hasPermission) {
        return next(new AuthorizationError(
          'Insufficient permissions',
          'INSUFFICIENT_PERMISSIONS'
        ));
      }

      next();
    } catch (error) {
      logger.error('Authorization error:', error);
      return next(new AuthorizationError('Authorization failed', 'AUTHORIZATION_FAILED'));
    }
  };
};

/**
 * Middleware to check if user can access specific resource
 */
export const authorizeResource = (
  resourceType: 'task' | 'project' | 'comment',
  getResourceId: (req: Request) => string
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AuthenticationError('Authentication required', 'AUTH_REQUIRED'));
    }

    try {
      const resourceId = getResourceId(req);
      const userId = req.user.id;

      // Check resource ownership/access based on type
      let hasAccess = false;

      switch (resourceType) {
        case 'task':
          const task = await databaseService.getClient().task.findFirst({
            where: {
              id: resourceId,
              OR: [
                { userId },
                { shares: { some: { userId } } },
                { project: { members: { some: { userId } } } }
              ]
            }
          });
          hasAccess = !!task;
          break;

        case 'project':
          const projectMember = await databaseService.getClient().projectMember.findFirst({
            where: {
              projectId: resourceId,
              userId
            }
          });
          hasAccess = !!projectMember;
          break;

        case 'comment':
          const comment = await databaseService.getClient().comment.findFirst({
            where: {
              id: resourceId,
              OR: [
                { userId },
                { task: { userId } },
                { task: { shares: { some: { userId } } } },
                { task: { project: { members: { some: { userId } } } } }
              ]
            }
          });
          hasAccess = !!comment;
          break;
      }

      if (!hasAccess) {
        return next(new AuthorizationError(
          'Access denied to this resource',
          'RESOURCE_ACCESS_DENIED'
        ));
      }

      next();
    } catch (error) {
      logger.error('Resource authorization error:', error);
      return next(new AuthorizationError(
        'Resource authorization failed',
        'RESOURCE_AUTHORIZATION_FAILED'
      ));
    }
  };
};

/**
 * Middleware to validate session and refresh if needed
 */
export const validateSession = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session) {
    return next();
  }

  try {
    // Check if session is close to expiring (within 1 hour)
    const sessionExpiresIn = req.session.expiresAt.getTime() - Date.now();
    const oneHour = 60 * 60 * 1000;

    if (sessionExpiresIn < oneHour) {
      // Extend session if user is active
      const extendedExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // Extend by 24 hours

      await databaseService.updateUserSession(req.session.id, {
        lastUsedAt: new Date()
      });

      // Update session in request
      req.session.expiresAt = extendedExpiresAt;

      // Set new cookie if using cookie-based authentication
      if (req.cookies?.accessToken) {
        res.cookie('accessToken', req.session.token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
      }
    }

    next();
  } catch (error) {
    logger.error('Session validation error:', error);
    next();
  }
};

/**
 * Middleware to logout user by invalidating session
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session) {
    return next();
  }

  try {
    // Delete session from database
    await databaseService.deleteUserSession(req.session.id);

    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    // Remove session from request
    delete req.session;
    delete req.user;

    next();
  } catch (error) {
    logger.error('Logout error:', error);
    next(error);
  }
};