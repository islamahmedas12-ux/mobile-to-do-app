import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../config/config';
import { AuthenticationError } from '../utils/AppError';

export interface JwtPayload {
  userId: string;
  email: string;
  sessionId: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}

class JwtService {
  private readonly accessTokenSecret = config.jwt.secret;
  private readonly refreshTokenSecret = config.jwt.refreshSecret;
  private readonly accessTokenExpiresIn = config.jwt.expiresIn;
  private readonly refreshTokenExpiresIn = config.jwt.refreshExpiresIn;

  /**
   * Generate a secure session ID
   */
  generateSessionId(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate access token
   */
  generateAccessToken(payload: Omit<JwtPayload, 'type'>): string {
    const tokenPayload: JwtPayload = {
      ...payload,
      type: 'access'
    };

    return jwt.sign(tokenPayload, this.accessTokenSecret, {
      expiresIn: this.accessTokenExpiresIn,
      issuer: 'todo-app',
      audience: 'todo-app-users'
    });
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
    const tokenPayload: JwtPayload = {
      ...payload,
      type: 'refresh'
    };

    return jwt.sign(tokenPayload, this.refreshTokenSecret, {
      expiresIn: this.refreshTokenExpiresIn,
      issuer: 'todo-app',
      audience: 'todo-app-users'
    });
  }

  /**
   * Generate both access and refresh tokens
   */
  generateTokenPair(userId: string, email: string, sessionId?: string): TokenPair {
    const finalSessionId = sessionId || this.generateSessionId();

    const payload = {
      userId,
      email,
      sessionId: finalSessionId
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    // Calculate expiration dates
    const accessTokenExpiresAt = new Date();
    const refreshTokenExpiresAt = new Date();

    // Parse token expiration times
    const accessExpireMs = this.parseExpirationTime(this.accessTokenExpiresIn);
    const refreshExpireMs = this.parseExpirationTime(this.refreshTokenExpiresIn);

    accessTokenExpiresAt.setTime(accessTokenExpiresAt.getTime() + accessExpireMs);
    refreshTokenExpiresAt.setTime(refreshTokenExpiresAt.getTime() + refreshExpireMs);

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresAt,
      refreshTokenExpiresAt
    };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): JwtPayload {
    try {
      const payload = jwt.verify(token, this.accessTokenSecret, {
        issuer: 'todo-app',
        audience: 'todo-app-users'
      }) as JwtPayload;

      if (payload.type !== 'access') {
        throw new AuthenticationError('Invalid token type', 'INVALID_TOKEN_TYPE');
      }

      return payload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid token', 'INVALID_TOKEN');
      } else if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Token expired', 'TOKEN_EXPIRED');
      }
      throw error;
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): JwtPayload {
    try {
      const payload = jwt.verify(token, this.refreshTokenSecret, {
        issuer: 'todo-app',
        audience: 'todo-app-users'
      }) as JwtPayload;

      if (payload.type !== 'refresh') {
        throw new AuthenticationError('Invalid token type', 'INVALID_TOKEN_TYPE');
      }

      return payload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
      } else if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Refresh token expired', 'REFRESH_TOKEN_EXPIRED');
      }
      throw error;
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload;
    } catch {
      return null;
    }
  }

  /**
   * Parse expiration time string to milliseconds
   */
  private parseExpirationTime(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) {
      throw new Error(`Invalid expiration format: ${expiration}`);
    }

    const value = parseInt(match[1]);
    const unit = match[2];

    const multipliers = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000
    };

    return value * multipliers[unit as keyof typeof multipliers];
  }

  /**
   * Extract token from Authorization header
   */
  extractTokenFromHeader(authHeader?: string): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }

  /**
   * Get token expiration date
   */
  getTokenExpiration(token: string): Date | null {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    const expiration = this.getTokenExpiration(token);
    if (!expiration) {
      return true;
    }
    return expiration.getTime() <= Date.now();
  }
}

export const jwtService = new JwtService();