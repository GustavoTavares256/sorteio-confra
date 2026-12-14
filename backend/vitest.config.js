import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      PUBLIC_APP_URL: 'http://localhost:5173',
    },
    globalSetup: './tests/globalSetup.js',
    fileParallelism: false,
  },
});
