export type GameId = 'code-detective' | 'mind-maze' | 'cyber-security';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameCompletionResult {
  gameId: GameId;
  difficulty: Difficulty;
  score: number;
  maxScore: number;
  progressPct: number;
}
