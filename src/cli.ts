#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { detectProject } from './detectors.js';
import { renderContext } from './renderer.js';
import { scanRepository } from './scanner.js';

interface CliOptions {
  root: string;
  output: string;
  stdout: boolean;
}

const VERSION = '0.1.0';

async function main(argv: string[]): Promise<void> {
  const options = parseArgs(argv);

  if ('help' in options) {
    process.stdout.write(helpText());
    return;
  }

  if ('version' in options) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }

  const root = resolve(options.root);
  const scan = await scanRepository(root);
  const project = await detectProject({
    root,
    files: scan.files.map((file) => ({
      relativePath: file.relativePath,
      content: file.content ?? ''
    }))
  });
  const markdown = renderContext({ ...scan, project });

  if (options.stdout) {
    process.stdout.write(markdown);
    return;
  }

  const outputPath = resolve(root, options.output);
  await writeFile(outputPath, markdown, 'utf8');
  process.stdout.write(`Wrote ${outputPath}\n`);
}

function parseArgs(argv: string[]): CliOptions | { help: true } | { version: true } {
  const options: CliOptions = {
    root: process.cwd(),
    output: 'LLM_CONTEXT.md',
    stdout: false
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }
    if (arg === '--version' || arg === '-v') {
      return { version: true };
    }
    if (arg === '--stdout') {
      options.stdout = true;
      continue;
    }
    if (arg === '--root') {
      options.root = readValue(argv, index, arg);
      index += 1;
      continue;
    }
    if (arg === '--output') {
      options.output = readValue(argv, index, arg);
      index += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function readValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${flag}`);
  }
  return value;
}

function helpText(): string {
  return `repo-context-pack

Generate a concise LLM_CONTEXT.md for a local repository.

Usage:
  repo-context-pack [--root <path>] [--output <file>] [--stdout]

Options:
  --root <path>    Repository root to scan. Defaults to current directory.
  --output <file>  Output filename inside the root. Defaults to LLM_CONTEXT.md.
  --stdout         Print markdown instead of writing a file.
  -h, --help       Show this help.
  -v, --version    Show version.
`;
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Error: ${message}\n`);
  process.exitCode = 1;
});
