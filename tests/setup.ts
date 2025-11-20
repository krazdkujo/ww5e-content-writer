/**
 * Vitest setup file for memfs integration
 * Per research.md: Use memfs for in-memory file system testing
 */

import { beforeEach } from 'vitest';

// memfs will be imported in individual test files as needed
// This setup file ensures globals are available and test isolation

beforeEach(() => {
  // Reset any global state between tests if needed
  // Individual tests will handle memfs vol.reset() as needed
});
