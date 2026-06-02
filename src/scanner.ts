import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import type { ScanResult, ScannedFile } from './types.js';

const DEFAULT_MAX_FILE_BYTES = 200_000;

const IGNORED_DIRECTORIES = new Set([
  '.git',
  '.next',
  '.turbo',
  '.venv',
  'build',
  'coverage',
  'dist',
  'node_modules',
  'out',
  'target',
  'vendor'
]);

const SECRET_FILE_PATTERNS = [
  /^\.env($|\.)/,
  /\.pem$/i,
  /\.key$/i,
  /id_rsa$/i,
  /id_ed25519$/i
];

const TEXT_EXTENSIONS = new Set([
  '',
  '.cjs',
  '.conf',
  '.css',
  '.go',
  '.html',
  '.java',
  '.js',
  '.json',
  '.jsx',
  '.md',
  '.mjs',
  '.properties',
  '.py',
  '.rs',
  '.sh',
  '.sql',
  '.toml',
  '.ts',
  '.tsx',
  '.txt',
  '.xml',
  '.yaml',
  '.yml'
]);

export interface ScanOptions {
  maxFileBytes?: number;
}

export async function scanRepository(root: string, options: ScanOptions = {}): Promise<ScanResult> {
  const maxFileBytes = options.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES;
  const files: ScannedFile[] = [];

  await walk(root, root, maxFileBytes, files);

  files.sort((left, right) => left.relativePath.localeCompare(right.relativePath));

  return {
    root,
    generatedAt: new Date(),
    files
  };
}

async function walk(root: string, currentDir: string, maxFileBytes: number, files: ScannedFile[]): Promise<void> {
  const entries = await readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = join(currentDir, entry.name);
    const relativePath = toPosixPath(relative(root, absolutePath));

    if (entry.isDirectory()) {
      if (!IGNORED_DIRECTORIES.has(entry.name)) {
        await walk(root, absolutePath, maxFileBytes, files);
      }
      continue;
    }

    if (!entry.isFile() || shouldSkipFile(relativePath)) {
      continue;
    }

    const fileStat = await stat(absolutePath);
    if (fileStat.size > maxFileBytes || !isLikelyTextFile(relativePath)) {
      continue;
    }

    files.push({
      relativePath,
      size: fileStat.size,
      content: await readFile(absolutePath, 'utf8')
    });
  }
}

function shouldSkipFile(relativePath: string): boolean {
  const fileName = relativePath.split('/').at(-1) ?? relativePath;
  return SECRET_FILE_PATTERNS.some((pattern) => pattern.test(fileName));
}

function isLikelyTextFile(relativePath: string): boolean {
  const fileName = relativePath.split('/').at(-1) ?? relativePath;
  const dotIndex = fileName.lastIndexOf('.');
  const extension = dotIndex === -1 ? '' : fileName.slice(dotIndex).toLowerCase();
  return TEXT_EXTENSIONS.has(extension);
}

function toPosixPath(path: string): string {
  return path.split(sep).join('/');
}
