import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtemp } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { scanRepository } from '../src/scanner.js';

describe('scanRepository', () => {
  it('collects useful text files and skips secrets, dependencies, build output, and large files', async () => {
    const root = await mkdtemp(join(tmpdir(), 'repo-context-pack-'));

    await mkdir(join(root, 'src'), { recursive: true });
    await mkdir(join(root, 'node_modules/pkg'), { recursive: true });
    await mkdir(join(root, 'dist'), { recursive: true });

    await writeFile(join(root, 'README.md'), '# Demo');
    await writeFile(join(root, 'src/index.ts'), 'export const value = 1;');
    await writeFile(join(root, '.env'), 'SECRET=value');
    await writeFile(join(root, 'node_modules/pkg/index.js'), 'module.exports = {};');
    await writeFile(join(root, 'dist/index.js'), 'console.log("built");');
    await writeFile(join(root, 'large.txt'), 'x'.repeat(300_000));

    const result = await scanRepository(root, { maxFileBytes: 100_000 });
    const paths = result.files.map((file) => file.relativePath).sort();

    expect(paths).toEqual(['README.md', 'src/index.ts']);
  });
});
