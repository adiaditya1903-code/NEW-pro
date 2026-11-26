import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createGameScoreRecord,
  createVisitorRecord,
  listLeaderboardRecords,
  listVisitorRecords,
} from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 3001);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const SESSION_COOKIE = 'aditya_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

const VALID_GAME_IDS = new Set(['code-detective', 'mind-maze', 'cyber-security']);
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

if (!ADMIN_PASSWORD) {
  console.warn(
    '[backend] WARNING: ADMIN_PASSWORD is not set in backend/.env. Admin login is disabled until configured.'
  );
}

function maskUserTag(userId) {
  const digest = crypto.createHash('sha256').update(String(userId)).digest('hex');
  return `#${digest.slice(0, 6).toUpperCase()}`;
}

function validateNickname(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'Please enter your nickname.' };
  }
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { valid: false, error: 'Please enter your nickname.' };
  }
  if (trimmed.length > 50 || !/^[A-Za-z\s'-]+$/.test(trimmed) || !/[A-Za-z]/.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid nickname.' };
  }
  return { valid: true, value: trimmed };
}

function validatePhoneNumber(raw, consent) {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return { valid: true, value: null };
  }
  const cleaned = String(raw).trim().replace(/[\s-]+/g, '');
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(cleaned)) {
    return { valid: false, error: 'Please enter a valid 10-digit mobile number.' };
  }
  if (!consent) {
    return {
      valid: false,
      error: 'Please confirm consent before saving your phone number.',
    };
  }
  const digits = cleaned.startsWith('+91') ? cleaned.slice(3) : cleaned;
  return { valid: true, value: `+91${digits}` };
}

function signSession(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || parsed.role !== 'admin' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    const v = pair.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  }
  return map;
}

function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  return Boolean(verifySession(cookies[SESSION_COOKIE]));
}

