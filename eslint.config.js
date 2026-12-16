import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import i18next from 'eslint-plugin-i18next';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'blob-report',
  ]),

  // Plain JavaScript files (this config file).
  {
    files: ['**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },

  // All TypeScript: type-aware linting.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // Browser application code.
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: { globals: globals.browser },
  },

  // Accessibility rules for JSX (D-29).
  // eslint-plugin-jsx-a11y 6.10.2 does not officially support ESLint 10; it is
  // installed through an npm "overrides" entry in package.json. This is an
  // unofficial compatibility combination, verified by tests in Phase 01. Remove
  // the override once the plugin declares ESLint 10 support.
  {
    files: ['src/**/*.tsx'],
    extends: [jsxA11y.flatConfigs.recommended],
  },

  // No hardcoded user-facing strings in UI components (D-22, D-30).
  // "jsx-only" flags JSX text, string literals inside JSX expressions, and
  // user-facing attributes such as alt, aria-label, and placeholder, while
  // ignoring non-UI attributes such as className, id, type, and data-testid.
  // Tests are excluded: they assert against catalog values, not UI copy.
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/**/*.test.tsx'],
    extends: [i18next.configs['flat/recommended']],
    rules: {
      'i18next/no-literal-string': ['error', { mode: 'jsx-only' }],
    },
  },

  // Node-side TypeScript: tool configs and browser tests.
  {
    files: ['vite.config.ts', 'playwright.config.ts', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },

  // Must stay last: turns off rules that conflict with Prettier.
  prettier,
]);
