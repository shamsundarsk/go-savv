const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

// Find the project and workspace roots
const projectRoot = __dirname;
// This should point to the root of your workspace (../../)
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// 1. Watch all files in the workspace
config.watchFolders = [workspaceRoot];

// 2. Force Metro to resolve modules from the project first, then the workspace
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// 3. Handle symlinks (crucial for pnpm)
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
