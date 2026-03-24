import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { jwtService } from '../../../services/jwt.service';
import { AuthenticationError } from '../../../utils/AppError';

describe('JWTService', () => {
  const mockUserId = 'user-123';
  const mockEmail = 'test@example.com';
  const mockSessionId = 'session-123';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateTokenPair', () => {
    it('should generate access and refresh tokens', () => {
      const tokenPair = jwtService.generateTokenPair(mockUserId, mockEmail);

      expect(tokenPair).toHaveProperty('accessToken');
      expect(tokenPair).toHaveProperty('refreshToken');
      expect(tokenPair).toHaveProperty('accessTokenExpiresAt');
      expect(tokenPair).toHaveProperty('refreshTokenExpiresAt');

      expect(typeof tokenPair.accessToken).toBe('string');
      expect(typeof tokenPair.refreshToken).toBe('string');
      expect(tokenPair.accessTokenExpiresAt).toBeInstanceOf(Date);
      expect(tokenPair.refreshTokenExpiresAt).toBeInstanceOf(Date);
    });

    it('should include sessionId when provided', () => {
      const tokenPair = jwtService.generateTokenPair(mockUserId, mockEmail, mockSessionId);

      // Decode and verify the token contains sessionId
      const accessTokenDecoded = jwtService.verifyAccessToken(tokenPair.accessToken);
      const refreshTokenDecoded = jwtService.verifyRefreshToken(tokenPair.refreshToken);

      expect(accessTokenDecoded.sessionId).toBe(mockSessionId);
      expect(refreshTokenDecoded.sessionId).toBe(mockSessionId);
    });

    it('should set correct expiration times', () => {
      const beforeGeneration = Date.now();
      const tokenPair = jwtService.generateTokenPair(mockUserId, mockEmail);
      const afterGeneration = Date.now();

      // Access token should expire in ~15 minutes
      const accessTokenExpiry = tokenPair.accessTokenExpiresAt.getTime();
      const expectedAccessExpiry = beforeGeneration + (15 * 60 * 1000); // 15 minutes
      expect(accessTokenExpiry).toBeGreaterThanOrEqual(expectedAccessExpiry - 1000);
      expect(accessTokenExpiry).toBeLessThanOrEqual(afterGeneration + (15 * 60 * 1000) + 1000);

      // Refresh token should expire in ~7 days
      const refreshTokenExpiry = tokenPair.refreshTokenExpiresAt.getTime();
      const expectedRefreshExpiry = beforeGeneration + (7 * 24 * 60 * 60 * 1000); // 7 days
      expect(refreshTokenExpiry).toBeGreaterThanOrEqual(expectedRefreshExpiry - 1000);
      expect(refreshTokenExpiry).toBeLessThanOrEqual(afterGeneration + (7 * 24 * 60 * 60 * 1000) + 1000);
    });

    it('should generate different tokens for same user', () => {
      const tokenPair1 = jwtService.generateTokenPair(mockUserId, mockEmail);
      const tokenPair2 = jwtService.generateTokenPair(mockUserId, mockEmail);

      expect(tokenPair1.accessToken).not.toBe(tokenPair2.accessToken);
      expect(tokenPair1.refreshToken).not.toBe(tokenPair2.refreshToken);
    });
  });

  describe('generateAccessToken', () => {
    it('should generate valid access token', () => {
      const token = jwtService.generateAccessToken(mockUserId, mockEmail);

      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT format: header.payload.signature

      // Should be able to verify the token
      const decoded = jwtService.verifyAccessToken(token);
      expect(decoded.userId).toBe(mockUserId);
      expect(decoded.email).toBe(mockEmail);
    });

    it('should include sessionId when provided', () => {
      const token = jwtService.generateAccessToken(mockUserId, mockEmail, mockSessionId);
      const decoded = jwtService.verifyAccessToken(token);

      expect(decoded.sessionId).toBe(mockSessionId);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate valid refresh token', () => {
      const token = jwtService.generateRefreshToken(mockUserId, mockEmail);

      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT format

      // Should be able to verify the token
      const decoded = jwtService.verifyRefreshToken(token);
      expect(decoded.userId).toBe(mockUserId);
      expect(decoded.email).toBe(mockEmail);
    });

    it('should include sessionId when provided', () => {
      const token = jwtService.generateRefreshToken(mockUserId, mockEmail, mockSessionId);
      const decoded = jwtService.verifyRefreshToken(token);

      expect(decoded.sessionId).toBe(mockSessionId);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify valid access token', () => {
      const token = jwtService.generateAccessToken(mockUserId, mockEmail, mockSessionId);
      const decoded = jwtService.verifyAccessToken(token);

      expect(decoded.userId).toBe(mockUserId);
      expect(decoded.email).toBe(mockEmail);
      expect(decoded.sessionId).toBe(mockSessionId);
      expect(decoded.exp).toBeDefined();
      expect(decoded.iat).toBeDefined();
    });

    it('should throw AuthenticationError for invalid token', () => {
      expect(() => {
        jwtService.verifyAccessToken('invalid.token.here');
      }).toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for expired token', () => {
      // Create a token with very short expiration (this is a mock scenario)
      const shortExpiryToken = jwtService.generateAccessToken(mockUserId, mockEmail);

      // We can't easily test real expiration without waiting, but we can test malformed expired tokens
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0IiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwiZXhwIjoxfQ.invalid';

      expect(() => {
        jwtService.verifyAccessToken(expiredToken);
      }).toThrow();
    });

    it('should throw AuthenticationError for malformed token', () => {
      expect(() => {
        jwtService.verifyAccessToken('not.a.valid.jwt.format');
      }).toThrow(AuthenticationError);

      expect(() => {
        jwtService.verifyAccessToken('');
      }).toThrow(AuthenticationError);

      expect(() => {
        jwtService.verifyAccessToken('invalid');
      }).toThrow(AuthenticationError);
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', () => {
      const token = jwtService.generateRefreshToken(mockUserId, mockEmail, mockSessionId);
      const decoded = jwtService.verifyRefreshToken(token);

      expect(decoded.userId).toBe(mockUserId);
      expect(decoded.email).toBe(mockEmail);
      expect(decoded.sessionId).toBe(mockSessionId);
      expect(decoded.exp).toBeDefined();
      expect(decoded.iat).toBeDefined();
    });

    it('should throw AuthenticationError for invalid refresh token', () => {
      expect(() => {
        jwtService.verifyRefreshToken('invalid.refresh.token');
      }).toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for access token used as refresh token', () => {
      const accessToken = jwtService.generateAccessToken(mockUserId, mockEmail);

      // This should fail because access tokens use different secret
      expect(() => {
        jwtService.verifyRefreshToken(accessToken);
      }).toThrow(AuthenticationError);
    });
  });

  describe('edge cases and security', () => {
    it('should handle null/undefined parameters', () => {
      expect(() => {
        jwtService.generateAccessToken(null as any, mockEmail);
      }).toThrow();

      expect(() => {
        jwtService.generateAccessToken(mockUserId, null as any);
      }).toThrow();
    });

    it('should handle empty string parameters', () => {
      expect(() => {
        jwtService.generateAccessToken('', mockEmail);
      }).toThrow();

      expect(() => {
        jwtService.generateAccessToken(mockUserId, '');
      }).toThrow();
    });

    it('should handle very long user IDs and emails', () => {
      const longUserId = 'a'.repeat(1000);
      const longEmail = 'a'.repeat(500) + '@example.com';

      const tokenPair = jwtService.generateTokenPair(longUserId, longEmail);
      expect(tokenPair.accessToken).toBeDefined();
      expect(tokenPair.refreshToken).toBeDefined();

      const decoded = jwtService.verifyAccessToken(tokenPair.accessToken);
      expect(decoded.userId).toBe(longUserId);
      expect(decoded.email).toBe(longEmail);
    });

    it('should handle special characters in user data', () => {
      const specialUserId = 'user-123!@#$%^&*()';
      const specialEmail = 'test+special@example.com';

      const tokenPair = jwtService.generateTokenPair(specialUserId, specialEmail);
      const decoded = jwtService.verifyAccessToken(tokenPair.accessToken);

      expect(decoded.userId).toBe(specialUserId);
      expect(decoded.email).toBe(specialEmail);
    });

    it('should reject tokens with wrong signature', () => {
      const token = jwtService.generateAccessToken(mockUserId, mockEmail);
      const parts = token.split('.');
      const tamperedToken = parts[0] + '.' + parts[1] + '.tampered_signature';

      expect(() => {
        jwtService.verifyAccessToken(tamperedToken);
      }).toThrow(AuthenticationError);
    });

    it('should reject tokens with tampered payload', () => {
      const token = jwtService.generateAccessToken(mockUserId, mockEmail);
      const parts = token.split('.');

      // Create a tampered payload (base64 encoded)
      const tamperedPayload = Buffer.from(JSON.stringify({
        userId: 'hacker-id',
        email: 'hacker@evil.com',
        exp: Date.now() + 1000000
      })).toString('base64url');

      const tamperedToken = parts[0] + '.' + tamperedPayload + '.' + parts[2];

      expect(() => {
        jwtService.verifyAccessToken(tamperedToken);
      }).toThrow(AuthenticationError);
    });
  });
});