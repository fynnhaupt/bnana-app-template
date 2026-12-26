import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/lua/**/*.test.ts'],
    // Compiles the server script before the tests.
    globalSetup: ['tests/lua/build.ts']
  }
});
