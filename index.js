#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function execCommand(command, description) {
  log(`\n📦 ${description}...`, 'blue');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed!`, 'green');
  } catch (error) {
    log(`❌ Error: ${description} failed`, 'red');
    process.exit(1);
  }
}

function createFile(filePath, content, description) {
  log(`\n📝 Creating ${description}...`, 'blue');
  try {
    fs.writeFileSync(filePath, content.trim());
    log(`✅ ${description} created!`, 'green');
  } catch (error) {
    log(`❌ Error creating ${description}`, 'red');
    process.exit(1);
  }
}

// File contents
const tailwindConfig = `
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}
`;

const babelConfig = `
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }]
    ],
    plugins: [
      "nativewind/babel"
    ]
  };
};
`;

const metroConfig = `
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
`;

const appTsxContent = `
import "../global.css";
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-3xl font-bold text-blue-600">
        🎉 Tailwind CSS in Expo!
      </Text>
      <Text className="mt-4 text-gray-600">
        Start building amazing apps
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
`;

const appJsxContent = `
import "./global.css";
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-3xl font-bold text-blue-600">
        🎉 Tailwind CSS in Expo!
      </Text>
      <Text className="mt-4 text-gray-600">
        Start building amazing apps
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
`;

const globalCss = `
@tailwind base;
@tailwind components;
@tailwind utilities;
`;

const nativewindEnvD = `
/// <reference types="nativewind/types" />
`;

function setupTailwindInExpo() {
  log('\n🚀 Setting up Tailwind CSS (NativeWind v4) in your Expo app...', 'yellow');

  // Check if package.json exists
  if (!fs.existsSync('package.json')) {
    log('❌ Error: package.json not found. Please run this command in an Expo project directory.', 'red');
    process.exit(1);
  }

  // Install dependencies - NativeWind v4
  execCommand(
    'npm install nativewind tailwindcss',
    'Installing NativeWind v4 and Tailwind CSS'
  );

  execCommand(
    'npm install --save-dev tailwindcss',
    'Installing Tailwind CSS as dev dependency'
  );

  // Create tailwind.config.js
  createFile('tailwind.config.js', tailwindConfig, 'tailwind.config.js');

  // Create metro.config.js
  createFile('metro.config.js', metroConfig, 'metro.config.js');

  // Update babel.config.js
  createFile('babel.config.js', babelConfig, 'babel.config.js');

  // Create global.css
  createFile('global.css', globalCss, 'global.css');

  // Check if using TypeScript
  const isTypeScript = fs.existsSync('tsconfig.json');

  if (isTypeScript) {
    // Create nativewind-env.d.ts for TypeScript
    createFile('nativewind-env.d.ts', nativewindEnvD, 'nativewind-env.d.ts');
  }

  // Update App file
  const appFile = isTypeScript ? 'App.tsx' : 'App.js';
  const appContent = isTypeScript ? appTsxContent : appJsxContent;

  if (fs.existsSync(appFile)) {
    log(`\n⚠️  ${appFile} already exists. Creating App.example.${isTypeScript ? 'tsx' : 'js'} instead`, 'yellow');
    createFile(`App.example.${isTypeScript ? 'tsx' : 'js'}`, appContent, `App.example.${isTypeScript ? 'tsx' : 'js'}`);
  } else {
    createFile(appFile, appContent, appFile);
  }

  // Update package.json scripts
  log('\n📝 Updating package.json scripts...', 'blue');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  packageJson.scripts = packageJson.scripts || {};
  packageJson.scripts['start'] = 'expo start -c';
  fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
  log('✅ package.json updated!', 'green');

  log('\n✨ Setup complete! Here\'s what was done:', 'green');
  log('  ✓ Installed nativewind v4 and tailwindcss', 'green');
  log('  ✓ Created tailwind.config.js with NativeWind v4 preset', 'green');
  log('  ✓ Created metro.config.js', 'green');
  log('  ✓ Updated babel.config.js', 'green');
  log('  ✓ Created global.css', 'green');
  if (isTypeScript) {
    log('  ✓ Created nativewind-env.d.ts for TypeScript', 'green');
  }

  log('\n🎯 Next steps:', 'yellow');
  log('  1. Run: npm start', 'blue');
  log('  2. Clear cache if needed: npm start -- --clear', 'blue');
  log('  3. Start using Tailwind classes in your components!', 'blue');
  log('  4. Example: <Text className="text-blue-500 font-bold">Hello</Text>', 'blue');
}

// Run the setup
setupTailwindInExpo();