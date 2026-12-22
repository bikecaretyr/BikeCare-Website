const js = require('@eslint/js');
const globals = require('globals');
const tseslint = require('typescript-eslint');
const reactHooks = require('eslint-plugin-react-hooks');

const noSilentErrors = [
  { selector: 'CatchClause[body.body.length=0]', message: 'Handle the error: show it, log it or rethrow it.' },
  {
    selector:
      'CallExpression[callee.property.name="catch"] > ArrowFunctionExpression[body.type="BlockStatement"][body.body.length=0]',
    message: 'Handle the error: show it, log it or rethrow it.',
  },
];

const shared = {
  'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
  'no-restricted-syntax': ['error', ...noSilentErrors],
  eqeqeq: ['error', 'always', { null: 'ignore' }],
};
const unused = [
  'error',
  { argsIgnorePattern: '^_|^next$', varsIgnorePattern: '^_', caughtErrors: 'none', ignoreRestSiblings: true },
];

module.exports = tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', 'logs/**'] },
  js.configs.recommended,

  // ── Server, tests and scripts (CommonJS) ─────────────────
  {
    files: ['*.js', 'server/**/*.js', 'tests/**/*.js', 'scripts/**/*.js', 'mongo-init/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: { ...shared, 'no-unused-vars': unused },
  },
  {
    files: ['server/modules/**/*.service.js'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...noSilentErrors,
        { selector: 'Identifier[name=/^(req|res)$/]', message: 'Services take (ctx, input), not req or res.' },
      ],
    },
  },
  {
    files: ['mongo-init/**/*.js'],
    languageOptions: { globals: { db: 'writable' } },
  },

  // ── Client (TypeScript) ──────────────────────────────────
  {
    files: ['client/src/**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...shared,
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': unused,
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ group: ['@/features/*/*'], message: "Import from the feature's index: '@/features/<name>'." }],
        },
      ],
    },
  },
  {
    files: ['client/src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ group: ['@/features/*', '@/app/*'], message: 'shared must not depend on features or app.' }],
        },
      ],
    },
  },
  {
    files: ['client/e2e/**/*.ts'],
    extends: [...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: shared,
  },
  {
    files: ['client/public/**/*.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
  {
    files: ['client/*.js', 'client/*.ts'],
    languageOptions: { globals: globals.node },
  }
);
