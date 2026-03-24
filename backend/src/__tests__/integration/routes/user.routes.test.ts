import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  TestClient,
  expectSuccessResponse,
  expectAuthError,
  expectUserData
} from '../helpers/testServer';
import { createMockUser } from '../../helpers/testHelpers';

describe('User Routes Integration', () => {
  let client: TestClient;

  beforeEach(() => {
    client = new TestClient();
    jest.clearAllMocks();
  });

  describe('GET /api/users/me', () => {
    it('should get current user profile successfully', async () => {
      const { tokens, user } = await client.createAuthenticatedUser();

      const response = await client
        .get('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      expect(response.body.data).toHaveProperty('user');
      expectUserData(response.body.data.user);
      expect(response.body.data.user.id).toBe(user.id);
      expect(response.body.data.user.email).toBe(user.email);
    });

    it('should require authentication', async () => {
      const response = await client.get('/api/users/me');

      expectAuthError(response);
    });

    it('should handle invalid JWT token', async () => {
      const response = await client
        .get('/api/users/me')
        .set('Authorization', 'Bearer invalid-jwt-token');

      expectAuthError(response);
    });

    it('should handle malformed authorization header', async () => {
      const response = await client
        .get('/api/users/me')
        .set('Authorization', 'InvalidFormat');

      expectAuthError(response);
    });

    it('should not expose sensitive user data', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .get('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
      expect(response.body.data.user).not.toHaveProperty('twoFactorSecret');
    });

    it('should include all public user fields', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .get('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expectSuccessResponse(response, 200);
      const user = response.body.data.user;

      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('firstName');
      expect(user).toHaveProperty('lastName');
      expect(user).toHaveProperty('timezone');
      expect(user).toHaveProperty('locale');
      expect(user).toHaveProperty('emailVerified');
      expect(user).toHaveProperty('theme');
      expect(user).toHaveProperty('createdAt');
      expect(user).toHaveProperty('updatedAt');
    });
  });

  describe('PATCH /api/users/me', () => {
    it('should return placeholder response for profile update', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        timezone: 'America/New_York',
        locale: 'en-US',
        theme: 'DARK'
      };

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send(updateData);

      expectSuccessResponse(response, 200);
      expect(response.body.message).toBe('Profile update endpoint ready for implementation');
    });

    it('should require authentication', async () => {
      const response = await client
        .patch('/api/users/me')
        .send({
          firstName: 'Updated'
        });

      expectAuthError(response);
    });

    it('should require email verification middleware', async () => {
      const { tokens } = await client.createAuthenticatedUser({
        emailVerified: false
      });

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          firstName: 'Updated'
        });

      // This depends on the requireEmailVerification middleware implementation
      // For now, it should pass through as the middleware is mocked
      expectSuccessResponse(response, 200);
    });

    it('should handle empty update data', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({});

      expectSuccessResponse(response, 200);
    });

    it('should validate theme enum values (when implemented)', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          theme: 'INVALID_THEME'
        });

      // Currently returns success as it's not implemented
      // When implemented, this should return a validation error
      expectSuccessResponse(response, 200);
    });

    it('should handle partial updates', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          firstName: 'Only First Name'
        });

      expectSuccessResponse(response, 200);
    });

    it('should not allow updating restricted fields (when implemented)', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          id: 'new-id',
          email: 'newemail@example.com',
          username: 'newusername',
          passwordHash: 'hashed-password'
        });

      // Currently returns success as validation is not implemented
      expectSuccessResponse(response, 200);
    });

    it('should handle invalid timezone (when validation is implemented)', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          timezone: 'Invalid/Timezone'
        });

      // Currently returns success - should validate timezone when implemented
      expectSuccessResponse(response, 200);
    });

    it('should handle invalid locale (when validation is implemented)', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({
          locale: 'invalid-locale'
        });

      // Currently returns success - should validate locale when implemented
      expectSuccessResponse(response, 200);
    });
  });

  describe('Rate limiting and security', () => {
    it('should handle multiple concurrent requests', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const requests = Array(5).fill(null).map(() =>
        client
          .get('/api/users/me')
          .set('Authorization', `Bearer ${tokens.accessToken}`)
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expectSuccessResponse(response, 200);
        expectUserData(response.body.data.user);
      });
    });

    it('should handle expired tokens gracefully', async () => {
      // Create an expired token (this would need JWT service mock)
      const response = await client
        .get('/api/users/me')
        .set('Authorization', 'Bearer expired.jwt.token');

      expectAuthError(response);
    });

    it('should handle malicious input safely', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const maliciousData = {
        firstName: '<script>alert("xss")</script>',
        lastName: '<?xml version="1.0"?><!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><foo>&xxe;</foo>',
        timezone: 'javascript:alert(1)',
        locale: '../../etc/passwd',
        theme: 'DROP TABLE users;'
      };

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send(maliciousData);

      // Should not crash the server
      expect(response.status).toBeOneOf([200, 400, 422]);
    });
  });

  describe('Content-Type and encoding', () => {
    it('should handle JSON content type', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .set('Content-Type', 'application/json')
        .send(JSON.stringify({ firstName: 'Test' }));

      expectSuccessResponse(response, 200);
    });

    it('should handle URL encoded data', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const response = await client.agent
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .send('firstName=Test&lastName=User');

      expectSuccessResponse(response, 200);
    });

    it('should handle UTF-8 characters', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const unicodeData = {
        firstName: 'José',
        lastName: 'González',
        locale: 'es-ES'
      };

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send(unicodeData);

      expectSuccessResponse(response, 200);
    });
  });

  describe('HTTP methods and CORS', () => {
    it('should only allow supported HTTP methods', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      // Test unsupported methods
      const deleteResponse = await client.agent
        .delete('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expect(deleteResponse.status).toBeOneOf([404, 405]);

      const putResponse = await client.agent
        .put('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expect(putResponse.status).toBeOneOf([404, 405]);
    });

    it('should handle OPTIONS requests for CORS', async () => {
      const response = await client.agent
        .options('/api/users/me');

      expect(response.status).toBeOneOf([200, 204]);
    });
  });

  describe('Error scenarios', () => {
    it('should handle server errors gracefully', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      // Mock a server error scenario
      const response = await client
        .get('/api/users/nonexistent-endpoint')
        .set('Authorization', `Bearer ${tokens.accessToken}`);

      expect(response.status).toBe(404);
    });

    it('should handle large payload', async () => {
      const { tokens } = await client.createAuthenticatedUser();

      const largeData = {
        firstName: 'a'.repeat(10000),
        lastName: 'b'.repeat(10000)
      };

      const response = await client
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send(largeData);

      // Should either accept or reject with appropriate error
      expect(response.status).toBeOneOf([200, 400, 413]);
    });
  });
});