/**
 * Metro Configuration
 * Configuration for React Native bundler
 */

const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const config = {
  projectRoot: __dirname,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
