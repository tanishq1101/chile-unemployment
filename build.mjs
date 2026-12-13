import { build } from 'esbuild';
import { cp, readFile, writeFile } from 'node:fs/promises';
await cp('public', 'dist', { recursive: true });
await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outfile: 'dist/app.js',
  external: ['santiago.jpg', 'icons.webp'],
  minify: true,
  loader: { '.woff2': 'dataurl' },
  legalComments: 'external',
});
const html = await readFile('src/index.html', 'utf8');
await writeFile('dist/index.html', html);
