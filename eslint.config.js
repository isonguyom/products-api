const globals = require("globals");

module.exports = [
  {
    ignores: [
      "node_modules/**",
      "mongodb/**",
    ],
  },

  {
    files: ["**/*.js"],

    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },

    rules: {
      "no-unused-vars": "warn",
      "no-undef": "error",
      "no-console": "warn",
    },
  },
];