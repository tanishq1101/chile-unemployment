import { jobs, rates } from './feeds.mjs';
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';
const port = Number(process.env.PORT || 4317);
const coach = fileURLToPath(new URL('./.local/coach', import.meta.url));
const enabled = spawnSync(coach, ['--check'], { timeout: 8000 }).status === 0;
let busy = false;
function generate(prompt) {
  return new Promise((resolve, reject) => {
    const child = spawn(coach, [], {
      timeout: 60000,
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    let text = '';
    child.stdout.on('data', (c) => (text += c));
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('close', (code) =>
      code === 0 && text.trim() ? resolve(text.trim()) : reject(),
    );
    child.stdin.end(prompt);
  });
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};
createServer(async (req, res) => {
  function json(status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  );
  if (
    !['localhost', '127.0.0.1'].some((h) => req.headers.host === h + ':' + port)
  )
    return json(403, {});
  if (req.url === '/status') return json(200, { enabled, version: 2 });
  if (req.method === 'GET' && (req.url === '/jobs' || req.url === '/rates')) {
    if (req.headers['sec-fetch-site'] === 'cross-site') return json(403, {});
    try {
      return json(200, await (req.url === '/jobs' ? jobs() : rates()));
    } catch {
      return json(503, { error: 'Source unavailable' });
    }
  }
  if (req.url === '/coach' && req.method === 'POST') {
    if (
      req.headers.origin !== 'http://' + req.headers.host ||
      req.headers['content-type'] !== 'application/json'
    )
      return json(403, {});
    if (!enabled || busy) return json(503, {});
    let prompt;
    try {
      let body = '';
      req.setEncoding('utf8');
      for await (const c of req) {
        body += c;
        if (body.length > 12000) return json(413, {});
      }
      prompt = JSON.parse(body).prompt;
      if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 6000)
        return json(400, {});
    } catch {
      return json(400, {});
    }
    if (busy) return json(503, {});
    busy = true;
    try {
      json(200, { answer: await generate(prompt) });
    } catch {
      json(503, {});
    } finally {
      busy = false;
    }
    return;
  }
  const path = req.url === '/' ? '/index.html' : req.url;
  if (!/^\/[a-z]+\.(html|js|css|jpg|svg|webp)$/.test(path))
    return json(404, {});
  try {
    const data = await readFile(new URL('./dist' + path, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(path)] });
    res.end(data);
  } catch {
    json(404, {});
  }
}).listen(port, '127.0.0.1', () =>
  console.log('http://127.0.0.1:' + port, 'Local AI:', enabled),
);
