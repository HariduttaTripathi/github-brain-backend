#!/usr/bin/env node

/**
 * API Integration Test Suite (without OAuth)
 * Tests running server endpoints and functionality
 */

// Load environment BEFORE any imports
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import http from 'http';
import app from './src/app.js';

console.log('\n' + '='.repeat(70));
console.log('🚀 API INTEGRATION TEST SUITE');
console.log('='.repeat(70) + '\n');

let testsPassed = 0;
let testsFailed = 0;

async function test(name, fn) {
  try {
    await fn();
    testsPassed++;
    console.log(`✅ ${name}`);
  } catch (error) {
    testsFailed++;
    console.log(`❌ ${name}: ${error.message}`);
  }
}

async function makeRequest(path, options = {}) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'localhost',
      port: 5001,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: parsed, headers: res.headers });
        } catch {
          resolve({ status: res.statusCode, body: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    
    req.end();
  });
}

async function runTests() {
  // Start server
  console.log('🔧 Starting test server on port 5001...\n');

  const server = http.createServer(app);

  return new Promise((resolve) => {
    server.listen(5001, async () => {
      console.log('✅ Test server started on port 5001\n');

      // ============================================================
      // API ENDPOINT TESTS
      // ============================================================
      console.log('📡 API ENDPOINT TESTS\n');

      // Test root endpoint
      await test('GET / returns valid response', async () => {
        const res = await makeRequest('/');
        if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
        if (!res.body.message) throw new Error('No message in response');
      });

      // Test health endpoint
      await test('GET /health returns healthy status', async () => {
        const res = await makeRequest('/health');
        if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
        if (res.body.status !== 'ok') throw new Error('Status is not ok');
      });

      // Test health endpoint details
      await test('GET /health includes services info', async () => {
        const res = await makeRequest('/health');
        if (!res.body.services) throw new Error('No services info in response');
      });

      // ============================================================
      // AUTH ROUTE TESTS
      // ============================================================
      console.log('\n🔐 AUTH ENDPOINT TESTS\n');

      await test('GET /api/auth/me handles missing token gracefully', async () => {
        const res = await makeRequest('/api/auth/me');
        // Should return 401 or 400, not 500
        if (res.status >= 500) throw new Error(`Server error: ${res.status}`);
      });

      // ============================================================
      // ANALYSIS ROUTE TESTS
      // ============================================================
      console.log('\n🧠 ANALYSIS ENDPOINT TESTS\n');

      await test('GET /api/analyze endpoint exists', async () => {
        const res = await makeRequest('/api/analyze');
        // Should not be 404
        if (res.status === 404) throw new Error('Endpoint not found');
      });

      // ============================================================
      // JOB ROUTE TESTS
      // ============================================================
      console.log('\n⚙️  JOB ENDPOINT TESTS\n');

      await test('GET /api/job/:jobId handles job queries', async () => {
        const res = await makeRequest('/api/job/test-job-id');
        // Should not be 500 error
        if (res.status >= 500) throw new Error(`Server error: ${res.status}`);
      });

      // ============================================================
      // ERROR HANDLING TESTS
      // ============================================================
      console.log('\n⚠️  ERROR HANDLING TESTS\n');

      await test('404 handling for unknown routes', async () => {
        const res = await makeRequest('/api/unknown-route-12345');
        if (res.status !== 404) throw new Error(`Expected 404, got ${res.status}`);
      });

      await test('CORS headers are present', async () => {
        const res = await makeRequest('/', { method: 'OPTIONS' });
        if (!res.headers['access-control-allow-origin']) {
          throw new Error('CORS header not present');
        }
      });

      await test('Server handles invalid JSON gracefully', async () => {
        const opts = {
          hostname: 'localhost',
          port: 5001,
          path: '/api/analyze',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        };

        await new Promise((resolve, reject) => {
          const req = http.request(opts, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
              if (res.statusCode >= 500) {
                reject(new Error(`Server error: ${res.statusCode}`));
              } else {
                resolve();
              }
            });
          });
          req.on('error', reject);
          req.write('{invalid json}');
          req.end();
        });
      });

      // ============================================================
      // SUMMARY
      // ============================================================
      console.log('\n' + '='.repeat(70));
      console.log('📊 API TEST SUMMARY');
      console.log('='.repeat(70) + '\n');

      console.log(`Total Tests: ${testsPassed + testsFailed}`);
      console.log(`✅ Passed: ${testsPassed}`);
      console.log(`❌ Failed: ${testsFailed}`);

      const passRate = ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1);
      console.log(`Pass Rate: ${passRate}%\n`);

      if (testsFailed === 0) {
        console.log('🎉 ALL API TESTS PASSED!\n');
        console.log('✨ Server is running correctly and responding to requests.\n');
      } else {
        console.log(`⚠️  ${testsFailed} test(s) failed\n`);
      }

      // Close server
      console.log('Closing test server...\n');
      server.close(() => {
        console.log('✅ Test server stopped\n');
        console.log('='.repeat(70));
        console.log('✨ Integration testing complete!');
        console.log('='.repeat(70) + '\n');

        resolve();
      });
    });

    // Handle startup errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error('❌ Port 5001 is already in use!');
        console.error('   Please stop the running server and try again.');
      } else {
        console.error('❌ Server startup error:', error.message);
      }
      process.exit(1);
    });
  });
}

runTests().then(() => {
  process.exit(testsFailed > 0 ? 1 : 0);
}).catch((error) => {
  console.error('Test suite error:', error);
  process.exit(1);
});
