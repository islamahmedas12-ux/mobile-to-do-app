import crypto from 'crypto';
import { config } from '../config/config';
import { databaseService } from './database.service';
import { jwtService } from './jwt.service';
import { cryptoService } from './crypto.service';
import { logger } from '../utils/logger';
import {
  AuthenticationError,
  ValidationError,
  ConflictError
} from '../utils/AppError';

export interface OAuthProfile {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  username?: string;
}

export interface OAuthState {
  state: string;
  redirectUrl?: string;
  provider: 'google' | 'github';
  expiresAt: Date;
}

class OAuthService {
  private stateStore = new Map<string, OAuthState>();

  /**
   * Generate OAuth authorization URL
   */
  generateAuthUrl(
    provider: 'google' | 'github',
    redirectUrl?: string
  ): { authUrl: string; state: string } {
    const state = crypto.randomBytes(32).toString('hex');
    const stateData: OAuthState = {
      state,
      redirectUrl,
      provider,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    };

    // Store state temporarily (in production, use Redis)
    this.stateStore.set(state, stateData);

    // Clean up expired states
    this.cleanupExpiredStates();

    let authUrl: string;

    switch (provider) {
      case 'google':
        authUrl = this.generateGoogleAuthUrl(state);
        break;
      case 'github':
        authUrl = this.generateGitHubAuthUrl(state);
        break;
      default:
        throw new ValidationError('Unsupported OAuth provider', 'UNSUPPORTED_PROVIDER');
    }

    return { authUrl, state };
  }

  /**
   * Handle OAuth callback
   */
  async handleCallback(
    provider: 'google' | 'github',
    code: string,
    state: string,
    deviceInfo?: any
  ) {
    // Validate state
    const stateData = this.stateStore.get(state);
    if (!stateData) {
      throw new AuthenticationError('Invalid or expired state', 'INVALID_STATE');
    }

    // Remove used state
    this.stateStore.delete(state);

    if (stateData.provider !== provider) {
      throw new AuthenticationError('Provider mismatch', 'PROVIDER_MISMATCH');
    }

    if (stateData.expiresAt < new Date()) {
      throw new AuthenticationError('State expired', 'STATE_EXPIRED');
    }

    let profile: OAuthProfile;

    try {
      // Exchange code for access token and get profile
      switch (provider) {
        case 'google':
          profile = await this.handleGoogleCallback(code);
          break;
        case 'github':
          profile = await this.handleGitHubCallback(code);
          break;
        default:
          throw new ValidationError('Unsupported OAuth provider', 'UNSUPPORTED_PROVIDER');
      }

      // Find or create user
      const authResult = await this.findOrCreateUser(profile, provider, deviceInfo);

      logger.info(`OAuth login successful: ${profile.email}`, {
        provider,
        userId: authResult.user.id
      });

      return {
        ...authResult,
        redirectUrl: stateData.redirectUrl
      };

    } catch (error) {
      logger.error(`OAuth ${provider} callback error:`, error);
      throw error;
    }
  }

