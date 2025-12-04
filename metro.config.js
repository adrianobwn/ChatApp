const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Set the app root for expo-router
process.env.EXPO_ROUTER_APP_ROOT = path.resolve(__dirname, 'app');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.transformer = {
  ...config.transformer,
  unstable_allowRequireContext: true,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

module.exports = config;
