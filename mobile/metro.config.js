// Metro perlu mengawasi folder shared/ di root repo agar mobile bisa
// meng-import logika & data bersama (../../shared/core.js).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '..', 'shared')];

module.exports = config;
