import { PrismaClient, Prisma } from '@prisma/client';
import { logger } from '../utils/logger';
import { config } from '../config/config';

class DatabaseService {
  private static instance: DatabaseService;
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      log: this.getLogConfig(),
      errorFormat: 'pretty',
    });

    this.setupEventListeners();
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public getClient(): PrismaClient {
    return this.prisma;
  }

  /**
   * Connect to database
   */
  async connect(): Promise<void> {
    try {
      await this.prisma.$connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  /**
   * Disconnect from database
   */
  async disconnect(): Promise<void> {
    try {
      await this.prisma.$disconnect();
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Failed to disconnect from database:', error);
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Execute transaction
   */
  async transaction<T>(
    fn: (prisma: Prisma.TransactionClient) => Promise<T>
  ): Promise<T> {
    return await this.prisma.$transaction(fn);
  }

  /**
   * Execute raw query
   */
  async executeRaw(query: string, ...values: any[]): Promise<any> {
    return await this.prisma.$executeRawUnsafe(query, ...values);
  }

  /**
   * Query raw
   */
  async queryRaw(query: string, ...values: any[]): Promise<any> {
    return await this.prisma.$queryRawUnsafe(query, ...values);
  }

  /**
   * Get database metrics
   */
  async getMetrics(): Promise<any> {
    try {
      const metrics = await this.prisma.$metrics.json();
      return metrics;
    } catch (error) {
      logger.warn('Failed to get database metrics:', error);
      return null;
    }
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<number> {
    try {
      const result = await this.prisma.userSession.deleteMany({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      });

      logger.info(`Cleaned up ${result.count} expired sessions`);
      return result.count;
    } catch (error) {
      logger.error('Failed to cleanup expired sessions:', error);
      throw error;
    }
  }

  /**
   * Get user by email with relations
   */
  async getUserByEmail(email: string, includePassword: boolean = false) {
    const select: any = {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      emailVerified: true,
      emailVerifiedAt: true,
      twoFactorEnabled: true,
      timezone: true,
      locale: true,
      theme: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
    };

    if (includePassword) {
      select.passwordHash = true;
      select.twoFactorSecret = true;
    }

    return await this.prisma.user.findUnique({
      where: { email },
      select
    });
  }

  /**
   * Get user by ID with relations
   */
  async getUserById(id: string, includePassword: boolean = false) {
    const select: any = {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      emailVerified: true,
      emailVerifiedAt: true,
      twoFactorEnabled: true,
      timezone: true,
      locale: true,
      theme: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
    };

    if (includePassword) {
      select.passwordHash = true;
      select.twoFactorSecret = true;
    }

    return await this.prisma.user.findUnique({
      where: { id },
      select
    });
  }

  /**
   * Create user session
   */
  async createUserSession(data: {
    userId: string;
    token: string;
    refreshToken?: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return await this.prisma.userSession.create({
      data
    });
  }

  /**
   * Get user session by token
   */
  async getUserSessionByToken(token: string) {
    return await this.prisma.userSession.findUnique({
      where: { token },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            emailVerified: true,
            twoFactorEnabled: true,
          }
        }
      }
    });
  }

  /**
   * Update user session
   */
  async updateUserSession(
    sessionId: string,
    data: Partial<{
      lastUsedAt: Date;
      ipAddress: string;
      userAgent: string;
    }>
  ) {
    return await this.prisma.userSession.update({
      where: { id: sessionId },
      data
    });
  }

  /**
   * Delete user session
   */
  async deleteUserSession(sessionId: string) {
    return await this.prisma.userSession.delete({
      where: { id: sessionId }
    });
  }

  /**
   * Delete all user sessions except current
   */
  async deleteOtherUserSessions(userId: string, currentSessionId: string) {
    return await this.prisma.userSession.deleteMany({
      where: {
        userId,
        id: {
          not: currentSessionId
        }
      }
    });
  }

  private getLogConfig() {
    const logLevels: Prisma.LogLevel[] = ['error', 'warn'];

    if (config.env === 'development') {
      logLevels.push('info', 'query');
    }

    return logLevels;
  }

  private setupEventListeners() {
    this.prisma.$on('error', (e) => {
      logger.error('Prisma error event:', e);
    });

    this.prisma.$on('warn', (e) => {
      logger.warn('Prisma warn event:', e);
    });

    if (config.env === 'development') {
      this.prisma.$on('info', (e) => {
        logger.info('Prisma info event:', e);
      });

      this.prisma.$on('query', (e) => {
        logger.debug('Prisma query event:', {
          query: e.query,
          params: e.params,
          duration: e.duration,
          target: e.target
        });
      });
    }
  }
}

export const databaseService = DatabaseService.getInstance();
export const prisma = databaseService.getClient();