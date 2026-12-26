// Máy chủ nhỏ lưu tiến độ học vào SQLite. Chỉ dành cho một người dùng, chỉ nghe ở máy này.
// Phần tiến độ không cần gói ngoài: dùng http và node:sqlite có sẵn trong Node 22 trở lên.
// Riêng chat AI (server/chat.mjs) cần @anthropic-ai/sdk và chỉ nạp khi có câu hỏi.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleChat } from './chat.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// .env.local (không đưa lên git) chứa ANTHROPIC_API_KEY cho phần chat. Không có file thì bỏ qua.
try { process.loadEnvFile(join(ROOT, '.env.local')); } catch { /* không có file */ }
const PORT = Number(process.env.API_PORT ?? 3001);
const HOST = '127.0.0.1';
const DB_FILE = process.env.DB_FILE ?? join(ROOT, 'data', 'progress.db');
const MAX_BODY = 2 * 1024 * 1024;

mkdirSync(dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec(`
  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS snapshots (
    day TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    saved_at INTEGER NOT NULL
  );
`);

const qGet = db.prepare('SELECT data, updated_at FROM progress WHERE id = 1');
const qPut = db.prepare(
  'INSERT INTO progress (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at',
);
const qSnap = db.prepare(
  'INSERT INTO snapshots (day, data, saved_at) VALUES (?, ?, ?) ON CONFLICT(day) DO UPDATE SET data = excluded.data, saved_at = excluded.saved_at',
);
const qSnaps = db.prepare('SELECT day, saved_at FROM snapshots ORDER BY day DESC LIMIT 30');
const qSnapGet = db.prepare('SELECT data FROM snapshots WHERE day = ?');
const qPrune = db.prepare('DELETE FROM snapshots WHERE day < ?');

const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Chỉ nhận đúng hình dạng dữ liệu tiến độ của app. */
function valid(d) {
  return isObj(d) && isObj(d.lessonsDone) && isObj(d.cards) && Array.isArray(d.studyDays);
}

const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('too-large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const DIST = join(ROOT, 'dist');

function serveStatic(url, res) {
  if (!existsSync(DIST)) return send(res, 404, { error: 'Chưa build. Chạy npm run build hoặc dùng npm run dev.' });
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^([\\/])+/, '');
  let file = join(DIST, p);
  if (!file.startsWith(DIST)) return send(res, 403, { error: 'forbidden' });
  if (!existsSync(file) || statSync(file).isDirectory()) {
    // Tệp có đuôi (ảnh, js, css) mà không tồn tại thì trả 404 thật, không trả trang HTML giả làm tệp.
    if (extname(p) !== '') return send(res, 404, { error: 'Không tìm thấy tệp: ' + p });
    file = join(DIST, 'index.html');
  }
  send(res, 200, readFileSync(file), MIME[extname(file)] ?? 'application/octet-stream');
}

const server = createServer(async (req, res) => {
  try {
    // Chặn DNS rebinding: chỉ nhận yêu cầu gửi tới localhost.
    const host = (req.headers.host ?? '').replace(/:\d+$/, '');
    if (host !== 'localhost' && host !== '127.0.0.1') return send(res, 403, { error: 'host' });
    const url = new URL(req.url ?? '/', 'http://localhost');

    if (url.pathname === '/api/health') return send(res, 200, { ok: true, db: DB_FILE });

    if (url.pathname === '/api/chat') return await handleChat(req, res, { readBody, send });

    if (url.pathname === '/api/progress') {
      if (req.method === 'GET') {
        const row = qGet.get();
        return row ? send(res, 200, { data: JSON.parse(row.data), updatedAt: row.updated_at }) : send(res, 200, { data: null, updatedAt: 0 });
      }
      if (req.method === 'PUT') {
        // Bắt buộc application/json: trình duyệt sẽ hỏi preflight với trang khác nguồn, nên trang lạ không ghi được.
        if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return send(res, 415, { error: 'content-type' });
        const body = JSON.parse(await readBody(req));
        if (!valid(body)) return send(res, 400, { error: 'Dữ liệu tiến độ không hợp lệ.' });
        const now = Date.now();
        const text = JSON.stringify(body);
        qPut.run(text, now);
        const day = new Date(now).toISOString().slice(0, 10);
        qSnap.run(day, text, now);
        qPrune.run(new Date(now - 30 * 86400000).toISOString().slice(0, 10));
        return send(res, 200, { ok: true, updatedAt: now });
      }
      return send(res, 405, { error: 'method' });
    }

    // Danh sách và khôi phục bản sao lưu theo ngày (30 ngày gần nhất).
    if (url.pathname === '/api/snapshots' && req.method === 'GET') return send(res, 200, qSnaps.all());
    const m = url.pathname.match(/^\/api\/snapshots\/(\d{4}-\d{2}-\d{2})$/);
    if (m && req.method === 'GET') {
      const row = qSnapGet.get(m[1]);
      return row ? send(res, 200, { data: JSON.parse(row.data) }) : send(res, 404, { error: 'Không có bản sao lưu ngày này.' });
    }

    if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'not-found' });
    return serveStatic(url, res);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'lỗi';
    return send(res, msg === 'too-large' ? 413 : 400, { error: msg === 'too-large' ? 'Dữ liệu quá lớn.' : 'Yêu cầu không hợp lệ.' });
  }
});

server.listen(PORT, HOST, () => console.log(`[api] http://${HOST}:${PORT}  (dữ liệu: ${DB_FILE})`));
const stop = () => {
  server.close();
  db.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
