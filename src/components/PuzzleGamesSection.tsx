import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, RefreshCw, Trophy } from 'lucide-react';
import { CodeDetectiveGame } from './games/CodeDetectiveGame';
import { MindMazeGame } from './games/MindMazeGame';
import { CyberSecurityGame } from './games/CyberSecurityGame';
import { GameCompletionResult, GameId } from './games/types';
import './PuzzleGamesSection.css';

interface LeaderboardEntry {
  rank: number;
  entryId: string;
  playerName: string;
  playerCode: string;
  gameId: GameId;
  difficulty: string;
  score: number;
  maxScore: number;
  progressPct: number;
  playedAt: string;
}

interface PuzzleGamesSectionProps {
  visitorId: string;
}

const GAMES: {
  id: GameId;
  number: string;
  title: string;
  summary: string;
  levels: string;
  imageUrl: string;
  imageAlt: string;
}[] = [
  {
    id: 'code-detective',
    number: 'GAME 01',
    title: 'Code Detective',
    summary: 'Inspect real snippets, trace bugs, and diagnose root causes.',
    levels: 'Easy · Medium · Hard',
    imageUrl: '/games/code-detective.jpg',
    imageAlt: 'Code Detective illustration showing dark coding screens, code symbols, and a magnifying glass',
  },
  {
    id: 'mind-maze',
    number: 'GAME 02',
    title: 'Mind Maze',
    summary: 'Navigate logic grids, collect Data Keys, and unlock the exit.',
    levels: '5×5 · 7×7 · 9×9',
    imageUrl: '/games/mind-maze.jpg',
    imageAlt: 'Mind Maze 3D isometric labyrinth illustration with geometric shapes and brain puzzle nodes',
  },
  {
    id: 'cyber-security',
    number: 'GAME 03',
    title: 'Cyber Security Challenge',
    summary: 'Spot phishing, injection flaws, and harden real defenses.',
    levels: 'Easy · Medium · Hard',
    imageUrl: '/games/cyber-security.jpg',
    imageAlt: 'Cyber Security Challenge illustration featuring a digital shield, security lock, and circuit traces',
  },
];

function getGameTitle(gameId: GameId): string {
  return GAMES.find((g) => g.id === gameId)?.title || gameId;
}

