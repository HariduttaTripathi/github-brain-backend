import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import User from '../src/models/user.model.js';

/**
 * Test helper functions for authentication testing
 */
export class AuthTestHelper {
  static mongoServer = null;

  static async connectTestDB() {
    // Start in-memory MongoDB server
    this.mongoServer = await MongoMemoryServer.create();
    const mongoUri = this.mongoServer.getUri();

    await mongoose.connect(mongoUri);
  }

  static async disconnectTestDB() {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (this.mongoServer) {
      await this.mongoServer.stop();
    }
  }

  static async cleanupUsers() {
    if (mongoose.connection.readyState !== 0) {
      await User.deleteMany({});
    }
  }

  static async createTestUser(userData = {}) {
    const defaultUser = {
      email: 'test@example.com',
      name: 'Test User',
      provider: 'github',
      githubId: '12345',
      ...userData
    };

    const user = new User(defaultUser);
    await user.save();
    return user;
  }

  static generateTestToken(userId, secret = 'test-secret-key') {
    return jwt.sign({ userId }, secret);
  }

  static getTestToken(user, secret = 'test-secret-key') {
    return this.generateTestToken(user._id || user, secret);
  }

  static createMockRequest(token) {
    return {
      headers: {
        authorization: token ? `Bearer ${token}` : undefined
      }
    };
  }

  static createMockResponse() {
    const res = {
      status: (code) => ({
        json: (data) => {
          res.statusCode = code;
          res.body = data;
          return res;
        }
      })
    };
    return res;
  }
}