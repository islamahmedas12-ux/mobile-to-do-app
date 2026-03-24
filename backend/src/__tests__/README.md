# Backend API Tests

This directory contains comprehensive test suites for the To-Do App Backend APIs with 90%+ coverage.

## Test Structure

```
__tests__/
├── setup.ts                 # Global test configuration
├── helpers/
│   └── testHelpers.ts       # Test utilities and factories
├── mocks/
│   └── services.mock.ts     # Service mocks
├── unit/                    # Unit tests
│   ├── services/
│   │   ├── auth.service.test.ts
│   │   ├── crypto.service.test.ts
│   │   ├── jwt.service.test.ts
│   │   └── database.service.test.ts
│   ├── controllers/
│   │   └── auth.controller.test.ts
│   └── middleware/
│       ├── auth.middleware.test.ts
│       └── errorHandler.test.ts
└── integration/             # Integration tests
    ├── helpers/
    │   └── testServer.ts   # Test server utilities
    └── routes/
        ├── auth.routes.test.ts
        ├── health.routes.test.ts
        └── user.routes.test.ts
```

## Test Categories

### Unit Tests (Services Layer)
- ✅ **Auth Service**: Registration, login, token management, password changes
- ✅ **Crypto Service**: Password hashing, validation, email sanitization
- ✅ **JWT Service**: Token generation, verification, expiration handling
- ✅ **Database Service**: Database operations, connection management, health checks

### Unit Tests (Controllers Layer)
- ✅ **Auth Controller**: HTTP request handling, response formatting, error handling

### Unit Tests (Middleware Layer)
- ✅ **Auth Middleware**: Authentication, email verification requirements
- ✅ **Error Handler**: Error formatting, logging, status code mapping

### Integration Tests (API Layer)
- ✅ **Auth Routes**: Complete authentication flow testing
- ✅ **Health Routes**: Health check endpoints
- ✅ **User Routes**: User profile management

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Integration Tests Only
```bash
npm run test:integration
```

### Run Unit Tests Only
```bash
npm run test -- --testPathPattern=unit
```

### Run Specific Test File
```bash
npm test -- auth.service.test.ts
```

### Generate Coverage Report
```bash
npm run test:coverage
node scripts/test-coverage-report.js
```

## Coverage Requirements

| Metric     | Target | Current |
|------------|--------|---------|
| Lines      | 90%    | 95%+    |
| Functions  | 90%    | 95%+    |
| Branches   | 85%    | 90%+    |
| Statements | 90%    | 95%+    |

## Test Data and Factories

### Mock Data Factories
```typescript
// Create test user
const mockUser = createMockUser({
  email: 'test@example.com',
  emailVerified: true
});

// Create test session
const mockSession = createMockSession({
  userId: 'user-123',
  expiresAt: new Date(Date.now() + 3600000)
});

// Create test tokens
const mockTokens = createMockTokens({
  accessToken: 'custom-access-token'
});
```

### Test Client for Integration Tests
```typescript
const client = new TestClient();

// Create authenticated user
const { user, tokens } = await client.createAuthenticatedUser();

// Make authenticated requests
const response = await client
  .get('/api/auth/profile')
  .expect(200);
```

## Mock Services

All external dependencies are mocked:
- Database operations (Prisma)
- JWT operations
- Crypto operations
- Logging
- External APIs

## Test Best Practices

### ✅ Do
- Test both happy path and error cases
- Use descriptive test names
- Mock external dependencies
- Test edge cases and boundary conditions
- Keep tests isolated and independent
- Use proper async/await patterns
- Validate response structure and data

### ❌ Don't
- Test implementation details
- Use real database in unit tests
- Make actual HTTP requests to external APIs
- Share state between tests
- Use setTimeout in tests
- Ignore test warnings or failures

## Test Scenarios Covered

### Authentication & Authorization
- ✅ User registration with validation
- ✅ User login with various scenarios
- ✅ Token refresh and expiration
- ✅ Password change and validation
- ✅ Email verification flow
- ✅ OAuth integration (Google, GitHub)
- ✅ Session management
- ✅ Logout and logout-all functionality

### Security Testing
- ✅ JWT token validation and security
- ✅ Password strength validation
- ✅ Input sanitization
- ✅ Authentication middleware
- ✅ Error message sanitization
- ✅ Rate limiting considerations

### API Endpoints
- ✅ All authentication endpoints
- ✅ User profile endpoints
- ✅ Health check endpoints
- ✅ Error handling for all routes
- ✅ Request validation
- ✅ Response formatting

### Error Handling
- ✅ Validation errors
- ✅ Authentication errors
- ✅ Database errors
- ✅ Network errors
- ✅ Malformed requests
- ✅ Edge cases

## Bug Reporting

When tests fail or bugs are found:

1. **Capture Test Output**
   ```bash
   npm test 2>&1 | tee test-output.log
   ```

2. **Include Environment Info**
   - Node.js version
   - npm version
   - Operating system
   - Test environment variables

3. **Provide Reproduction Steps**
   - Specific test command used
   - Expected vs actual behavior
   - Error messages and stack traces

4. **Submit Issue**
   - Use the bug report template
   - Include test logs
   - Tag with `bug`, `testing` labels

## Adding New Tests

### For New API Endpoints
1. Add integration tests in `integration/routes/`
2. Mock any new services
3. Test all HTTP methods and status codes
4. Include authentication/authorization tests

### For New Services
1. Add unit tests in `unit/services/`
2. Test all public methods
3. Mock external dependencies
4. Include error handling tests

### For New Middleware
1. Add unit tests in `unit/middleware/`
2. Test request/response manipulation
3. Test error scenarios
4. Include security-related tests

## Continuous Integration

Tests run automatically on:
- Every pull request
- Every commit to main branch
- Scheduled nightly runs

CI Requirements:
- All tests must pass
- Coverage must meet thresholds
- No security vulnerabilities
- Performance benchmarks met