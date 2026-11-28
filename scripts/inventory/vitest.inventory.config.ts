import { defaultExclude, defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['scripts/inventory/*.inv.ts'],
    exclude: [...defaultExclude, '**/._*'],
    testTimeout: 600000
  }
});
