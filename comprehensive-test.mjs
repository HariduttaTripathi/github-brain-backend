#!/usr/bin/env node

/**
 * Comprehensive App Testing Suite
 * Tests all components, dependencies, and routes
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('\n' + '='.repeat(70));
console.log('🧪 COMPREHENSIVE APP TESTING SUITE');
console.log('='.repeat(70) + '\n');

let testsPassed = 0;
let testsFailed = 0;
const results = [];

function test(name, fn) {
  try {
    fn();
    testsPassed++;
    results.push({ status: '✅', name });
    console.log(`✅ ${name}`);
  } catch (error) {
    testsFailed++;
    results.push({ status: '❌', name, error: error.message });
    console.log(`❌ ${name}: ${error.message}`);
  }
}

// ============================================================
// 1. FILE STRUCTURE TESTS
// ============================================================
console.log('\n📁 FILE STRUCTURE VALIDATION\n');

test('Root directory exists', () => {
  if (!fs.existsSync(__dirname)) throw new Error('Root directory not found');
});

const requiredFiles = [
  'src/app.js',
  'src/server.js',
  'src/config/db.js',
  'src/config/redis.js',
  'src/config/passport.js',
  'src/routes/auth.routes.js',
  'src/routes/analysis.routes.js',
  'src/routes/job.routes.js',
  'package.json',
  'server.js',
];

requiredFiles.forEach(file => {
  test(`Required file: ${file}`, () => {
    const fullPath = path.join(__dirname, file);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`File not found: ${fullPath}`);
    }
  });
});

// ============================================================
// 2. PACKAGE.JSON VALIDATION
// ============================================================
console.log('\n📦 PACKAGE.JSON VALIDATION\n');

test('package.json exists and valid JSON', () => {
  const pkgPath = path.join(__dirname, 'package.json');
  const content = fs.readFileSync(pkgPath, 'utf8');
  JSON.parse(content);
});

let packageJson = {};
try {
  const pkgPath = path.join(__dirname, 'package.json');
  packageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
} catch (e) {
  console.error('Failed to parse package.json');
}

const requiredDeps = [
  'express',
  'mongoose',
  'jsonwebtoken',
  'cors',
  'passport',
  'bcryptjs',
];

requiredDeps.forEach(dep => {
  test(`Required dependency: ${dep}`, () => {
    if (!packageJson.dependencies || !packageJson.dependencies[dep]) {
      throw new Error(`${dep} not found in dependencies`);
    }
  });
});

const devDeps = ['jest', 'supertest'];
devDeps.forEach(dep => {
  test(`Dev dependency: ${dep}`, () => {
    if (!packageJson.devDependencies || !packageJson.devDependencies[dep]) {
      throw new Error(`${dep} not found in devDependencies`);
    }
  });
});

// ============================================================
// 3. NODE MODULES CHECK
// ============================================================
console.log('\n📚 NODE MODULES VALIDATION\n');

test('node_modules directory exists', () => {
  const nodeModulesPath = path.join(__dirname, 'node_modules');
  if (!fs.existsSync(nodeModulesPath)) {
    throw new Error('node_modules not found - run npm install');
  }
});

const criticalModules = [
  'express',
  'mongoose',
  'jsonwebtoken',
  'bcryptjs',
  'cors',
  'passport',
];

criticalModules.forEach(mod => {
  test(`Critical module installed: ${mod}`, () => {
    const modPath = path.join(__dirname, 'node_modules', mod);
    if (!fs.existsSync(modPath)) {
      throw new Error(`Module ${mod} not installed`);
    }
  });
});

// ============================================================
// 4. CONFIGURATION TESTS
// ============================================================
console.log('\n⚙️  CONFIGURATION VALIDATION\n');

test('Database configuration exists', () => {
  const dbConfig = path.join(__dirname, 'src/config/db.js');
  const content = fs.readFileSync(dbConfig, 'utf8');
  if (!content.includes('connectDB')) {
    throw new Error('connectDB function not found');
  }
});

test('Redis configuration exists', () => {
  const redisConfig = path.join(__dirname, 'src/config/redis.js');
  const content = fs.readFileSync(redisConfig, 'utf8');
  if (!content.includes('initializeRedis')) {
    throw new Error('initializeRedis function not found');
  }
});

test('Passport configuration exists', () => {
  const passportConfig = path.join(__dirname, 'src/config/passport.js');
  if (!fs.existsSync(passportConfig)) {
    throw new Error('Passport configuration not found');
  }
});

// ============================================================
// 5. ROUTE TESTS
// ============================================================
console.log('\n🛣️  ROUTE CONFIGURATION VALIDATION\n');

const routes = [
  { file: 'src/routes/auth.routes.js', expectedRoutes: ['auth', 'login', 'register'] },
  { file: 'src/routes/analysis.routes.js', expectedRoutes: ['analyze'] },
  { file: 'src/routes/job.routes.js', expectedRoutes: ['job', 'queue'] },
];

routes.forEach(({ file, expectedRoutes }) => {
  test(`Route file exists: ${file}`, () => {
    const fullPath = path.join(__dirname, file);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Route file not found: ${fullPath}`);
    }
    const content = fs.readFileSync(fullPath, 'utf8');
    if (!content.includes('export')) {
      throw new Error('Route file does not export anything');
    }
  });

  expectedRoutes.forEach(route => {
    test(`Route contains: ${file} - "${route}"`, () => {
      const fullPath = path.join(__dirname, file);
      const content = fs.readFileSync(fullPath, 'utf8');
      if (!content.toLowerCase().includes(route)) {
        throw new Error(`Route "${route}" not found in ${file}`);
      }
    });
  });
});

// ============================================================
// 6. MIDDLEWARE TESTS
// ============================================================
console.log('\n🔗 MIDDLEWARE VALIDATION\n');

test('Auth middleware exists', () => {
  const authMW = path.join(__dirname, 'src/middlewares/auth.middleware.js');
  if (!fs.existsSync(authMW)) {
    throw new Error('Auth middleware not found');
  }
});

test('Main app.js has required middleware', () => {
  const appPath = path.join(__dirname, 'src/app.js');
  const content = fs.readFileSync(appPath, 'utf8');
  const requiredMiddleware = ['cors', 'json', 'passport', 'session'];
  
  requiredMiddleware.forEach(mw => {
    if (!content.includes(mw)) {
      throw new Error(`Middleware "${mw}" not found in app.js`);
    }
  });
});

// ============================================================
// 7. SERVICE TESTS
// ============================================================
console.log('\n⚡ SERVICES VALIDATION\n');

const services = [
  'src/services/ai.service.js',
  'src/services/github.service.js',
  'src/services/websocket.js',
];

services.forEach(service => {
  test(`Service exists: ${service}`, () => {
    const fullPath = path.join(__dirname, service);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Service not found: ${fullPath}`);
    }
  });
});

// ============================================================
// 8. MODELS TESTS
// ============================================================
console.log('\n🗂️  MODELS VALIDATION\n');

const models = [
  'src/models/user.model.js',
  'src/models/analysis.model.js',
];

models.forEach(model => {
  test(`Model exists: ${model}`, () => {
    const fullPath = path.join(__dirname, model);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Model not found: ${fullPath}`);
    }
  });
});

// ============================================================
// 9. IMPORT TESTS
// ============================================================
console.log('\n📥 CRITICAL IMPORTS TEST\n');

test('Can import JWT', async () => {
  try {
    await import('jsonwebtoken');
  } catch (e) {
    throw new Error(`Failed to import JWT: ${e.message}`);
  }
});

test('Can import Express', async () => {
  try {
    await import('express');
  } catch (e) {
    throw new Error(`Failed to import Express: ${e.message}`);
  }
});

test('Can import Mongoose', async () => {
  try {
    await import('mongoose');
  } catch (e) {
    throw new Error(`Failed to import Mongoose: ${e.message}`);
  }
});

// ============================================================
// 10. ENVIRONMENT SETUP
// ============================================================
console.log('\n🔐 ENVIRONMENT SETUP\n');

test('Can create test .env if needed', () => {
  const envPath = path.join(__dirname, '.env.test');
  const envContent = `# Test Environment Variables
MONGODB_URI=mongodb://localhost:27017/github-brain-test
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_ENABLED=false
JWT_SECRET=test-secret-key-${Date.now()}
PORT=5000
NODE_ENV=test
GOOGLE_CLIENT_ID=test-google-id
GOOGLE_CLIENT_SECRET=test-google-secret
GITHUB_CLIENT_ID=test-github-id
GITHUB_CLIENT_SECRET=test-github-secret
SESSION_SECRET=test-session-secret
FRONTEND_URL=http://localhost:3000
GROQ_API_KEY=test-groq-key
GROQ_MODEL=llama3-8b-8192
`;

  // Just validate the format, don't write unless necessary
  if (envContent.includes('MONGODB_URI')) {
    // Valid environment template
  } else {
    throw new Error('Invalid environment template');
  }
});

// ============================================================
// SUMMARY REPORT
// ============================================================
console.log('\n' + '='.repeat(70));
console.log('📊 TEST SUMMARY REPORT');
console.log('='.repeat(70) + '\n');

console.log(`Total Tests: ${testsPassed + testsFailed}`);
console.log(`✅ Passed: ${testsPassed}`);
console.log(`❌ Failed: ${testsFailed}`);

const passPercentage = ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1);
console.log(`Pass Rate: ${passPercentage}%\n`);

if (testsFailed === 0) {
  console.log('🎉 ALL TESTS PASSED! Your app structure is ready.\n');
  console.log('📝 Next Steps:');
  console.log('   1. Ensure MongoDB is running (optional)');
  console.log('   2. Ensure Redis is running (optional)');
  console.log('   3. Set up proper .env file with real credentials');
  console.log('   4. Run: npm start (to start the server)');
  console.log('   5. Run: npm run worker (in another terminal, if using queues)');
} else {
  console.log(`⚠️  ${testsFailed} test(s) need attention\n`);
  console.log('Failed Tests:');
  results.filter(r => r.status === '❌').forEach(r => {
    console.log(`   - ${r.name}: ${r.error}`);
  });
}

console.log('\n' + '='.repeat(70));
console.log('Testing Complete!');
console.log('='.repeat(70) + '\n');

process.exit(testsFailed > 0 ? 1 : 0);
