import { describe, expect, it } from 'vitest';
import { detectProject } from '../src/detectors.js';

describe('detectProject', () => {
  it('detects Node package manager and useful package scripts', async () => {
    const result = await detectProject({
      root: '/repo',
      files: [
        {
          relativePath: 'package.json',
          content: JSON.stringify({
            scripts: {
              build: 'tsc',
              test: 'vitest run',
              lint: 'eslint .'
            }
          })
        },
        { relativePath: 'pnpm-lock.yaml', content: '' }
      ]
    });

    expect(result.packageManager).toBe('pnpm');
    expect(result.languages).toContain('TypeScript/JavaScript');
    expect(result.commands).toEqual([
      'pnpm run build',
      'pnpm test',
      'pnpm run lint'
    ]);
  });

  it('detects Maven and Python project commands', async () => {
    const result = await detectProject({
      root: '/repo',
      files: [
        { relativePath: 'pom.xml', content: '<project />' },
        { relativePath: 'pyproject.toml', content: '[project]\nname = "demo"' }
      ]
    });

    expect(result.languages).toEqual(['Java', 'Python']);
    expect(result.commands).toContain('mvn test');
    expect(result.commands).toContain('python -m pytest');
  });
});
