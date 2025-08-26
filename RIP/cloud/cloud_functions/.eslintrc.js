module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
  ],
  rules: {
    "no-unused-vars": "warn",
    "object-curly-spacing": "off",
    "quotes": ["error", "double"],
    "indent": ["error", 2],
    "max-len": ["warn", { "code": 120 }],
  },
  parserOptions: {
    ecmaVersion: 2018,
  },
};



