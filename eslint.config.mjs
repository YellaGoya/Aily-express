// @ts-check

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default tseslint.config(
  eslint.configs.recommended,
  tseslint.configs.recommended,
  prettierConfig,
  {
    rules: {
      indent: ['error', 2],
      quotes: ['error', 'single'],
      semi: ['error', 'always'],
      'no-trailing-spaces': 'error',
      'no-multiple-empty-lines': ['error', {
        max: 1, maxEOF: 1, maxBOF: 0
      }],
      'no-multi-spaces': 'error',
      'no-unused-vars': 'warn',
      'no-console': 'warn',
      'object-curly-newline': ['error', {
        ObjectExpression: 'always',
        ObjectPattern: {
          multiline: true, minProperties: 1
        },
        ImportDeclaration: 'never',
        ExportDeclaration: {
          multiline: true, minProperties: 1
        }
      }],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'comma-spacing': ['error', {
        before: false,
        after: true
      }],
      'comma-dangle': ['error', 'never'],
      'arrow-parens': ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'prefer-arrow-callback': 'error',
      '@typescript-eslint/no-explicit-any' : 'off'
    }
  }
);