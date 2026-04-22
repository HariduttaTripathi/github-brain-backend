# Authentication Testing Guide

This guide explains how to test the authentication system in the GitHub Brain backend.

## Overview

The authentication system includes:

- JWT token-based authentication
- OAuth integration (Google & GitHub)
- User management with MongoDB
- Authentication middleware

## Testing Approaches

### 1. Unit Testing (No Database Required)

Run basic authentication logic tests:

```bash
cd github-brain-backend
node tests/auth-simple-test.mjs
```

This tests:

- JWT token generation/verification
- Authorization header parsing
- User lookup simulation

### 2. Integration Testing (Database Required)

For full integration tests with database:

#### Prerequisites

1. **Start MongoDB:**

   ```bash
   mongod
   ```

2. **Set Environment Variables:**

   ```bash
   # Windows PowerShell
   $env:MONGODB_URI="mongodb://localhost:27017/github-brain-test"
   $env:JWT_SECRET="your-test-secret-key"
   $env:GOOGLE_CLIENT_ID="test-client-id"
   $env:GOOGLE_CLIENT_SECRET="test-client-secret"
   $env:GITHUB_CLIENT_ID="test-client-id"
   $env:GITHUB_CLIENT_SECRET="test-client-secret"
   ```

3. **Run Tests:**
   ```bash
   npm test
   ```

### 3. Manual API Testing

Test authentication endpoints manually:

#### Start the Server

```bash
npm run dev
```

#### Test Endpoints

**1. Get Current User (requires authentication):**

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     http://localhost:5000/api/auth/me
```

**2. OAuth Initiation:**

```bash
# Google OAuth
curl http://localhost:5000/api/auth/google

# GitHub OAuth
curl http://localhost:5000/api/auth/github
```

## Test Coverage

### Authentication Middleware (`authenticateToken`)

- ✅ Valid JWT token acceptance
- ✅ Missing authorization header rejection
- ✅ Invalid JWT token rejection
- ✅ Non-existent user rejection

### Auth Routes

- ✅ `/api/auth/me` - Get current user
- ✅ `/api/auth/google` - Google OAuth initiation
- ✅ `/api/auth/github` - GitHub OAuth initiation
- ✅ OAuth callback handling

### Passport Configuration

- ✅ Google OAuth strategy setup
- ✅ GitHub OAuth strategy setup
- ✅ User serialization/deserialization

## Environment Variables

Required for testing:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/github-brain-test

# JWT
JWT_SECRET=your-test-secret-key

# OAuth (use test values for unit tests)
GOOGLE_CLIENT_ID=test-client-id
GOOGLE_CLIENT_SECRET=test-client-secret
GITHUB_CLIENT_ID=test-client-id
GITHUB_CLIENT_SECRET=test-client-secret

# Frontend
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

## Testing OAuth Providers

For testing actual OAuth flows:

1. **Create OAuth Apps:**
   - Google: https://console.cloud.google.com/
   - GitHub: https://github.com/settings/developers

2. **Set Real Environment Variables:**

   ```bash
   GOOGLE_CLIENT_ID=your-real-google-client-id
   GOOGLE_CLIENT_SECRET=your-real-google-client-secret
   GITHUB_CLIENT_ID=your-real-github-client-id
   GITHUB_CLIENT_SECRET=your-real-github-client-secret
   ```

3. **Test OAuth Flow:**
   - Visit: `http://localhost:5000/api/auth/google`
   - Complete OAuth flow
   - Check if redirected with token

## Common Issues

### MongoDB Connection Failed

```
Error: connect ECONNREFUSED ::1:27017
```

**Solution:** Start MongoDB server

```bash
mongod
```

### OAuth Client ID Missing

```
TypeError: OAuth2Strategy requires a clientID option
```

**Solution:** Set environment variables

```bash
export GOOGLE_CLIENT_ID=your-client-id
export GOOGLE_CLIENT_SECRET=your-client-secret
```

### JWT Secret Not Set

**Solution:** Set JWT_SECRET environment variable

```bash
export JWT_SECRET=your-secret-key
```

## Test Files

- `tests/auth-simple-test.mjs` - Basic unit tests (no DB required)
- `tests/auth-manual-test.mjs` - Manual middleware testing
- `tests/auth.test.mjs` - Full integration tests
- `tests/auth.routes.test.mjs` - Route testing with Supertest
- `tests/passport.test.mjs` - Passport configuration tests
- `tests/auth-test-helper.mjs` - Test utilities

## Running Specific Tests

```bash
# Run only simple tests
node tests/auth-simple-test.mjs

# Run only middleware tests
node --test tests/auth-middleware-unit.test.mjs

# Run all tests
npm test
```

## CI/CD Testing

For automated testing in CI/CD:

1. Use mongodb-memory-server for database tests
2. Mock OAuth providers
3. Set test environment variables
4. Run: `npm test`

## Security Testing

Additional security tests to consider:

- Token expiration handling
- Token tampering detection
- Rate limiting
- SQL injection prevention
- XSS protection
- CORS configuration

## Performance Testing

- JWT verification performance
- Database query optimization
- OAuth callback handling
- Concurrent user authentication
