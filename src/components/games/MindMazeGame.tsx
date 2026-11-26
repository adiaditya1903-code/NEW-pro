import { useState, useEffect, useCallback } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  KeyRound,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { Difficulty, GameCompletionResult } from './types';

// Cell types: 0 = open path, 1 = wall, 2 = energy key node, 3 = exit gate
interface MazeConfig {
  size: number;
  parMoves: number;
  maxScore: number;
  start: [number, number];
  grid: number[][];
}

const MAZES: Record<Difficulty, MazeConfig> = {
  easy: {
    size: 5,
    parMoves: 10,
    maxScore: 300,
    start: [0, 0],
    grid: [
      [0, 0, 1, 2, 0],
      [1, 0, 1, 0, 1],
      [2, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 2, 0, 3],
    ],
  },
  medium: {
    size: 7,
    parMoves: 18,
    maxScore: 450,
    start: [0, 0],
    grid: [
      [0, 0, 0, 1, 2, 0, 0],
      [1, 1, 0, 1, 0, 1, 0],
      [2, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 1, 2],
      [0, 0, 2, 1, 0, 0, 0],
      [1, 1, 0, 0, 1, 1, 0],
      [0, 0, 0, 1, 2, 0, 3],
    ],
  },
  hard: {
    size: 9,
    parMoves: 28,
    maxScore: 600,
    start: [0, 0],
    grid: [
      [0, 0, 1, 2, 0, 0, 1, 2, 0],
      [1, 0, 1, 0, 1, 0, 1, 0, 1],
      [2, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 1, 0, 1, 1, 1, 1, 0],
      [0, 0, 2, 0, 0, 0, 2, 1, 0],
      [1, 1, 1, 1, 1, 0, 1, 1, 0],
      [2, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 1, 1, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 1, 2, 0, 0, 0, 3],
    ],
  },
};

function getTotalKeys(grid: number[][]): number {
  return grid.flat().filter((cell) => cell === 2).length;
}

interface MindMazeGameProps {
  onComplete: (result: GameCompletionResult) => void;
}

