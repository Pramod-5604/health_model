const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
      ecmaVersion: 2021,
      sourceType: 'commonjs',
    },
    rules: {
      'no-unused-vars': 'warn',
      'object-curly-spacing': 'off',
      'quotes': ['error', 'single'],
      'indent': ['error', 2],
      'max-len': ['warn', { 'code': 120 }],
      'spaced-comment': 'off',
      'key-spacing': 'off',
    },
  },
];
