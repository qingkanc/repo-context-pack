import { describe, expect, it } from 'vitest';
import { renderContext } from '../src/renderer.js';

describe('renderContext', () => {
  it('renders a compact LLM context markdown document', () => {
    const markdown = renderContext({
      root: '/repo',
      generatedAt: new Date('2026-06-02T00:00:00.000Z'),
      files: [
        { relativePath: 'README.md', size: 12 },
        { relativePath: 'src/index.ts', size: 42 }
      ],
      project: {
        name: 'repo',
        packageManager: 'npm',
        languages: ['TypeScript/JavaScript'],
        commands: ['npm test'],
        keyFiles: ['README.md']
      }
    });

    expect(markdown).toContain('# LLM_CONTEXT');
    expect(markdown).toContain('Repository: `repo`');
    expect(markdown).toContain('- `npm test`');
    expect(markdown).toContain('- `README.md`');
    expect(markdown).toContain('src/index.ts');
  });
});
