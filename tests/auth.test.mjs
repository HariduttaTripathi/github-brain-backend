import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import { AuthTestHelper } from './auth-test-helper.mjs';
import { authenticateToken } from '../src/middlewares/auth.middleware.js';

describe('Authentication Tests', () => {
  let testUser;

  before(async () => {
    await AuthTestHelper.connectTestDB();
    testUser = await AuthTestHelper.createTestUser();
  });

  after(async () => {
    await AuthTestHelper.cleanupUsers();
    await AuthTestHelper.disconnectTestDB();
  });

  describe('authenticateToken middleware', () => {
    test('should authenticate valid JWT token', async () => {
      const token = AuthTestHelper.getTestToken(testUser, 'your-secret-key');
      const req = AuthTestHelper.createMockRequest(token);
      const res = AuthTestHelper.createMockResponse();

      let nextCalled = false;
      const next = () => { nextCalled = true; };

      await authenticateToken(req, res, next);

      assert(nextCalled, 'Next should be called for valid token');
      assert(req.user, 'User should be attached to request');
      assert.strictEqual(req.user._id.toString(), testUser._id.toString());
    });

    test('should reject missing authorization header', async () => {
      const req = AuthTestHelper.createMockRequest();
      const res = AuthTestHelper.createMockResponse();

      let nextCalled = false;
      const next = () => { nextCalled = true; };

      const result = await authenticateToken(req, res, next);

      assert(!nextCalled, 'Next should not be called');
      assert.strictEqual(result.statusCode, 401);
      assert.strictEqual(result.body.error, 'Access token required');
    });

    test('should reject invalid JWT token', async () => {
      const req = AuthTestHelper.createMockRequest('Bearer invalid-token');
      const res = AuthTestHelper.createMockResponse();

      let nextCalled = false;
      const next = () => { nextCalled = true; };

      const result = await authenticateToken(req, res, next);

      assert(!nextCalled, 'Next should not be called');
      assert.strictEqual(result.statusCode, 403);
      assert.strictEqual(result.body.error, 'Invalid token');
    });

    test('should reject token for non-existent user', async () => {
      const fakeUserId = '507f1f77bcf86cd799439011'; // Valid ObjectId format but doesn't exist
      const token = AuthTestHelper.generateTestToken(fakeUserId, 'your-secret-key');
      const req = AuthTestHelper.createMockRequest(token);
      const res = AuthTestHelper.createMockResponse();

      let nextCalled = false;
      const next = () => { nextCalled = true; };

      const result = await authenticateToken(req, res, next);

      assert(!nextCalled, 'Next should not be called');
      assert.strictEqual(result.statusCode, 401);
      assert.strictEqual(result.body.error, 'User not found');
    });
  });
});