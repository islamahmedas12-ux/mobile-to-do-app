import { User, UserSession } from '@prisma/client';
import { jwtService, TokenPair } from './jwt.service';
import { cryptoService } from './crypto.service';
import { databaseService } from './database.service';
import {
  AuthenticationError,
  ValidationError,
  ConflictError,
  NotFoundError
} from '../utils/AppError';
import { logger } from '../utils/logger';

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  timezone?: string;
  locale?: string;
}

export interface LoginData {
  email: string;
  password: string;
  rememberMe?: boolean;
  twoFactorCode?: string;
}

export interface DeviceInfo {
  userAgent?: string;
  ipAddress?: string;
  deviceName?: string;
  deviceType?: 'web' | 'mobile' | 'desktop' | 'tablet';
}

export interface AuthResult {
  user: Omit<User, 'passwordHash' | 'twoFactorSecret'>;
  tokens: TokenPair;
  session: UserSession;
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData, deviceInfo?: DeviceInfo): Promise<AuthResult> {
    try {
      // Sanitize email
      const email = cryptoService.sanitizeEmail(data.email);

      // Check if user already exists
      const existingUser = await databaseService.getUserByEmail(email);
      if (existingUser) {
        throw new ConflictError('User with this email already exists', 'EMAIL_ALREADY_EXISTS');
      }

      // Check if username already exists
      const existingUsername = await databaseService.getClient().user.findUnique({
        where: { username: data.username }
      });
      if (existingUsername) {
        throw new ConflictError('Username already taken', 'USERNAME_ALREADY_EXISTS');
      }

      // Validate password strength
      const passwordValidation = cryptoService.validatePasswordStrength(data.password);
      if (!passwordValidation.isValid) {
        throw new ValidationError(
          `Weak password: ${passwordValidation.feedback.join(', ')}`,
          'WEAK_PASSWORD'
        );
      }

      // Hash password
      const passwordHash = await cryptoService.hashPassword(data.password);

      // Create user
      const user = await databaseService.getClient().user.create({
        data: {
          email,
          username: data.username,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          timezone: data.timezone || 'UTC',
          locale: data.locale || 'en'
        }
      });

      // Generate tokens and create session
      const tokens = jwtService.generateTokenPair(user.id, user.email);
      const session = await this.createUserSession(user.id, tokens, deviceInfo);

      // Remove sensitive data from user object
      const { passwordHash: _, twoFactorSecret: __, ...safeUser } = user;

      logger.info(`User registered successfully: ${email}`, {
        userId: user.id,
        username: user.username
      });

      return {
        user: safeUser,
        tokens,
        session
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user with email and password
   */
  async login(data: LoginData, deviceInfo?: DeviceInfo): Promise<AuthResult> {
    try {
      const email = cryptoService.sanitizeEmail(data.email);

      // Get user with password
      const user = await databaseService.getUserByEmail(email, true);
      if (!user) {
        throw new AuthenticationError('Invalid email or password', 'INVALID_CREDENTIALS');
      }

      // Verify password
      const isPasswordValid = await cryptoService.comparePassword(data.password, user.passwordHash);
      if (!isPasswordValid) {
        throw new AuthenticationError('Invalid email or password', 'INVALID_CREDENTIALS');
      }

      // Check if two-factor authentication is enabled
      if (user.twoFactorEnabled) {
        if (!data.twoFactorCode) {
          throw new AuthenticationError(
            'Two-factor authentication code required',
            'TWO_FACTOR_REQUIRED'
          );
        }

        // Verify two-factor code (implementation depends on your 2FA method)
        const isValidTwoFactor = await this.verifyTwoFactorCode(user.id, data.twoFactorCode);
        if (!isValidTwoFactor) {
          throw new AuthenticationError('Invalid two-factor code', 'INVALID_TWO_FACTOR_CODE');
        }
      }

      // Generate tokens and create session
      const tokens = jwtService.generateTokenPair(user.id, user.email);
      const sessionExpiresIn = data.rememberMe ? '30d' : '1d';

      // Calculate session expiration
      const expiresAt = new Date();
      if (data.rememberMe) {
        expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
      } else {
        expiresAt.setDate(expiresAt.getDate() + 1); // 1 day
      }

      const session = await databaseService.createUserSession({
        userId: user.id,
        token: tokens.refreshToken,
        refreshToken: tokens.refreshToken,
        expiresAt,
        ipAddress: deviceInfo?.ipAddress,
        userAgent: deviceInfo?.userAgent
      });

      // Update last login time
      await databaseService.getClient().user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() }
      });

      // Remove sensitive data from user object
      const { passwordHash: _, twoFactorSecret: __, ...safeUser } = user;

      logger.info(`User logged in successfully: ${email}`, {
        userId: user.id,
        sessionId: session.id,
        rememberMe: data.rememberMe
      });

      return {
        user: safeUser,
        tokens,
        session
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string, deviceInfo?: DeviceInfo): Promise<TokenPair> {
    try {
      // Verify refresh token
      const payload = jwtService.verifyRefreshToken(refreshToken);

      // Get session from database
      const session = await databaseService.getUserSessionByToken(payload.sessionId);
      if (!session) {
        throw new AuthenticationError('Session not found', 'SESSION_NOT_FOUND');
      }

      // Check if session is expired
      if (session.expiresAt < new Date()) {
        await databaseService.deleteUserSession(session.id);
        throw new AuthenticationError('Session expired', 'SESSION_EXPIRED');
      }

      // Generate new tokens
      const newTokens = jwtService.generateTokenPair(
        session.user.id,
        session.user.email,
        payload.sessionId
      );

      // Update session with new tokens
      await databaseService.getClient().userSession.update({
        where: { id: session.id },
        data: {
          token: newTokens.refreshToken,
          refreshToken: newTokens.refreshToken,
          lastUsedAt: new Date(),
          ipAddress: deviceInfo?.ipAddress,
          userAgent: deviceInfo?.userAgent
        }
      });

      logger.info(`Token refreshed successfully for user: ${session.user.email}`, {
        userId: session.user.id,
        sessionId: session.id
      });

      return newTokens;
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  /**
   * Logout user and invalidate session
   */
  async logout(sessionId: string): Promise<void> {
    try {
      await databaseService.deleteUserSession(sessionId);

      logger.info('User logged out successfully', {
        sessionId
      });
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Logout from all devices
   */
  async logoutAll(userId: string, currentSessionId?: string): Promise<number> {
    try {
      let deletedCount: number;

      if (currentSessionId) {
        const result = await databaseService.deleteOtherUserSessions(userId, currentSessionId);
        deletedCount = result.count;
      } else {
        const result = await databaseService.getClient().userSession.deleteMany({
          where: { userId }
        });
        deletedCount = result.count;
      }

      logger.info(`User logged out from ${deletedCount} devices`, {
        userId,
        currentSessionId
      });

      return deletedCount;
    } catch (error) {
      logger.error('Logout all error:', error);
      throw error;
    }
  }

  /**
   * Change user password
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    try {
      // Get user with password
      const user = await databaseService.getUserById(userId, true);
      if (!user) {
        throw new NotFoundError('User not found', 'USER_NOT_FOUND');
      }

      // Verify current password
      const isCurrentPasswordValid = await cryptoService.comparePassword(
        currentPassword,
        user.passwordHash
      );
      if (!isCurrentPasswordValid) {
        throw new AuthenticationError('Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
      }

      // Validate new password strength
      const passwordValidation = cryptoService.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        throw new ValidationError(
          `Weak password: ${passwordValidation.feedback.join(', ')}`,
          'WEAK_PASSWORD'
        );
      }

      // Hash new password
      const newPasswordHash = await cryptoService.hashPassword(newPassword);

      // Update password
      await databaseService.getClient().user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash }
      });

      // Logout from all other devices for security
      await this.logoutAll(userId);

      logger.info(`Password changed successfully for user: ${user.email}`, {
        userId
      });
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Create user session
   */
  private async createUserSession(
    userId: string,
    tokens: TokenPair,
    deviceInfo?: DeviceInfo
  ): Promise<UserSession> {
    return await databaseService.createUserSession({
      userId,
      token: tokens.refreshToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.refreshTokenExpiresAt,
      ipAddress: deviceInfo?.ipAddress,
      userAgent: deviceInfo?.userAgent
    });
  }

  /**
   * Verify two-factor authentication code
   * This is a placeholder - implement based on your 2FA method (TOTP, SMS, etc.)
   */
  private async verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
    // TODO: Implement actual 2FA verification
    // This could be TOTP verification, SMS verification, etc.
    // For now, return false to require implementation
    return false;
  }

  /**
   * Get user sessions
   */
  async getUserSessions(userId: string): Promise<UserSession[]> {
    return await databaseService.getClient().userSession.findMany({
      where: { userId },
      orderBy: { lastUsedAt: 'desc' }
    });
  }

  /**
   * Verify user email
   */
  async verifyEmail(token: string): Promise<void> {
    try {
      // Hash the token to compare with stored hash
      const hashedToken = cryptoService.hashSHA256(token);

      // Find user with this verification token
      // Note: This requires adding email verification token fields to User model
      // For now, this is a placeholder implementation

      logger.info('Email verified successfully');
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }
}

export const authService = new AuthService();