function corsHeaders(req) {
  if (!ALLOWED_ORIGIN || req.headers.origin !== ALLOWED_ORIGIN) return {};
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function sendJson(req, res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...corsHeaders(req),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function safeComparePassword(input, expected) {
  if (!expected || typeof input !== 'string') return false;
  const salt = 'aditya-vb-admin-auth';
  const a = crypto.scryptSync(input, salt, 32);
  const b = crypto.scryptSync(expected, salt, 32);
  return crypto.timingSafeEqual(a, b);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveStaticDist(req, res, pathname) {
  const distDir = path.join(rootDir, 'dist');
  if (!fs.existsSync(distDir)) {
    sendJson(req, res, 404, { error: 'Not found' });
    return;
  }
  const safePath = pathname === '/' ? '/index.html' : pathname;
  let filePath = path.join(distDir, safePath);
  if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(req, res, 200, { status: 'ok', tables: ['user_details', 'game_scores'] });
    return;
  }

  // Public visitor submission -> private `user_details` table
  if (req.method === 'POST' && pathname === '/api/user-details') {
    try {
      const body = await readJsonBody(req);
      const nickCheck = validateNickname(body.nickname);
      if (!nickCheck.valid) {
        sendJson(req, res, 400, { error: nickCheck.error, field: 'nickname' });
        return;
      }

      const phoneCheck = validatePhoneNumber(body.phoneNumber, Boolean(body.phoneConsent));
      if (!phoneCheck.valid) {
        sendJson(req, res, 400, { error: phoneCheck.error, field: 'phoneNumber' });
        return;
      }

      const record = createVisitorRecord({
        nickname: nickCheck.value,
        phoneNumber: phoneCheck.value,
      });

      sendJson(req, res, 201, { ok: true, id: record.id, created_at: record.created_at });
    } catch (err) {
      const msg = err?.message === 'INVALID_JSON' ? 'Invalid JSON request.' : 'Failed to save details.';
      sendJson(req, res, 400, { error: msg });
    }
    return;
  }

  // Game scores submission -> separate `game_scores` table linked by `user_id`
  if (req.method === 'POST' && pathname === '/api/game-scores') {
    try {
      const body = await readJsonBody(req);
      const userId =
        typeof body.userId === 'string' && body.userId.trim()
          ? body.userId.trim().slice(0, 80)
          : `guest-${crypto.randomUUID()}`;
      const gameId = typeof body.gameId === 'string' ? body.gameId.trim() : '';
      const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
      const score = Number(body.score);
      const maxScore = Number(body.maxScore);
      const progressPct = Number(body.progressPct);
      const completed = Boolean(body.completed);

      if (!VALID_GAME_IDS.has(gameId)) {
        sendJson(req, res, 400, { error: 'Invalid game identifier.' });
        return;
      }
      if (!VALID_DIFFICULTIES.has(difficulty)) {
        sendJson(req, res, 400, { error: 'Invalid difficulty level.' });
        return;
      }
      if (!Number.isFinite(score) || score < 0 || score > 10000) {
        sendJson(req, res, 400, { error: 'Invalid score value.' });
        return;
      }
      if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 10000) {
        sendJson(req, res, 400, { error: 'Invalid maxScore value.' });
        return;
      }
      if (!Number.isFinite(progressPct) || progressPct < 0 || progressPct > 100) {
        sendJson(req, res, 400, { error: 'Invalid progress percentage.' });
        return;
      }

      const saved = createGameScoreRecord({
        userId,
        gameId,
        difficulty,
        score: Math.round(score),
        maxScore: Math.round(maxScore),
        progressPct: Math.round(progressPct),
        completed,
      });

      sendJson(req, res, 201, {
        ok: true,
        id: saved.id,
        userTag: maskUserTag(userId),
        created_at: saved.created_at,
      });
    } catch {
      sendJson(req, res, 400, { error: 'Invalid score payload.' });
    }
    return;
  }

  // Public anonymized leaderboard (never exposes phone_number or raw user_id)
  if (req.method === 'GET' && pathname === '/api/leaderboard') {
    const game = (url.searchParams.get('game') || '').trim();
    const rows = listLeaderboardRecords(game && VALID_GAME_IDS.has(game) ? game : '');

    const entries = rows.map((row, idx) => ({
      rank: idx + 1,
      entryId: row.id,
      playerName: row.player_name,
      playerCode: maskUserTag(row.user_id),
      gameId: row.game_id,
      difficulty: row.difficulty,
      score: row.score,
      maxScore: row.max_score,
      progressPct: row.progress_pct,
      completed: Boolean(row.completed),
      playedAt: row.created_at,
    }));

    sendJson(req, res, 200, { entries });
    return;
  }

  // Admin Login
  if (req.method === 'POST' && pathname === '/api/admin/login') {
    if (!ADMIN_PASSWORD) {
      sendJson(req, res, 503, { error: 'Admin authentication is not configured on the server.' });
      return;
    }
    try {
      const body = await readJsonBody(req);
      if (!safeComparePassword(body.password, ADMIN_PASSWORD)) {
        sendJson(req, res, 401, { error: 'Invalid administrator credentials.' });
        return;
      }
      const token = signSession({ role: 'admin', exp: Date.now() + SESSION_TTL_MS });
      const cookie = `${SESSION_COOKIE}=${encodeURIComponent(
        token
      )}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
      sendJson(req, res, 200, { authenticated: true }, { 'Set-Cookie': cookie });
    } catch {
      sendJson(req, res, 400, { error: 'Invalid login payload.' });
    }
    return;
  }

  // Admin Logout
  if (req.method === 'POST' && pathname === '/api/admin/logout') {
    sendJson(
      req,
      res,
      200,
      { authenticated: false },
      {
        'Set-Cookie': `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`,
      }
    );
    return;
  }

  // Admin Session Check
  if (req.method === 'GET' && pathname === '/api/admin/session') {
    sendJson(req, res, 200, { authenticated: isAdminAuthenticated(req) });
    return;
  }

  // Protected Admin Read Endpoint for `user_details`
  if (req.method === 'GET' && pathname === '/api/admin/user-details') {
    if (!isAdminAuthenticated(req)) {
      sendJson(req, res, 401, { error: 'Administrator authentication required.' });
      return;
    }

    const q = url.searchParams.get('q') || '';
    const result = listVisitorRecords(q);

    sendJson(req, res, 200, {
      collection: 'user_details',
      total: result.total,
      visitors: result.visitors,
    });
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(req, res, 404, { error: 'API endpoint not found.' });
    return;
  }

  serveStaticDist(req, res, pathname);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[backend] Private API & DB (user_details, game_scores) listening at http://127.0.0.1:${PORT}`);
});
