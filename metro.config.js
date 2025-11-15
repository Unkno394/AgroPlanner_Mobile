// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Расширяем поддержку исходных расширений и ассетов
config.resolver.sourceExts.push("jsx", "ts", "tsx", "json", "geojson");
config.resolver.assetExts.push("png", "jpg", "jpeg", "gif", "svg");

// Настройка плагинов для ассетов Expo
config.transformer.assetPlugins = ["expo-asset/tools/hashAssetFiles"];

module.exports = config;
