import { GAME_CONFIG } from '../config/gameConfig';
import type { Difficulty, Direction, PlayerStats, RoundResult } from './types';

export function calculateMovementPercent(decisionClose: number, futureClose: number): number {
  if (!Number.isFinite(decisionClose) || !Number.isFinite(futureClose) || decisionClose <= 0) {
    throw new Error('Prices must be finite and the decision close must be positive.');
  }
  return ((futureClose - decisionClose) / decisionClose) * 100;
}

export function directionFromMovement(movementPercent: number): Direction {
  return movementPercent > 0 ? 'BUY' : 'SELL';
}

export function getStreakMultiplier(streak: number): number {
  const bracket = GAME_CONFIG.streakMultipliers.find((item) => streak >= item.minStreak);
  return bracket?.multiplier ?? 1;
}

export function resolvePrediction(
  prediction: Direction,
  decisionClose: number,
  futureClose: number,
  difficulty: Difficulty,
  currentStreak: number,
): RoundResult {
  const movementPercent = calculateMovementPercent(decisionClose, futureClose);
  const actualDirection = directionFromMovement(movementPercent);
  const correct = prediction === actualDirection;
  const resultingStreak = correct ? currentStreak + 1 : 0;
  const multiplier = correct ? getStreakMultiplier(resultingStreak) : 1;
  const earnedXp = correct
    ? Math.round(GAME_CONFIG.difficulty[difficulty].baseXp * multiplier)
    : 0;

  return { prediction, actualDirection, movementPercent, correct, earnedXp, multiplier };
}

export function applyResult(stats: PlayerStats, result: RoundResult): PlayerStats {
  const currentStreak = result.correct ? stats.currentStreak + 1 : 0;
  return {
    totalRounds: stats.totalRounds + 1,
    wins: stats.wins + (result.correct ? 1 : 0),
    losses: stats.losses + (result.correct ? 0 : 1),
    currentStreak,
    bestStreak: Math.max(stats.bestStreak, currentStreak),
    totalXp: stats.totalXp + result.earnedXp,
    history: [...stats.history.slice(-29), result.correct],
  };
}

export function levelFromXp(xp: number): { level: number; progress: number; nextLevelXp: number } {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
  const currentFloor = (level - 1) ** 2 * 100;
  const nextLevelXp = level ** 2 * 100;
  return {
    level,
    progress: (xp - currentFloor) / Math.max(1, nextLevelXp - currentFloor),
    nextLevelXp,
  };
}
