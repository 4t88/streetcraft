import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    // Vitest replaces CSS with an empty string by default. The contrast test
    // reads the real design tokens through `tokens.css?raw`.
    css: { include: [/tokens\.css/] },
  },
});
