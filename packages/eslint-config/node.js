import baseConfig from './base.js';

export default [
  ...baseConfig,
  {
    files: ['**/*.{js,ts}'],
    env: {
      node: true,
    },
    rules: {
      'no-console': 'warn',
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
];
