const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'build/*', 'node_modules/*', 'ios/*', 'android/*'],
  },
];
