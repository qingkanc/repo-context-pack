import type { RenderInput, ScannedFile } from './types.js';

export function renderContext(input: RenderInput): string {
  const lines = [
    '# LLM_CONTEXT',
    '',
    `Repository: \`${input.project.name}\``,
    `Root: \`${input.root}\``,
    `Generated: \`${input.generatedAt.toISOString()}\``,
    '',
    '## Project Signals',
    '',
    `- Package manager: ${input.project.packageManager ? `\`${input.project.packageManager}\`` : 'not detected'}`,
    `- Languages: ${input.project.languages.length > 0 ? input.project.languages.map((language) => `\`${language}\``).join(', ') : 'not detected'}`,
    '',
    '## Useful Commands',
    '',
    ...renderList(input.project.commands),
    '',
    '## Key Files',
    '',
    ...renderList(input.project.keyFiles),
    '',
    '## Repository Files',
    '',
    ...renderFileTree(input.files),
    '',
    '## Notes For Coding Agents',
    '',
    '- Treat this file as a quick map, not as a replacement for reading source files.',
    '- Secrets, dependencies, build output, and large files are intentionally omitted.',
    '- Re-run the generator after structural changes so this context stays current.',
    ''
  ];

  return lines.join('\n');
}

function renderList(items: string[]): string[] {
  if (items.length === 0) {
    return ['- none detected'];
  }

  return items.map((item) => `- \`${item}\``);
}

function renderFileTree(files: ScannedFile[]): string[] {
  if (files.length === 0) {
    return ['- none detected'];
  }

  return files.map((file) => `- \`${file.relativePath}\` (${formatBytes(file.size)})`);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}
