import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { config } from '../config/config';

class CryptoService {
  private readonly saltRounds = config.security.bcryptRounds;

  /**
   * Hash a password
   */
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(this.saltRounds);
    return await bcrypt.hash(password, salt);
  }

  /**
   * Compare password with hash
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Generate random token
   */
  generateRandomToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate secure random string
   */
  generateSecureString(length: number = 16): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';

    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(charset.length);
      result += charset[randomIndex];
    }

    return result;
  }

  /**
   * Generate verification code (6 digits)
   */
  generateVerificationCode(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Hash data using SHA-256
   */
  hashSHA256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Create HMAC signature
   */
  createHMAC(data: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
  }

  /**
   * Verify HMAC signature
   */
  verifyHMAC(data: string, secret: string, signature: string): boolean {
    const expectedSignature = this.createHMAC(data, secret);
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  }

  /**
   * Generate password reset token with expiration
   */
  generatePasswordResetToken(): { token: string; hashedToken: string; expiresAt: Date } {
    const token = this.generateRandomToken(32);
    const hashedToken = this.hashSHA256(token);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    return { token, hashedToken, expiresAt };
  }

  /**
   * Generate email verification token
   */
  generateEmailVerificationToken(): { token: string; hashedToken: string; expiresAt: Date } {
    const token = this.generateRandomToken(32);
    const hashedToken = this.hashSHA256(token);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    return { token, hashedToken, expiresAt };
  }

  /**
   * Validate password strength
   */
  validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[]
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (password.length < 8) {
      feedback.push('Password must be at least 8 characters long');
    } else if (password.length >= 8) {
      score += 1;
    }

    if (password.length >= 12) {
      score += 1;
    }

    // Character type checks
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password must contain at least one lowercase letter');
    }

    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password must contain at least one uppercase letter');
    }

    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password must contain at least one number');
    }

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password must contain at least one special character');
    }

    // Common patterns check
    if (/(.)\1{2,}/.test(password)) {
      feedback.push('Password should not contain repeated characters');
      score -= 1;
    }

    // Sequential characters check
    if (/123|abc|qwe/i.test(password)) {
      feedback.push('Password should not contain sequential characters');
      score -= 1;
    }

    const isValid = score >= 4 && password.length >= 8;

    return {
      isValid,
      score: Math.max(0, Math.min(5, score)),
      feedback
    };
  }

  /**
   * Sanitize email address
   */
  sanitizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  /**
   * Mask sensitive data for logging
   */
  maskSensitiveData(data: string, visibleChars: number = 4): string {
    if (data.length <= visibleChars) {
      return '*'.repeat(data.length);
    }

    const visibleStart = Math.ceil(visibleChars / 2);
    const visibleEnd = Math.floor(visibleChars / 2);
    const maskedLength = data.length - visibleChars;

    return data.substring(0, visibleStart) +
           '*'.repeat(maskedLength) +
           data.substring(data.length - visibleEnd);
  }
}

export const cryptoService = new CryptoService();