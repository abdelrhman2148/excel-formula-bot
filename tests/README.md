# Testing Guide

This directory contains all tests for the Excel Formula Bot application.

## Test Structure

```
tests/
├── api/              # API route tests
├── e2e/              # End-to-end tests (Playwright)
├── lib/              # Library/utility tests
├── utils/            # Test utilities and helpers
├── setup.ts          # Jest setup file
└── README.md         # This file
```

## Running Tests

### Unit Tests (Jest)

```bash
# Run all tests
npm test

# Run in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

### E2E Tests (Playwright)

```bash
# Run E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed
```

### Run All Tests

```bash
npm run test:all
```

## Test Coverage

Current coverage targets:
- Branches: 60%
- Functions: 60%
- Lines: 60%
- Statements: 60%

View coverage report:
```bash
npm run test:coverage
# Open coverage/lcov-report/index.html
```

## Writing Tests

### Unit Tests

Example unit test structure:

```typescript
import { functionToTest } from '@/lib/module'

describe('Module Name', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should do something', () => {
    const result = functionToTest()
    expect(result).toBe(expected)
  })
})
```

### E2E Tests

Example E2E test structure:

```typescript
import { test, expect } from '@playwright/test'

test('should do something', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Excel Formula Bot/i)
})
```

## Test Utilities

### `tests/utils/test-helpers.ts`

Helper functions for creating mocks:
- `createMockRequest()` - Create NextRequest for API tests
- `createMockUser()` - Create mock user object
- `wait()` - Async wait utility

### `tests/utils/mocks.ts`

Common mocks:
- `mockSupabase` - Supabase client mocks
- `mockOpenAI` - OpenAI client mocks
- `mockRedis` - Redis client mocks

## Mocking

### Mocking Next.js

Next.js router and navigation are automatically mocked in `tests/setup.ts`.

### Mocking External Services

Use Jest mocks at the top of test files:

```typescript
jest.mock('@/lib/supabase/db', () => ({
  getCurrentUser: jest.fn(),
  getUserProfile: jest.fn(),
}))
```

## CI/CD Integration

Tests should run automatically in CI/CD pipeline:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm run test:all
```

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Use `beforeEach`/`afterEach` to reset state
3. **Mocking**: Mock external dependencies (APIs, databases)
4. **Naming**: Use descriptive test names
5. **Coverage**: Aim for > 60% coverage on critical paths

## Troubleshooting

### Tests failing with module resolution errors

Ensure `tsconfig.json` paths match Jest `moduleNameMapper` in `jest.config.js`.

### E2E tests timing out

Increase timeout in `playwright.config.ts` or individual tests.

### Mock not working

Check that mocks are defined before imports in test files.

## Next Steps

- [ ] Add more integration tests
- [ ] Add performance/load tests
- [ ] Add visual regression tests
- [ ] Set up test coverage reporting in CI


