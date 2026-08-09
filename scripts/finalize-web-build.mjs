import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');
const htmlPath = resolve(projectRoot, 'dist', 'index.html');
const serverDir = resolve(projectRoot, 'dist', 'server');
const workerSource = resolve(projectRoot, 'web', 'worker.mjs');
const workerTarget = resolve(serverDir, 'index.js');

const description = 'Read anonymized historical candlesticks, lock in BUY or SELL, and reveal what happened next.';
const socialMeta = [
  `  <meta name="description" content="${description}">`,
  '  <meta property="og:type" content="website">',
  '  <meta property="og:title" content="ChartQ — Read the chart. Trust your call.">',
  `  <meta property="og:description" content="${description}">`,
  '  <meta property="og:image" content="__CHARTQ_ORIGIN__/og.png">',
  '  <meta name="twitter:card" content="summary_large_image">',
  '  <meta name="twitter:title" content="ChartQ — Read the chart. Trust your call.">',
  `  <meta name="twitter:description" content="${description}">`,
  '  <meta name="twitter:image" content="__CHARTQ_ORIGIN__/og.png">',
].join('\n');

const html = await readFile(htmlPath, 'utf8');
const withMetadata = html.includes('property="og:title"')
  ? html
  : html.replace('</head>', `${socialMeta}\n</head>`);

await mkdir(serverDir, { recursive: true });
await writeFile(htmlPath, withMetadata, 'utf8');
await copyFile(workerSource, workerTarget);