  /**
   * Generate Google OAuth URL
   */
  private generateGoogleAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: config.oauth.google.clientId || '',
      redirect_uri: `${config.cors.origin[0]}/auth/google/callback`,
      response_type: 'code',
      scope: 'email profile',
      state,
      access_type: 'offline',
      prompt: 'consent'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Generate GitHub OAuth URL
   */
  private generateGitHubAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: config.oauth.github.clientId || '',
      redirect_uri: `${config.cors.origin[0]}/auth/github/callback`,
      scope: 'user:email',
      state
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  /**
   * Handle Google OAuth callback
   */
  private async handleGoogleCallback(code: string): Promise<OAuthProfile> {
    // Exchange code for access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        client_id: config.oauth.google.clientId || '',
        client_secret: config.oauth.google.clientSecret || '',
        code,
        grant_type: 'authorization_code',
        redirect_uri: `${config.cors.origin[0]}/auth/google/callback`
      })
    });

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      throw new AuthenticationError(`Google token exchange failed: ${error}`, 'TOKEN_EXCHANGE_FAILED');
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Get user profile
    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!profileResponse.ok) {
      const error = await profileResponse.text();
      throw new AuthenticationError(`Google profile fetch failed: ${error}`, 'PROFILE_FETCH_FAILED');
    }

    const profileData = await profileResponse.json();

    return {
      id: profileData.id,
      email: profileData.email,
      name: profileData.name,
      firstName: profileData.given_name,
      lastName: profileData.family_name,
      avatar: profileData.picture,
      username: profileData.email.split('@')[0] // Generate username from email
    };
  }

  /**
   * Handle GitHub OAuth callback
   */
  private async handleGitHubCallback(code: string): Promise<OAuthProfile> {
    // Exchange code for access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        client_id: config.oauth.github.clientId || '',
        client_secret: config.oauth.github.clientSecret || '',
        code
      })
    });

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      throw new AuthenticationError(`GitHub token exchange failed: ${error}`, 'TOKEN_EXCHANGE_FAILED');
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Get user profile
    const profileResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'Todo-App'
      }
    });

    if (!profileResponse.ok) {
      const error = await profileResponse.text();
      throw new AuthenticationError(`GitHub profile fetch failed: ${error}`, 'PROFILE_FETCH_FAILED');
    }

    const profileData = await profileResponse.json();

    // Get user email (might be private)
    let email = profileData.email;
    if (!email) {
      const emailResponse = await fetch('https://api.github.com/user/emails', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': 'Todo-App'
        }
      });

      if (emailResponse.ok) {
        const emailData = await emailResponse.json();
        const primaryEmail = emailData.find((e: any) => e.primary && e.verified);
        email = primaryEmail?.email;
      }
    }

    if (!email) {
      throw new AuthenticationError('No verified email found', 'NO_EMAIL_FOUND');
    }

    return {
      id: profileData.id.toString(),
      email,
      name: profileData.name,
      firstName: profileData.name?.split(' ')[0],
      lastName: profileData.name?.split(' ').slice(1).join(' '),
      avatar: profileData.avatar_url,
      username: profileData.login
    };
  }

  /**
   * Find or create user from OAuth profile
   */
  private async findOrCreateUser(
    profile: OAuthProfile,
    provider: 'google' | 'github',
    deviceInfo?: any
  ) {
    const email = cryptoService.sanitizeEmail(profile.email);

    // Check if user exists
    let user = await databaseService.getUserByEmail(email);

    if (user) {
      // User exists, verify email if not already verified
      if (!user.emailVerified) {
        await databaseService.getClient().user.update({
          where: { id: user.id },
          data: {
            emailVerified: true,
            emailVerifiedAt: new Date()
          }
        });
        user.emailVerified = true;
      }
    } else {
      // Create new user
      const username = await this.generateUniqueUsername(profile.username || profile.email.split('@')[0]);

      user = await databaseService.getClient().user.create({
        data: {
          email,
          username,
          firstName: profile.firstName,
          lastName: profile.lastName,
          avatar: profile.avatar,
          passwordHash: await cryptoService.hashPassword(cryptoService.generateSecureString(32)), // Random password
          emailVerified: true,
          emailVerifiedAt: new Date()
        }
      });
    }

    // Generate tokens and create session
    const tokens = jwtService.generateTokenPair(user.id, user.email);
    const session = await databaseService.createUserSession({
      userId: user.id,
      token: tokens.refreshToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.refreshTokenExpiresAt,
      ipAddress: deviceInfo?.ipAddress,
      userAgent: deviceInfo?.userAgent
    });

    // Update last login time
    await databaseService.getClient().user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    // Remove sensitive data
    const { passwordHash: _, twoFactorSecret: __, ...safeUser } = user;

    return {
      user: safeUser,
      tokens,
      session
    };
  }

  /**
   * Generate unique username
   */
  private async generateUniqueUsername(baseUsername: string): Promise<string> {
    let username = baseUsername.toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .substring(0, 30);

    let counter = 0;
    let finalUsername = username;

    while (true) {
      const existingUser = await databaseService.getClient().user.findUnique({
        where: { username: finalUsername }
      });

      if (!existingUser) {
        return finalUsername;
      }

      counter++;
      finalUsername = `${username}${counter}`;

      if (finalUsername.length > 30) {
        username = username.substring(0, 30 - counter.toString().length);
        finalUsername = `${username}${counter}`;
      }
    }
  }

  /**
   * Clean up expired states
   */
  private cleanupExpiredStates(): void {
    const now = new Date();
    for (const [state, stateData] of this.stateStore.entries()) {
      if (stateData.expiresAt < now) {
        this.stateStore.delete(state);
      }
    }
  }

  /**
   * Link OAuth account to existing user
   */
  async linkAccount(
    userId: string,
    provider: 'google' | 'github',
    code: string,
    state: string
  ): Promise<void> {
    // Similar to handleCallback but links to existing account
    // Implementation depends on your OAuth account linking strategy
    // This is a placeholder for future implementation
    logger.info(`Account linking requested for provider: ${provider}`, { userId });
  }

  /**
   * Unlink OAuth account
   */
  async unlinkAccount(userId: string, provider: 'google' | 'github'): Promise<void> {
    // Remove OAuth account link
    // Implementation depends on your OAuth account storage strategy
    // This is a placeholder for future implementation
    logger.info(`Account unlinking requested for provider: ${provider}`, { userId });
  }
}

export const oauthService = new OAuthService();