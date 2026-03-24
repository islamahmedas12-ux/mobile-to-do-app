import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TestClient, expectSuccessResponse, expectErrorResponse } from '../helpers/testServer';
import { mockDatabaseService } from '../../mocks/services.mock';

// Mock the database service
jest.mock('../../../services/database.service', () => ({
  databaseService: mockDatabaseService
}));

describe('Health Routes Integration', () => {
  let client: TestClient;

  beforeEach(() => {
    client = new TestClient();
    jest.clearAllMocks();
    // Default to healthy database
    mockDatabaseService.healthCheck.mockResolvedValue(true);
  });

  describe('GET /api/health', () => {
    it('should return healthy status when all services are up', async () => {
      const response = await client.get('/api/health');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        status: 'healthy',
        services: {
          database: 'healthy'
        },
        environment: 'test'
      });

      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body.data).toHaveProperty('version');
      expect(response.body.data).toHaveProperty('uptime');
      expect(response.body.data).toHaveProperty('memory');
    });

    it('should return unhealthy status when database is down', async () => {
      mockDatabaseService.healthCheck.mockResolvedValue(false);

      const response = await client.get('/api/health');

      expect(response.status).toBe(503);
      expect(response.body).toMatchObject({
        status: 'unhealthy',
        services: {
          database: 'unhealthy'
        },
        environment: 'test'
      });
    });

    it('should handle database connection errors', async () => {
      mockDatabaseService.healthCheck.mockRejectedValue(new Error('Connection failed'));

      const response = await client.get('/api/health');

      expect(response.status).toBe(503);
      expect(response.body).toMatchObject({
        status: 'unhealthy',
        error: 'Connection failed',
        services: {
          database: 'unhealthy'
        },
        environment: 'test'
      });
    });

    it('should include memory usage information', async () => {
      const response = await client.get('/api/health');

      expectSuccessResponse(response, 200);
      expect(response.body.data.memory).toHaveProperty('used');
      expect(response.body.data.memory).toHaveProperty('total');
      expect(typeof response.body.data.memory.used).toBe('number');
      expect(typeof response.body.data.memory.total).toBe('number');
      expect(response.body.data.memory.used).toBeGreaterThan(0);
      expect(response.body.data.memory.total).toBeGreaterThan(0);
    });

    it('should include uptime information', async () => {
      const response = await client.get('/api/health');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('uptime');
      expect(typeof response.body.data.uptime).toBe('number');
      expect(response.body.data.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should include valid timestamp', async () => {
      const beforeRequest = new Date();
      const response = await client.get('/api/health');
      const afterRequest = new Date();

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('timestamp');

      const timestamp = new Date(response.body.data.timestamp);
      expect(timestamp.getTime()).toBeGreaterThanOrEqual(beforeRequest.getTime());
      expect(timestamp.getTime()).toBeLessThanOrEqual(afterRequest.getTime());
    });
  });

  describe('GET /api/health/ready', () => {
    it('should return ready status when database is ready', async () => {
      const response = await client.get('/api/health/ready');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        status: 'ready'
      });
      expect(response.body.data).toHaveProperty('timestamp');
    });

    it('should return not ready when database is not ready', async () => {
      mockDatabaseService.healthCheck.mockResolvedValue(false);

      const response = await client.get('/api/health/ready');

      expect(response.status).toBe(503);
      expect(response.body).toMatchObject({
        status: 'not ready',
        reason: 'Database not ready'
      });
    });

    it('should handle database connection errors in readiness check', async () => {
      mockDatabaseService.healthCheck.mockRejectedValue(new Error('Database timeout'));

      const response = await client.get('/api/health/ready');

      expect(response.status).toBe(503);
      expect(response.body).toMatchObject({
        status: 'not ready',
        error: 'Database timeout'
      });
    });

    it('should include valid timestamp in ready response', async () => {
      const response = await client.get('/api/health/ready');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('timestamp');
      expect(new Date(response.body.data.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('GET /api/health/live', () => {
    it('should always return alive status', async () => {
      const response = await client.get('/api/health/live');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        status: 'alive'
      });
      expect(response.body.data).toHaveProperty('timestamp');
      expect(response.body.data).toHaveProperty('pid');
      expect(response.body.data).toHaveProperty('uptime');
    });

    it('should return alive even when database is down', async () => {
      mockDatabaseService.healthCheck.mockResolvedValue(false);

      const response = await client.get('/api/health/live');

      expectSuccessResponse(response, 200);
      expect(response.body.data.status).toBe('alive');
    });

    it('should include process information', async () => {
      const response = await client.get('/api/health/live');

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('pid');
      expect(response.body.data).toHaveProperty('uptime');
      expect(typeof response.body.data.pid).toBe('number');
      expect(typeof response.body.data.uptime).toBe('number');
      expect(response.body.data.pid).toBeGreaterThan(0);
      expect(response.body.data.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should be consistent across multiple requests', async () => {
      const response1 = await client.get('/api/health/live');
      const response2 = await client.get('/api/health/live');

      expectSuccessResponse(response1, 200);
      expectSuccessResponse(response2, 200);

      // PID should be the same
      expect(response1.body.data.pid).toBe(response2.body.data.pid);

      // Uptime should increase (or be equal if requests are very fast)
      expect(response2.body.data.uptime).toBeGreaterThanOrEqual(response1.body.data.uptime);
    });
  });

  describe('Health endpoint response format consistency', () => {
    it('should return consistent JSON structure', async () => {
      const healthResponse = await client.get('/api/health');
      const readyResponse = await client.get('/api/health/ready');
      const liveResponse = await client.get('/api/health/live');

      // All responses should have timestamps
      expect(healthResponse.body.data || healthResponse.body).toHaveProperty('timestamp');
      expect(readyResponse.body.data || readyResponse.body).toHaveProperty('timestamp');
      expect(liveResponse.body.data).toHaveProperty('timestamp');

      // All timestamps should be valid ISO strings
      const healthTimestamp = new Date(healthResponse.body.data.timestamp);
      const readyTimestamp = new Date((readyResponse.body.data || readyResponse.body).timestamp);
      const liveTimestamp = new Date(liveResponse.body.data.timestamp);

      expect(healthTimestamp).toBeInstanceOf(Date);
      expect(readyTimestamp).toBeInstanceOf(Date);
      expect(liveTimestamp).toBeInstanceOf(Date);
    });

    it('should handle concurrent requests properly', async () => {
      const requests = [
        client.get('/api/health'),
        client.get('/api/health/ready'),
        client.get('/api/health/live'),
        client.get('/api/health'),
        client.get('/api/health/ready')
      ];

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBeOneOf([200, 503]);
        expect(response.body).toHaveProperty('timestamp');
      });
    });
  });

  describe('Error handling', () => {
    it('should handle unexpected errors gracefully', async () => {
      mockDatabaseService.healthCheck.mockImplementation(() => {
        throw new Error('Unexpected error');
      });

      const response = await client.get('/api/health');

      expect(response.status).toBe(503);
      expect(response.body).toHaveProperty('error');
      expect(response.body.status).toBe('unhealthy');
    });

    it('should handle database timeout in health check', async () => {
      mockDatabaseService.healthCheck.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(false), 1000))
      );

      const response = await client.get('/api/health');

      expect(response.status).toBe(503);
      expect(response.body.services.database).toBe('unhealthy');
    });
  });
});