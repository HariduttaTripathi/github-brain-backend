import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import express from 'express';
import User from '../src/models/user.model.js';
import authRoutes from '../src/routes/auth.routes.js';

describe('Auth Routes Tests', () => {
  let app;
  let testUser;
  let testToken;

  before(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/github-brain-test');

    // Create test Express app
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);

    // Create a test user
    testUser = new User({
      email: 'test@example.com',
      name: 'Test User',
      provider: 'github',
      githubId: '12345'
    });
    await testUser.save();

    // Generate test token
    testToken = jwt.sign(
      { userId: testUser._id },
      process.env.JWT_SECRET || 'test-secret-key'
    );
  });

  after(async () => {
    // Clean up
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  describe('GET /api/auth/me', () => {
    test('should return user data with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      assert.strictEqual(response.body.email, testUser.email);
      assert.strictEqual(response.body.name, testUser.name);
      assert.strictEqual(response.body.provider, testUser.provider);
      assert(response.body._id, 'User ID should be present');
    });

    test('should reject request without authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      assert.strictEqual(response.body.error, 'Access token required');
    });

    test('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      assert.strictEqual(response.body.error, 'Invalid token');
    });

    test('should reject request with token for non-existent user', async () => {
      const fakeUserId = new mongoose.Types.ObjectId();
      const fakeToken = jwt.sign(
        { userId: fakeUserId },
        process.env.JWT_SECRET || 'test-secret-key'
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${fakeToken}`)
        .expect(401);

      assert.strictEqual(response.body.error, 'User not found');
    });
  });

  describe('OAuth routes', () => {
    test('should have Google OAuth route', async () => {
      // This test just verifies the route exists
      // Actual OAuth testing would require mocking passport
      const response = await request(app)
        .get('/api/auth/google')
        .expect(302); // Passport redirects to Google
    });

    test('should have GitHub OAuth route', async () => {
      // This test just verifies the route exists
      const response = await request(app)
        .get('/api/auth/github')
        .expect(302); // Passport redirects to GitHub
    });
  });
});