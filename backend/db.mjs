import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'portfolio.db');
const db = new DatabaseSync(dbPath);

// Separate tables: private visitor registrations (`user_details`) vs game scores (`game_scores`)
db.exec(`
  CREATE TABLE IF NOT EXISTS user_details (
    id TEXT PRIMARY KEY,
    nickname TEXT NOT NULL,
    phone_number TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS game_scores (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    game_id TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    progress_pct INTEGER NOT NULL,
    completed INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_game_scores_game_score
    ON game_scores (game_id, score DESC, created_at DESC);
`);

const insertVisitorStmt = db.prepare(`
  INSERT INTO user_details (id, nickname, phone_number, created_at)
  VALUES (?, ?, ?, ?)
`);

const selectAllVisitorsStmt = db.prepare(`
  SELECT id, nickname, phone_number, created_at
  FROM user_details
  ORDER BY datetime(created_at) DESC
`);

const searchVisitorsStmt = db.prepare(`
  SELECT id, nickname, phone_number, created_at
  FROM user_details
  WHERE LOWER(nickname) LIKE LOWER(?)
  ORDER BY datetime(created_at) DESC
`);

const countVisitorsStmt = db.prepare(`SELECT COUNT(*) AS count FROM user_details`);

const insertScoreStmt = db.prepare(`
  INSERT INTO game_scores (id, user_id, game_id, difficulty, score, max_score, progress_pct, completed, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const selectLeaderboardAllStmt = db.prepare(`
  SELECT
    gs.id,
    gs.user_id,
    COALESCE(ud.nickname, 'Guest Player') AS player_name,
    gs.game_id,
    gs.difficulty,
    gs.score,
    gs.max_score,
    gs.progress_pct,
    gs.completed,
    gs.created_at
  FROM game_scores gs
  LEFT JOIN user_details ud ON ud.id = gs.user_id
  ORDER BY gs.score DESC, datetime(gs.created_at) DESC
  LIMIT 25
`);

const selectLeaderboardByGameStmt = db.prepare(`
  SELECT
    gs.id,
    gs.user_id,
    COALESCE(ud.nickname, 'Guest Player') AS player_name,
    gs.game_id,
    gs.difficulty,
    gs.score,
    gs.max_score,
    gs.progress_pct,
    gs.completed,
    gs.created_at
  FROM game_scores gs
  LEFT JOIN user_details ud ON ud.id = gs.user_id
  WHERE gs.game_id = ?
  ORDER BY gs.score DESC, datetime(gs.created_at) DESC
  LIMIT 25
`);

export function createVisitorRecord({ nickname, phoneNumber }) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  insertVisitorStmt.run(id, nickname, phoneNumber, createdAt);
  return { id, created_at: createdAt };
}

export function listVisitorRecords(searchQuery = '') {
  const q = searchQuery.trim();
  const visitors = q ? searchVisitorsStmt.all(`%${q}%`) : selectAllVisitorsStmt.all();
  const totalRow = countVisitorsStmt.get();
  return {
    total: Number(totalRow?.count || 0),
    visitors,
  };
}

export function createGameScoreRecord({
  userId,
  gameId,
  difficulty,
  score,
  maxScore,
  progressPct,
  completed,
}) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  insertScoreStmt.run(
    id,
    userId,
    gameId,
    difficulty,
    score,
    maxScore,
    progressPct,
    completed ? 1 : 0,
    createdAt
  );
  return { id, created_at: createdAt };
}

export function listLeaderboardRecords(gameId = '') {
  return gameId ? selectLeaderboardByGameStmt.all(gameId) : selectLeaderboardAllStmt.all();
}
