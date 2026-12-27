'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const APP_ID = 'legal-tender-atlas';
const APP_VERSION = '1.0.0';
const PORT = Number(process.env.PORT || 8080);
const HOST = '0.0.0.0';
const PUBLIC_DIR = path.resolve(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.csv']);
const gzipCache = new Map();

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
}

function sendJson(res, status, payload) {
  applySecurityHeaders(res);
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
  });
  res.end(body);
}

function sendText(res, status, text, contentType) {
  applySecurityHeaders(res);
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, {
    'Content-Type': contentType || 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
    'Content-Length': body.length,
  });
  res.end(body);
}

function serveStatic(req, res, rawPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (decoded.includes('\0') || decoded.includes('\\') || decoded.split('/').includes('..')) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  const normalized = decoded === '/' ? '/index.html' : decoded;
  const candidate = path.resolve(PUBLIC_DIR, '.' + normalized);

  if (candidate !== PUBLIC_DIR && !candidate.startsWith(PUBLIC_DIR + path.sep)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  fs.stat(candidate, (err, stat) => {
    if (err || !stat.isFile()) {
      sendText(res, 404, 'Not Found');
      return;
    }

    const ext = path.extname(candidate).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheControl = ext === '.html'
      ? 'public, max-age=300'
      : ext === '.json'
        ? 'public, max-age=3600'
        : 'public, max-age=86400';

    applySecurityHeaders(res);
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    const useGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/i.test(acceptEncoding);

    if (useGzip) {
      const cacheKey = `${candidate}:${stat.mtimeMs}:${stat.size}`;
      let gzBuf = gzipCache.get(cacheKey);
      if (!gzBuf) {
        try {
          const raw = fs.readFileSync(candidate);
          gzBuf = zlib.gzipSync(raw, { level: 6 });
          gzipCache.set(cacheKey, gzBuf);
        } catch {
          sendText(res, 500, 'Internal Server Error');
          return;
        }
      }
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Encoding': 'gzip',
        'Vary': 'Accept-Encoding',
        'Cache-Control': cacheControl,
        'Content-Length': gzBuf.length,
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.end(gzBuf);
      }
      return;
    }

    res.writeHead(200, {
      'Content-Type': mime,
      'Vary': 'Accept-Encoding',
      'Cache-Control': cacheControl,
      'Content-Length': stat.size,
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(candidate).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  const rawUrl = req.url || '/';
  const qIdx = rawUrl.indexOf('?');
  const rawPathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;

  if (rawPathname === '/healthz') {
    sendJson(res, 200, { status: 'ok', app: APP_ID, version: APP_VERSION });
    return;
  }

  if (rawPathname === '/robots.txt') {
    sendText(res, 200, 'User-agent: *\nAllow: /\n');
    return;
  }

  serveStatic(req, res, rawPathname);
});

server.listen(PORT, HOST, () => {
  console.log(`[${APP_ID}] listening on http://${HOST}:${PORT}`);
});