export function MindMazeGame({ onComplete }: MindMazeGameProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const config = MAZES[difficulty];

  const [pos, setPos] = useState<[number, number]>(config.start);
  const [collected, setCollected] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [statusNote, setStatusNote] = useState('Collect all Data Keys, then reach the Exit Gate.');

  const totalKeys = getTotalKeys(config.grid);
  const allKeysCollected = collected.length >= totalKeys;
  const progressPct = completed
    ? 100
    : Math.min(95, Math.round((collected.length / Math.max(1, totalKeys)) * 85));

  const resetMaze = useCallback((nextDiff: Difficulty) => {
    const nextCfg = MAZES[nextDiff];
    setDifficulty(nextDiff);
    setPos(nextCfg.start);
    setCollected([]);
    setMoves(0);
    setCompleted(false);
    setFinalScore(0);
    setStatusNote('Collect all Data Keys, then reach the Exit Gate.');
  }, []);

  const moveBy = useCallback(
    (dr: number, dc: number) => {
      if (completed) return;
      const [r, c] = pos;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= config.size || nc < 0 || nc >= config.size) return;
      const cell = config.grid[nr][nc];
      if (cell === 1) return;

      const keyId = `${nr}-${nc}`;
      let nextCollected = collected;
      if (cell === 2 && !collected.includes(keyId)) {
        nextCollected = [...collected, keyId];
        setCollected(nextCollected);
        setStatusNote(
          nextCollected.length >= totalKeys
            ? 'All Data Keys collected! Head to the Exit Gate.'
            : `Data Key acquired (${nextCollected.length}/${totalKeys}).`
        );
      }

      const nextMoves = moves + 1;
      setPos([nr, nc]);
      setMoves(nextMoves);

      if (cell === 3) {
        if (nextCollected.length < totalKeys) {
          setStatusNote(`Exit locked! Collect all ${totalKeys} Data Keys first.`);
          return;
        }
        const overPar = Math.max(0, nextMoves - config.parMoves);
        const computed = Math.max(
          Math.round(config.maxScore * 0.4),
          config.maxScore - overPar * 10
        );
        setFinalScore(computed);
        setCompleted(true);
        onComplete({
          gameId: 'mind-maze',
          difficulty,
          score: computed,
          maxScore: config.maxScore,
          progressPct: 100,
        });
      }
    },
    [completed, pos, config, collected, totalKeys, moves, difficulty, onComplete]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveBy(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveBy(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveBy(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveBy(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveBy]);

  if (completed) {
    return (
      <div className="game-completion-card">
        <div className="completion-trophy">
          <Trophy size={30} />
        </div>
        <span className="completion-eyebrow">Maze Cleared · {difficulty.toUpperCase()}</span>
        <h4 className="completion-title">Mind Maze Solved</h4>
        <div className="completion-stats">
          <div className="completion-stat">
            <span>Score</span>
            <strong>{finalScore} pts</strong>
          </div>
          <div className="completion-stat">
            <span>Moves</span>
            <strong>{moves}</strong>
          </div>
          <div className="completion-stat">
            <span>Data Keys</span>
            <strong>
              {collected.length} / {totalKeys}
            </strong>
          </div>
        </div>
        <div className="completion-actions">
          <button
            type="button"
            className="u-btn u-btn--cosmos u-btn--sm"
            onClick={() => resetMaze(difficulty)}
          >
            <RotateCcw size={15} />
            <span>Play Again</span>
          </button>
          {difficulty !== 'hard' && (
            <button
              type="button"
              className="u-btn u-btn--aurora u-btn--sm"
              onClick={() => resetMaze(difficulty === 'easy' ? 'medium' : 'hard')}
            >
              <span>Try {difficulty === 'easy' ? 'Medium' : 'Hard'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="game-play-wrap">
      <div className="game-toolbar">
        <div className="difficulty-pills" role="group" aria-label="Mind Maze difficulty">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              className={`diff-pill ${difficulty === d ? 'is-active' : ''}`}
              onClick={() => resetMaze(d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)} ({MAZES[d].size}×{MAZES[d].size})
            </button>
          ))}
        </div>

        <div className="game-metrics">
          <span className="metric-pill">
            Keys: {collected.length}/{totalKeys}
          </span>
          <span className="metric-pill">Moves: {moves}</span>
          <button
            type="button"
            className="u-btn u-btn--glass u-btn--sm"
            onClick={() => resetMaze(difficulty)}
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="progress-track" aria-label="Maze progress">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <p className="game-instructions">{statusNote}</p>

      <div className="maze-arena">
        <div
          className="maze-grid"
          style={{ gridTemplateColumns: `repeat(${config.size}, minmax(0, 1fr))` }}
          role="grid"
          aria-label="Mind Maze grid"
        >
          {config.grid.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isAdjacent = Math.abs(pos[0] - r) + Math.abs(pos[1] - c) === 1 && cell !== 1;
              const isKey = cell === 2 && !collected.includes(`${r}-${c}`);
              const isExit = cell === 3;
              const isWall = cell === 1;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!isAdjacent}
                  onClick={() => {
                    if (isAdjacent) moveBy(r - pos[0], c - pos[1]);
                  }}
                  className={`maze-cell ${isWall ? 'is-wall' : ''} ${
                    isPlayer ? 'is-player' : ''
                  } ${isKey ? 'is-key' : ''} ${isExit ? 'is-exit' : ''} ${
                    isExit && allKeysCollected ? 'is-exit-unlocked' : ''
                  } ${isAdjacent ? 'is-reachable' : ''}`}
                  aria-label={`Row ${r + 1} Col ${c + 1}${
                    isPlayer ? ' Player' : isWall ? ' Wall' : isKey ? ' Key' : isExit ? ' Exit' : ''
                  }`}
                >
                  {isPlayer ? (
                    <span className="maze-player-dot" />
                  ) : isKey ? (
                    <KeyRound size={14} />
                  ) : isExit ? (
                    <span className="maze-exit-label">EXIT</span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        <div className="maze-controls" aria-label="Maze directional controls">
          <div />
          <button
            type="button"
            className="maze-dir-btn"
            onClick={() => moveBy(-1, 0)}
            aria-label="Move up"
          >
            <ArrowUp size={18} />
          </button>
          <div />
          <button
            type="button"
            className="maze-dir-btn"
            onClick={() => moveBy(0, -1)}
            aria-label="Move left"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="maze-dir-btn"
            onClick={() => moveBy(1, 0)}
            aria-label="Move down"
          >
            <ArrowDown size={18} />
          </button>
          <button
            type="button"
            className="maze-dir-btn"
            onClick={() => moveBy(0, 1)}
            aria-label="Move right"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
