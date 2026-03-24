import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { oauthService } from '../services/oauth.service';
import { logger } from '../utils/logger';
import { config } from '../config/config';

class AuthController {
  /**
   * Register a new user
   */
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      };

      const result = await authService.register(req.body, deviceInfo);

      // Set secure cookies
      this.setAuthCookies(res, result.tokens);

      res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: {
          user: result.user,
          tokens: result.tokens
        }
      });

      logger.info(`User registered: ${result.user.email}`, {
        userId: result.user.id,
        ip: req.ip
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   */
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      };

      const result = await authService.login(req.body, deviceInfo);

      // Set secure cookies
      this.setAuthCookies(res, result.tokens);

      res.json({
        status: 'success',
        message: 'Login successful',
        data: {
          user: result.user,
          tokens: result.tokens
        }
      });

      logger.info(`User logged in: ${result.user.email}`, {
        userId: result.user.id,
        ip: req.ip
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

      if (!refreshToken) {
        return res.status(401).json({
          status: 'fail',
          message: 'Refresh token required',
          code: 'REFRESH_TOKEN_REQUIRED'
        });
      }

      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      };

      const tokens = await authService.refreshToken(refreshToken, deviceInfo);

      // Set secure cookies
      this.setAuthCookies(res, tokens);

      res.json({
        status: 'success',
        message: 'Token refreshed successfully',
        data: { tokens }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout user
   */
  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.session) {
        await authService.logout(req.session.id);
      }

      // Clear cookies
      this.clearAuthCookies(res);

      res.json({
        status: 'success',
        message: 'Logout successful'
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout from all devices
   */
  async logoutAll(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const deletedCount = await authService.logoutAll(
        req.user.id,
        req.session?.id
      );

      // Clear cookies
      this.clearAuthCookies(res);

      res.json({
        status: 'success',
        message: `Logged out from ${deletedCount} devices`
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password
   */
  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const { currentPassword, newPassword } = req.body;

      await authService.changePassword(
        req.user.id,
        currentPassword,
        newPassword
      );

      res.json({
        status: 'success',
        message: 'Password changed successfully'
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      res.json({
        status: 'success',
        data: {
          user: req.user
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user sessions
   */
  async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'fail',
          message: 'Authentication required'
        });
      }

      const sessions = await authService.getUserSessions(req.user.id);

      // Remove sensitive data
      const safeSessions = sessions.map(session => ({
        id: session.id,
        createdAt: session.createdAt,
        lastUsedAt: session.lastUsedAt,
        expiresAt: session.expiresAt,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        isCurrent: session.id === req.session?.id
      }));

      res.json({
        status: 'success',
        data: {
          sessions: safeSessions
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Initiate Google OAuth
   */
  async googleAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const redirectUrl = req.query.redirect as string;

      const { authUrl, state } = oauthService.generateAuthUrl('google', redirectUrl);

      res.json({
        status: 'success',
        data: {
          authUrl,
          state
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle Google OAuth callback
   */
  async googleCallback(req: Request, res: Response, next: NextFunction) {
    try {
      const { code, state } = req.query;

      if (!code || !state) {
        return res.status(400).json({
          status: 'fail',
          message: 'Missing code or state parameter'
        });
      }

      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      };

      const result = await oauthService.handleCallback(
        'google',
        code as string,
        state as string,
        deviceInfo
      );

      // Set secure cookies
      this.setAuthCookies(res, result.tokens);

      // Redirect to frontend or return JSON
      if (result.redirectUrl) {
        res.redirect(`${result.redirectUrl}?success=true`);
      } else {
        res.json({
          status: 'success',
          message: 'Google authentication successful',
          data: {
            user: result.user,
            tokens: result.tokens
          }
        });
      }

    } catch (error) {
      next(error);
    }
  }

  /**
   * Initiate GitHub OAuth
   */
  async githubAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const redirectUrl = req.query.redirect as string;

      const { authUrl, state } = oauthService.generateAuthUrl('github', redirectUrl);

      res.json({
        status: 'success',
        data: {
          authUrl,
          state
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle GitHub OAuth callback
   */
  async githubCallback(req: Request, res: Response, next: NextFunction) {
    try {
      const { code, state } = req.query;

      if (!code || !state) {
        return res.status(400).json({
          status: 'fail',
          message: 'Missing code or state parameter'
        });
      }

      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip
      };

      const result = await oauthService.handleCallback(
        'github',
        code as string,
        state as string,
        deviceInfo
      );

      // Set secure cookies
      this.setAuthCookies(res, result.tokens);

      // Redirect to frontend or return JSON
      if (result.redirectUrl) {
        res.redirect(`${result.redirectUrl}?success=true`);
      } else {
        res.json({
          status: 'success',
          message: 'GitHub authentication successful',
          data: {
            user: result.user,
            tokens: result.tokens
          }
        });
      }

    } catch (error) {
      next(error);
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.body;

      await authService.verifyEmail(token);

      res.json({
        status: 'success',
        message: 'Email verified successfully'
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Set authentication cookies
   */
  private setAuthCookies(res: Response, tokens: any) {
    const isProduction = config.env === 'production';

    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000 // 15 minutes
    });

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
  }

  /**
   * Clear authentication cookies
   */
  private clearAuthCookies(res: Response) {
    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'strict'
    });

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'strict'
    });
  }
}

export const authController = new AuthController();