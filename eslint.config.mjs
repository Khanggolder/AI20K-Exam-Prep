import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'src/generated/**', 'src/data/new-exams/new-2026-*.json', '.study-cache/**'] },
  {
    files: ['src/prep/**/*.{ts,tsx}', 'src/App.tsx'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      globals: Object.fromEntries(['window', 'document', 'URL', 'Blob', 'IDBDatabase', 'indexedDB', 'crypto', 'File',
        'FormData', 'TextEncoder', 'setTimeout', 'HTMLCanvasElement', 'HTMLInputElement'].map(name => [name, 'readonly']))
    }
  },
  {
    files: ['scripts/{audit-bank,bank-*,verify-sql-fixture,prepare-crown,test-crown}.mjs'],
    ...eslint.configs.recommended,
    languageOptions: { globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly', URL: 'readonly', fetch: 'readonly', AbortSignal: 'readonly', Response: 'readonly' } },
    rules: { ...eslint.configs.recommended.rules, 'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] }
  }
);
