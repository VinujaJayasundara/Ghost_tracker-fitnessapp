/**
 * Babel Configuration
 * Configuration for code transpilation
 */

module.exports = {
  presets: [
    'babel-preset-expo',
    ['@babel/preset-env', { targets: { node: 'current' } }],
    '@babel/preset-typescript',
    '@babel/preset-react',
  ],
  plugins: [
    'react-native-reanimated/plugin',
    '@babel/plugin-transform-export-namespace-from',
  ],
};
