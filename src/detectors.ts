import { basename } from 'node:path';
import type { DetectInput, ProjectInfo } from './types.js';

const SCRIPT_COMMANDS = ['build', 'test', 'lint', 'typecheck', 'dev', 'start'];

export async function detectProject(input: DetectInput): Promise<ProjectInfo> {
  const fileMap = new Map(input.files.map((file) => [file.relativePath, file.content]));
  const packageJson = parsePackageJson(fileMap.get('package.json'));
  const packageManager = detectPackageManager(fileMap);
  const languages = detectLanguages(fileMap);
  const commands = detectCommands(fileMap, packageJson, packageManager);
  const keyFiles = detectKeyFiles(fileMap);

  return {
    name: packageJson?.name ?? basename(input.root),
    packageManager,
    languages,
    commands,
    keyFiles
  };
}

function parsePackageJson(content: string | undefined): { name?: string; scripts?: Record<string, string> } | undefined {
  if (!content) {
    return undefined;
  }

  try {
    return JSON.parse(content) as { name?: string; scripts?: Record<string, string> };
  } catch {
    return undefined;
  }
}

function detectPackageManager(fileMap: Map<string, string>): string | undefined {
  if (fileMap.has('pnpm-lock.yaml')) {
    return 'pnpm';
  }
  if (fileMap.has('yarn.lock')) {
    return 'yarn';
  }
  if (fileMap.has('package-lock.json')) {
    return 'npm';
  }
  if (fileMap.has('package.json')) {
    return 'npm';
  }
  return undefined;
}

function detectLanguages(fileMap: Map<string, string>): string[] {
  const languages = new Set<string>();
  const paths = [...fileMap.keys()];

  if (paths.some((path) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(path)) || fileMap.has('package.json')) {
    languages.add('TypeScript/JavaScript');
  }
  if (paths.some((path) => path.endsWith('.java')) || fileMap.has('pom.xml')) {
    languages.add('Java');
  }
  if (paths.some((path) => path.endsWith('.py')) || fileMap.has('pyproject.toml')) {
    languages.add('Python');
  }
  if (paths.some((path) => path.endsWith('.go')) || fileMap.has('go.mod')) {
    languages.add('Go');
  }
  if (paths.some((path) => path.endsWith('.rs')) || fileMap.has('Cargo.toml')) {
    languages.add('Rust');
  }

  return [...languages];
}

function detectCommands(
  fileMap: Map<string, string>,
  packageJson: { scripts?: Record<string, string> } | undefined,
  packageManager: string | undefined
): string[] {
  const commands = new Set<string>();

  if (packageJson?.scripts) {
    for (const script of SCRIPT_COMMANDS) {
      if (packageJson.scripts[script]) {
        commands.add(formatPackageScriptCommand(packageManager ?? 'npm', script));
      }
    }
  }

  if (fileMap.has('Makefile')) {
    commands.add('make test');
  }
  if (fileMap.has('pom.xml')) {
    commands.add('mvn test');
  }
  if (fileMap.has('pyproject.toml')) {
    commands.add('python -m pytest');
  }
  if (fileMap.has('go.mod')) {
    commands.add('go test ./...');
  }
  if (fileMap.has('Cargo.toml')) {
    commands.add('cargo test');
  }

  return [...commands];
}

function formatPackageScriptCommand(packageManager: string, script: string): string {
  if (script === 'test' && packageManager !== 'yarn') {
    return `${packageManager} test`;
  }
  if (script === 'start' && packageManager !== 'yarn') {
    return `${packageManager} start`;
  }
  if (packageManager === 'yarn') {
    return `yarn ${script}`;
  }
  return `${packageManager} run ${script}`;
}

function detectKeyFiles(fileMap: Map<string, string>): string[] {
  const preferred = [
    'README.md',
    'AGENTS.md',
    'CONTRIBUTING.md',
    'package.json',
    'pom.xml',
    'pyproject.toml',
    'go.mod',
    'Cargo.toml',
    'Makefile'
  ];

  return preferred.filter((path) => fileMap.has(path));
}
