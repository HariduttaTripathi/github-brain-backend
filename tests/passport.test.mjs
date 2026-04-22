import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import passport from 'passport';
import { AuthTestHelper } from './auth-test-helper.mjs';

// Import passport config to initialize strategies
import '../src/config/passport.js';

describe('Passport Configuration Tests', () => {
  let testUser;

  before(async () => {
    await AuthTestHelper.connectTestDB();
    testUser = await AuthTestHelper.createTestUser();
  });

  after(async () => {
    await AuthTestHelper.cleanupUsers();
    await AuthTestHelper.disconnectTestDB();
  });

  test('should have Google strategy configured', () => {
    const googleStrategy = passport._strategies.google;
    assert(googleStrategy, 'Google strategy should be configured');
    assert.strictEqual(googleStrategy.name, 'google');
  });

  test('should have GitHub strategy configured', () => {
    const githubStrategy = passport._strategies.github;
    assert(githubStrategy, 'GitHub strategy should be configured');
    assert.strictEqual(githubStrategy.name, 'github');
  });

  test('should serialize user correctly', async () => {
    return new Promise((resolve, reject) => {
      passport.serializeUser((user, done) => {
        try {
          assert.strictEqual(typeof user.id, 'string', 'Serialized user should have string id');
          done(null, user.id);
          resolve();
        } catch (error) {
          reject(error);
        }
      });

      // Trigger serialization
      passport.serializeUser(testUser, (err, id) => {
        if (err) reject(err);
      });
    });
  });

  test('should deserialize user correctly', async () => {
    return new Promise((resolve, reject) => {
      passport.deserializeUser(async (id, done) => {
        try {
          const user = await import('../src/models/user.model.js').then(m => m.default.findById(id));
          assert(user, 'User should be found');
          assert.strictEqual(user.email, testUser.email);
          done(null, user);
          resolve();
        } catch (error) {
          reject(error);
        }
      });

      // Trigger deserialization
      passport.deserializeUser(testUser._id.toString(), (err, user) => {
        if (err) reject(err);
      });
    });
  });
});