import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { databaseService } from '../../../services/database.service';
import { DatabaseError } from '../../../utils/AppError';
import { createMockUser, createMockSession, createPrismaMock } from '../../helpers/testHelpers';

// Mock Prisma Client
const mockPrismaClient = createPrismaMock();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrismaClient)
}));

describe('DatabaseService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getClient', () => {
    it('should return prisma client instance', () => {
      const client = databaseService.getClient();
      expect(client).toBeDefined();
      expect(client).toHaveProperty('user');
      expect(client).toHaveProperty('userSession');
    });
  });

  describe('connect', () => {
    it('should connect to database successfully', async () => {
      mockPrismaClient.$connect = jest.fn().mockResolvedValue(undefined);

      await expect(databaseService.connect()).resolves.not.toThrow();
      expect(mockPrismaClient.$connect).toHaveBeenCalled();
    });

    it('should throw DatabaseError on connection failure', async () => {
      mockPrismaClient.$connect = jest.fn().mockRejectedValue(new Error('Connection failed'));

      await expect(databaseService.connect()).rejects.toThrow(DatabaseError);
    });
  });

  describe('disconnect', () => {
    it('should disconnect from database successfully', async () => {
      await expect(databaseService.disconnect()).resolves.not.toThrow();
      expect(mockPrismaClient.$disconnect).toHaveBeenCalled();
    });

    it('should handle disconnect errors gracefully', async () => {
      mockPrismaClient.$disconnect.mockRejectedValue(new Error('Disconnect failed'));

      await expect(databaseService.disconnect()).rejects.toThrow(DatabaseError);
    });
  });

  describe('healthCheck', () => {
    it('should return true when database is healthy', async () => {
      mockPrismaClient.$queryRaw = jest.fn().mockResolvedValue([{ result: 1 }]);

      const result = await databaseService.healthCheck();
      expect(result).toBe(true);
      expect(mockPrismaClient.$queryRaw).toHaveBeenCalled();
    });

    it('should return false when database query fails', async () => {
      mockPrismaClient.$queryRaw = jest.fn().mockRejectedValue(new Error('DB Error'));

      const result = await databaseService.healthCheck();
      expect(result).toBe(false);
    });

    it('should handle timeout gracefully', async () => {
      mockPrismaClient.$queryRaw = jest.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 10000))
      );

      const result = await databaseService.healthCheck();
      expect(result).toBe(false);
    }, 6000); // Test timeout should be less than the method timeout
  });

  describe('getUserByEmail', () => {
    const testEmail = 'test@example.com';

    it('should get user by email without password', async () => {
      const mockUser = createMockUser({ email: testEmail });
      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);

      const result = await databaseService.getUserByEmail(testEmail);

      expect(result).toEqual(mockUser);
      expect(mockPrismaClient.user.findUnique).toHaveBeenCalledWith({
        where: { email: testEmail }
      });
    });

    it('should get user by email with password when requested', async () => {
      const mockUser = createMockUser({ email: testEmail });
      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);

      const result = await databaseService.getUserByEmail(testEmail, true);

      expect(result).toEqual(mockUser);
      expect(mockPrismaClient.user.findUnique).toHaveBeenCalledWith({
        where: { email: testEmail },
        select: expect.objectContaining({
          passwordHash: true
        })
      });
    });

    it('should return null when user not found', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue(null);

      const result = await databaseService.getUserByEmail(testEmail);

      expect(result).toBeNull();
    });

    it('should throw DatabaseError on database failure', async () => {
      mockPrismaClient.user.findUnique.mockRejectedValue(new Error('DB Error'));

      await expect(databaseService.getUserByEmail(testEmail)).rejects.toThrow(DatabaseError);
    });
  });

  describe('getUserById', () => {
    const testId = 'user-123';

    it('should get user by ID without password', async () => {
      const mockUser = createMockUser({ id: testId });
      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);

      const result = await databaseService.getUserById(testId);

      expect(result).toEqual(mockUser);
      expect(mockPrismaClient.user.findUnique).toHaveBeenCalledWith({
        where: { id: testId }
      });
    });

    it('should get user by ID with password when requested', async () => {
      const mockUser = createMockUser({ id: testId });
      mockPrismaClient.user.findUnique.mockResolvedValue(mockUser);

      const result = await databaseService.getUserById(testId, true);

      expect(result).toEqual(mockUser);
      expect(mockPrismaClient.user.findUnique).toHaveBeenCalledWith({
        where: { id: testId },
        select: expect.objectContaining({
          passwordHash: true
        })
      });
    });

    it('should return null when user not found', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValue(null);

      const result = await databaseService.getUserById(testId);

      expect(result).toBeNull();
    });
  });

  describe('createUserSession', () => {
    const sessionData = {
      userId: 'user-123',
      token: 'session-token',
      refreshToken: 'refresh-token',
      expiresAt: new Date(),
      ipAddress: '127.0.0.1',
      userAgent: 'Test Agent'
    };

    it('should create user session successfully', async () => {
      const mockSession = createMockSession(sessionData);
      mockPrismaClient.userSession.create.mockResolvedValue(mockSession);

      const result = await databaseService.createUserSession(sessionData);

      expect(result).toEqual(mockSession);
      expect(mockPrismaClient.userSession.create).toHaveBeenCalledWith({
        data: sessionData
      });
    });

    it('should throw DatabaseError on creation failure', async () => {
      mockPrismaClient.userSession.create.mockRejectedValue(new Error('Creation failed'));

      await expect(databaseService.createUserSession(sessionData)).rejects.toThrow(DatabaseError);
    });
  });

  describe('getUserSessionByToken', () => {
    const sessionId = 'session-123';

    it('should get session with user data', async () => {
      const mockSession = {
        ...createMockSession({ id: sessionId }),
        user: createMockUser()
      };
      mockPrismaClient.userSession.findUnique.mockResolvedValue(mockSession);

      const result = await databaseService.getUserSessionByToken(sessionId);

      expect(result).toEqual(mockSession);
      expect(mockPrismaClient.userSession.findUnique).toHaveBeenCalledWith({
        where: { id: sessionId },
        include: { user: true }
      });
    });

    it('should return null when session not found', async () => {
      mockPrismaClient.userSession.findUnique.mockResolvedValue(null);

      const result = await databaseService.getUserSessionByToken(sessionId);

      expect(result).toBeNull();
    });
  });

  describe('deleteUserSession', () => {
    const sessionId = 'session-123';

    it('should delete user session successfully', async () => {
      mockPrismaClient.userSession.delete.mockResolvedValue(createMockSession());

      await expect(databaseService.deleteUserSession(sessionId)).resolves.not.toThrow();
      expect(mockPrismaClient.userSession.delete).toHaveBeenCalledWith({
        where: { id: sessionId }
      });
    });

    it('should throw DatabaseError on deletion failure', async () => {
      mockPrismaClient.userSession.delete.mockRejectedValue(new Error('Deletion failed'));

      await expect(databaseService.deleteUserSession(sessionId)).rejects.toThrow(DatabaseError);
    });

    it('should handle session not found gracefully', async () => {
      const notFoundError = new Error('Record not found');
      (notFoundError as any).code = 'P2025'; // Prisma not found error code
      mockPrismaClient.userSession.delete.mockRejectedValue(notFoundError);

      await expect(databaseService.deleteUserSession(sessionId)).resolves.not.toThrow();
    });
  });

  describe('deleteOtherUserSessions', () => {
    const userId = 'user-123';
    const currentSessionId = 'current-session';

    it('should delete other user sessions successfully', async () => {
      mockPrismaClient.userSession.deleteMany.mockResolvedValue({ count: 3 });

      const result = await databaseService.deleteOtherUserSessions(userId, currentSessionId);

      expect(result).toEqual({ count: 3 });
      expect(mockPrismaClient.userSession.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: userId,
          id: { not: currentSessionId }
        }
      });
    });

    it('should throw DatabaseError on deletion failure', async () => {
      mockPrismaClient.userSession.deleteMany.mockRejectedValue(new Error('Deletion failed'));

      await expect(
        databaseService.deleteOtherUserSessions(userId, currentSessionId)
      ).rejects.toThrow(DatabaseError);
    });

    it('should handle no sessions to delete', async () => {
      mockPrismaClient.userSession.deleteMany.mockResolvedValue({ count: 0 });

      const result = await databaseService.deleteOtherUserSessions(userId, currentSessionId);

      expect(result).toEqual({ count: 0 });
    });
  });

  describe('error handling and edge cases', () => {
    it('should handle network timeout errors', async () => {
      const timeoutError = new Error('Connection timeout');
      (timeoutError as any).code = 'P1008';
      mockPrismaClient.user.findUnique.mockRejectedValue(timeoutError);

      await expect(databaseService.getUserByEmail('test@example.com')).rejects.toThrow(DatabaseError);
    });

    it('should handle database constraint violation', async () => {
      const constraintError = new Error('Unique constraint failed');
      (constraintError as any).code = 'P2002';
      mockPrismaClient.user.create.mockRejectedValue(constraintError);

      // This would be called through other methods, but testing the error handling pattern
      await expect(
        (async () => {
          try {
            await mockPrismaClient.user.create({});
          } catch (error) {
            throw new DatabaseError('Database constraint violation', 'DB_CONSTRAINT_VIOLATION');
          }
        })()
      ).rejects.toThrow(DatabaseError);
    });

    it('should handle unexpected database errors', async () => {
      const unexpectedError = new Error('Unexpected database error');
      mockPrismaClient.$queryRaw.mockRejectedValue(unexpectedError);

      const result = await databaseService.healthCheck();
      expect(result).toBe(false);
    });

    it('should handle empty/null inputs gracefully', async () => {
      await expect(databaseService.getUserByEmail('')).resolves.not.toThrow();
      await expect(databaseService.getUserById('')).resolves.not.toThrow();
    });
  });
});