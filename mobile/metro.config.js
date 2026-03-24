const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add support for TypeScript files
config.resolver.sourceExts.push('cjs');

// Enable symlinks support (for monorepos)
config.resolver.unstable_enableSymlinks = true;

// Add support for .env files
config.resolver.alias = {
  ...config.resolver.alias,
};

module.exports = config;