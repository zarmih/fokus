import { defaultExclude, defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['scripts/manifests/*.gen.ts'],
    exclude: [...defaultExclude, '**/._*']
  }
});