export function PuzzleGamesSection({ visitorId }: PuzzleGamesSectionProps) {
  const [activeGame, setActiveGame] = useState<GameId>('code-detective');
  const [viewMode, setViewMode] = useState<'play' | 'leaderboard'>('play');
  const [leaderboardFilter, setLeaderboardFilter] = useState<'all' | GameId>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');

  const currentMeta = GAMES.find((g) => g.id === activeGame) || GAMES[0];

  const fetchLeaderboard = useCallback(async (filter: 'all' | GameId) => {
    setLoadingBoard(true);
    try {
      const qs = filter === 'all' ? '' : `?game=${encodeURIComponent(filter)}`;
      const res = await fetch(`/api/leaderboard${qs}`);
      if (res.ok) {
        const data = (await res.json()) as { entries: LeaderboardEntry[] };
        setEntries(data.entries || []);
      }
    } catch {
      // ignore transient offline state
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard(leaderboardFilter);
  }, [leaderboardFilter, fetchLeaderboard]);

  const handleGameComplete = useCallback(
    async (result: GameCompletionResult) => {
      setSaveNotice('');
      try {
        const res = await fetch('/api/game-scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: visitorId,
            gameId: result.gameId,
            difficulty: result.difficulty,
            score: result.score,
            maxScore: result.maxScore,
            progressPct: result.progressPct,
            completed: true,
          }),
        });
        if (res.ok) {
          setSaveNotice(`Saved ${result.score} pts to the leaderboard.`);
          fetchLeaderboard(leaderboardFilter);
        }
      } catch {
        // ignore if server unavailable
      }
    },
    [visitorId, leaderboardFilter, fetchLeaderboard]
  );

  const launchGame = (id: GameId) => {
    setActiveGame(id);
    setViewMode('play');
    setSaveNotice('');
    const arena = document.getElementById('game-arena');
    if (arena) {
      arena.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <section id="games" className="section games-section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Interactive Arena</span>
          <h2 className="section-title">TAKE A BREAK – PLAY &amp; CHALLENGE YOUR MIND</h2>
          <p className="section-subtitle">Explore some fun challenges before you leave!</p>
        </motion.div>

        <div className="games-cards-grid">
          {GAMES.map((game, idx) => {
            const isSelected = activeGame === game.id && viewMode === 'play';
            return (
              <motion.article
                key={game.id}
                className={`glass-card glass-card--interactive game-select-card ${
                  isSelected ? 'is-active' : ''
                }`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.08, duration: 0.45 }}
                whileHover={{ y: -5 }}
              >
                <div className="game-cover-wrap">
                  <img
                    src={game.imageUrl}
                    alt={game.imageAlt}
                    className="game-cover-img"
                    loading="lazy"
                  />
                  <div className="game-cover-overlay" aria-hidden="true" />
                  <span className="game-cover-badge">{game.number}</span>
                  <span className="game-cover-levels">{game.levels}</span>
                </div>

                <div className="game-card-body">
                  <h3 className="game-select-title">{game.title}</h3>
                  <p className="game-select-summary">{game.summary}</p>

                  <button
                    type="button"
                    onClick={() => launchGame(game.id)}
                    className={`u-btn u-btn--sm game-play-btn ${
                      isSelected ? 'u-btn--cosmos' : 'u-btn--aurora'
                    }`}
                  >
                    <Play size={14} />
                    <span>{isSelected ? 'Playing Now' : 'Play Now'}</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div id="game-arena" className="glass-card game-arena-card">
          <div className="game-arena-head">
            <div className="game-arena-title-group">
              <span className="game-arena-badge">
                {viewMode === 'leaderboard' ? 'LEADERBOARD' : currentMeta.number}
              </span>
              <h3 className="game-arena-title">
                {viewMode === 'leaderboard' ? 'Top Player Scores' : currentMeta.title}
              </h3>
            </div>

            <div className="arena-mode-switch">
              <button
                type="button"
                className={`u-btn u-btn--sm ${
                  viewMode === 'play' ? 'u-btn--cosmos' : 'u-btn--glass'
                }`}
                onClick={() => setViewMode('play')}
              >
                <Play size={13} />
                <span>Play</span>
              </button>
              <button
                type="button"
                className={`u-btn u-btn--sm ${
                  viewMode === 'leaderboard' ? 'u-btn--cosmos' : 'u-btn--glass'
                }`}
                onClick={() => {
                  setViewMode('leaderboard');
                  fetchLeaderboard(leaderboardFilter);
                }}
              >
                <Trophy size={13} />
                <span>Leaderboard</span>
              </button>
            </div>
          </div>

          {saveNotice && (
            <div className="score-saved-toast" role="status">
              <span>{saveNotice}</span>
              <button
                type="button"
                className="toast-link-btn"
                onClick={() => {
                  setViewMode('leaderboard');
                  fetchLeaderboard(leaderboardFilter);
                }}
              >
                View Leaderboard
              </button>
            </div>
          )}

          {viewMode === 'play' ? (
            <motion.div
              key={activeGame}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {activeGame === 'code-detective' && (
                <CodeDetectiveGame onComplete={handleGameComplete} />
              )}
              {activeGame === 'mind-maze' && <MindMazeGame onComplete={handleGameComplete} />}
              {activeGame === 'cyber-security' && (
                <CyberSecurityGame onComplete={handleGameComplete} />
              )}
            </motion.div>
          ) : (
            <div className="leaderboard-panel">
              <div className="leaderboard-toolbar">
                <div className="difficulty-pills" role="tablist" aria-label="Leaderboard game filter">
                  <button
                    type="button"
                    className={`diff-pill ${leaderboardFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setLeaderboardFilter('all')}
                  >
                    All Games
                  </button>
                  {GAMES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className={`diff-pill ${leaderboardFilter === g.id ? 'is-active' : ''}`}
                      onClick={() => setLeaderboardFilter(g.id)}
                    >
                      {g.title}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => fetchLeaderboard(leaderboardFilter)}
                  aria-label="Refresh leaderboard"
                >
                  <RefreshCw size={15} className={loadingBoard ? 'spin' : ''} />
                </button>
              </div>

              {entries.length === 0 ? (
                <div className="leaderboard-empty">
                  {loadingBoard
                    ? 'Loading leaderboard...'
                    : 'No scores recorded yet. Complete a challenge to claim the top spot!'}
                </div>
              ) : (
                <div className="leaderboard-table-wrap">
                  <table className="leaderboard-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Player</th>
                        <th>Game</th>
                        <th>Difficulty</th>
                        <th>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr key={entry.entryId}>
                          <td className="lb-rank">#{entry.rank}</td>
                          <td className="lb-player">
                            <strong>{entry.playerName}</strong>
                            <span>{entry.playerCode}</span>
                          </td>
                          <td>{getGameTitle(entry.gameId)}</td>
                          <td>
                            <span className="lb-diff-pill">{entry.difficulty}</span>
                          </td>
                          <td className="lb-score">
                            {entry.score} / {entry.maxScore}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
