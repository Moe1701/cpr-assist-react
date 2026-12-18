import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.js'],
    reporters: ['default', 'json'],
    outputFile: { json: 'test-results/vitest.json' }
  }
});
