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
  theme: {
    extend: {},
  },
  plugins: [],
}
`;

const babelConfig = `
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['nativewind/babel'],
  };
};
`;

const appTsxContent = `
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

function setupTailwindInExpo() {
  log('\n🚀 Setting up Tailwind CSS in your Expo app...', 'yellow');

  // Check if package.json exists
  if (!fs.existsSync('package.json')) {
    log('❌ Error: package.json not found. Please run this command in an Expo project directory.', 'red');
    process.exit(1);
  }

  // Install dependencies
  execCommand(
    'npm install nativewind tailwindcss',
    'Installing NativeWind and Tailwind CSS'
  );

  execCommand(
    'npm install --save-dev tailwindcss',
    'Installing Tailwind CSS as dev dependency'
  );

  // Create tailwind.config.js
  createFile('tailwind.config.js', tailwindConfig, 'tailwind.config.js');

  // Update or create babel.config.js
  createFile('babel.config.js', babelConfig, 'babel.config.js');

  // Check if using TypeScript
  const isTypeScript = fs.existsSync('tsconfig.json');

  // Update App file
  const appFile = isTypeScript ? 'App.tsx' : 'App.js';
  const appContent = isTypeScript ? appTsxContent : appJsxContent;

  if (fs.existsSync(appFile)) {
    log(`\n⚠️  ${appFile} already exists. Creating App.example.${isTypeScript ? 'tsx' : 'js'} instead`, 'yellow');
    createFile(`App.example.${isTypeScript ? 'tsx' : 'js'}`, appContent, `App.example.${isTypeScript ? 'tsx' : 'js'}`);
  } else {
    createFile(appFile, appContent, appFile);
  }

  // Create global.css (optional but recommended for web)
  createFile('global.css', globalCss, 'global.css');

  // Update package.json scripts
  log('\n📝 Updating package.json scripts...', 'blue');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  packageJson.scripts = packageJson.scripts || {};
  packageJson.scripts['start'] = 'expo start -c';
  fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
  log('✅ package.json updated!', 'green');

  log('\n✨ Setup complete! Here\'s what was done:', 'green');
  log('  ✓ Installed nativewind and tailwindcss', 'green');
  log('  ✓ Created tailwind.config.js', 'green');
  log('  ✓ Updated babel.config.js', 'green');
  log('  ✓ Created example App file with Tailwind classes', 'green');
  log('  ✓ Created global.css', 'green');

  log('\n🎯 Next steps:', 'yellow');
  log('  1. Run: npm start', 'blue');
  log('  2. Start using Tailwind classes in your components!', 'blue');
  log('  3. Example: <Text className="text-blue-500 font-bold">Hello</Text>', 'blue');
}

// Run the setup
setupTailwindInExpo();