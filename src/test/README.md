# Timey Testing Suite

This directory contains the comprehensive unit test suite for the Timey application.

## Test Structure

### Test Files
- **`calculations.test.js`** - Tests for XP calculations, goal progress, and coin earning logic
- **`taskManagement.test.js`** - Tests for task creation, movement, archiving, and color management
- **`dragDrop.test.js`** - Tests for drag and drop functionality, including task and column movement
- **`components.test.jsx`** - Tests for React components, including the weekly goal indicator
- **`utils.test.js`** - Tests for utility functions like date calculations and string formatting

### Test Coverage
- ✅ XP and coin earning calculations
- ✅ Weekly goal progress tracking
- ✅ Task creation, editing, and deletion
- ✅ Task archiving logic
- ✅ Drag and drop functionality
- ✅ Component rendering and interactions
- ✅ Date and time calculations
- ✅ Array and string operations

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests Once (CI mode)
```bash
npm run test -- --run
```

### Run Tests with UI
```bash
npm run test:ui
```

### Run Specific Test File
```bash
npx vitest calculations.test.js
```

## Test Configuration

- **Framework**: Vitest
- **UI Library**: React Testing Library
- **Environment**: jsdom
- **Assertions**: Vitest's built-in expect
- **Mocking**: Vitest mocks for localStorage and DOM APIs

## Key Testing Features

### Mocked Dependencies
- `localStorage` - Mocked for state persistence tests
- Browser APIs - Mocked for DOM interactions
- Date/Time - Controlled for consistent testing

### Test Categories
1. **Unit Tests** - Pure function testing
2. **Integration Tests** - Component interaction testing
3. **Logic Tests** - Business logic validation

### Test Quality
- **41 total tests** across 5 test files
- **100% pass rate** in current test suite
- **Comprehensive coverage** of critical application features
- **Isolated testing** with proper mocking

## Adding New Tests

When adding new features, follow these patterns:

1. **Create descriptive test names** that explain what is being tested
2. **Use proper setup/teardown** with `beforeEach` and `afterEach`
3. **Mock external dependencies** like localStorage and APIs
4. **Test both success and failure cases**
5. **Keep tests focused** on single responsibilities

## Continuous Integration

Tests are designed to run in CI environments:
- No external dependencies required
- Fast execution (< 5 seconds)
- Deterministic results
- Proper cleanup between tests
