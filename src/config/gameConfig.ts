import type { Difficulty } from '../domain/types';

export interface DifficultyConfig {
  label: string;
  shortLabel: string;
  horizonDays: number;
  baseXp: number;
}

export const GAME_CONFIG = {
  neutralThresholdPercent: 0.25,
  historyWindow: 72,
  revealMsPerCandle: 92,
  revealMinMs: 720,
  revealMaxMs: 1900,
  difficulty: {
    easy: { label: 'Easy', shortLabel: '20D', horizonDays: 20, baseXp: 10 },
    normal: { label: 'Normal', shortLabel: '10D', horizonDays: 10, baseXp: 20 },
    hard: { label: 'Hard', shortLabel: '5D', horizonDays: 5, baseXp: 30 },
    extreme: { label: 'Extreme', shortLabel: '1D', horizonDays: 1, baseXp: 50 },
  } satisfies Record<Difficulty, DifficultyConfig>,
  streakMultipliers: [
    { minStreak: 10, multiplier: 1.5 },
    { minStreak: 5, multiplier: 1.25 },
    { minStreak: 3, multiplier: 1.1 },
    { minStreak: 0, multiplier: 1 },
  ],
} as const;

export const DIFFICULTIES = Object.keys(GAME_CONFIG.difficulty) as Difficulty[];

export function getRevealDuration(horizonDays: number): number {
  return Math.min(
    GAME_CONFIG.revealMaxMs,
    Math.max(GAME_CONFIG.revealMinMs, horizonDays * GAME_CONFIG.revealMsPerCandle),
  );
}
