import { describe, it, expect, beforeEach } from '@jest/globals';
import { cryptoService } from '../../../services/crypto.service';

describe('CryptoService', () => {
  describe('sanitizeEmail', () => {
    it('should convert email to lowercase', () => {
      const result = cryptoService.sanitizeEmail('TEST@EXAMPLE.COM');
      expect(result).toBe('test@example.com');
    });

    it('should trim whitespace', () => {
      const result = cryptoService.sanitizeEmail('  test@example.com  ');
      expect(result).toBe('test@example.com');
    });

    it('should handle mixed case and whitespace', () => {
      const result = cryptoService.sanitizeEmail('  Test@Example.COM  ');
      expect(result).toBe('test@example.com');
    });

    it('should handle empty string', () => {
      const result = cryptoService.sanitizeEmail('');
      expect(result).toBe('');
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      const result = cryptoService.validatePasswordStrength('StrongPassword123!');
      expect(result.isValid).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(3);
      expect(result.feedback).toHaveLength(0);
    });

    it('should reject weak password - too short', () => {
      const result = cryptoService.validatePasswordStrength('123');
      expect(result.isValid).toBe(false);
      expect(result.feedback).toContain(expect.stringMatching(/short|length/i));
    });

    it('should reject weak password - no uppercase', () => {
      const result = cryptoService.validatePasswordStrength('weakpassword123');
      expect(result.isValid).toBe(false);
      expect(result.feedback.some(f => f.toLowerCase().includes('uppercase'))).toBe(true);
    });

    it('should reject weak password - no numbers', () => {
      const result = cryptoService.validatePasswordStrength('WeakPassword');
      expect(result.isValid).toBe(false);
      expect(result.feedback.some(f => f.toLowerCase().includes('number'))).toBe(true);
    });

    it('should reject weak password - common password', () => {
      const result = cryptoService.validatePasswordStrength('Password123');
      expect(result.isValid).toBe(false);
    });

    it('should provide helpful feedback for multiple issues', () => {
      const result = cryptoService.validatePasswordStrength('pass');
      expect(result.isValid).toBe(false);
      expect(result.feedback.length).toBeGreaterThan(1);
    });
  });

  describe('hashPassword and comparePassword', () => {
    it('should hash password successfully', async () => {
      const password = 'testPassword123';
      const hash = await cryptoService.hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash).toMatch(/^\$2[aby]?\$\d+\$/); // bcrypt format
    });

    it('should compare password correctly - valid password', async () => {
      const password = 'testPassword123';
      const hash = await cryptoService.hashPassword(password);

      const isValid = await cryptoService.comparePassword(password, hash);
      expect(isValid).toBe(true);
    });

    it('should compare password correctly - invalid password', async () => {
      const password = 'testPassword123';
      const wrongPassword = 'wrongPassword';
      const hash = await cryptoService.hashPassword(password);

      const isValid = await cryptoService.comparePassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });

    it('should handle empty password', async () => {
      const hash = await cryptoService.hashPassword('');
      const isValid = await cryptoService.comparePassword('', hash);
      expect(isValid).toBe(true);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'testPassword123';
      const hash1 = await cryptoService.hashPassword(password);
      const hash2 = await cryptoService.hashPassword(password);

      expect(hash1).not.toBe(hash2);
      // But both should be valid for the original password
      expect(await cryptoService.comparePassword(password, hash1)).toBe(true);
      expect(await cryptoService.comparePassword(password, hash2)).toBe(true);
    });
  });

  describe('hashSHA256', () => {
    it('should generate SHA256 hash', () => {
      const text = 'test-string';
      const hash = cryptoService.hashSHA256(text);

      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64); // SHA256 produces 64 character hex string
      expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });

    it('should generate same hash for same input', () => {
      const text = 'test-string';
      const hash1 = cryptoService.hashSHA256(text);
      const hash2 = cryptoService.hashSHA256(text);

      expect(hash1).toBe(hash2);
    });

    it('should generate different hash for different input', () => {
      const hash1 = cryptoService.hashSHA256('string1');
      const hash2 = cryptoService.hashSHA256('string2');

      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty string', () => {
      const hash = cryptoService.hashSHA256('');
      expect(hash).toBeDefined();
      expect(hash).toHaveLength(64);
    });
  });

  describe('generateSecureToken', () => {
    it('should generate secure random token', () => {
      const token = cryptoService.generateSecureToken();

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    it('should generate different tokens each time', () => {
      const token1 = cryptoService.generateSecureToken();
      const token2 = cryptoService.generateSecureToken();

      expect(token1).not.toBe(token2);
    });

    it('should respect custom length parameter', () => {
      const length = 16;
      const token = cryptoService.generateSecureToken(length);

      // Since it's hex encoded, the string length will be double the byte length
      expect(token).toHaveLength(length * 2);
    });

    it('should generate tokens with valid hex characters only', () => {
      const token = cryptoService.generateSecureToken();
      expect(token).toMatch(/^[a-f0-9]+$/);
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle null/undefined password in validation', () => {
      expect(() => cryptoService.validatePasswordStrength(null as any)).toThrow();
      expect(() => cryptoService.validatePasswordStrength(undefined as any)).toThrow();
    });

    it('should handle very long passwords', async () => {
      const longPassword = 'a'.repeat(1000) + 'A1!';
      const result = cryptoService.validatePasswordStrength(longPassword);
      expect(result.isValid).toBe(true);

      const hash = await cryptoService.hashPassword(longPassword);
      const isValid = await cryptoService.comparePassword(longPassword, hash);
      expect(isValid).toBe(true);
    });

    it('should handle special characters in passwords', async () => {
      const specialPassword = 'Test123!@#$%^&*()_+-=[]{}|;:,.<>?';
      const hash = await cryptoService.hashPassword(specialPassword);
      const isValid = await cryptoService.comparePassword(specialPassword, hash);
      expect(isValid).toBe(true);
    });

    it('should handle unicode characters', async () => {
      const unicodePassword = 'Test123ñáéíóú🔐';
      const hash = await cryptoService.hashPassword(unicodePassword);
      const isValid = await cryptoService.comparePassword(unicodePassword, hash);
      expect(isValid).toBe(true);
    });
  });
});