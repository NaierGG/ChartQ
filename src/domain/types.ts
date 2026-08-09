export type Direction = 'BUY' | 'SELL';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'extreme';

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PublicRound {
  id: string;
  historicalCandles: readonly Candle[];
  futureCapacity: number;
  decisionClose: number;
}

export interface RoundSecret {
  ticker: string;
  companyName: string;
  decisionDate: string;
  horizonDays: number;
  futureCandles: readonly Candle[];
}

export interface PreparedRound {
  publicRound: PublicRound;
  secret: RoundSecret;
}

export interface RoundResult {
  prediction: Direction;
  actualDirection: Direction;
  movementPercent: number;
  correct: boolean;
  earnedXp: number;
  multiplier: number;
}

export interface PlayerStats {
  totalRounds: number;
  wins: number;
  losses: number;
  currentStreak: number;
  bestStreak: number;
  totalXp: number;
  history: readonly boolean[];
}

export interface PlayerProfile {
  username: string;
  preferredDifficulty: Difficulty;
  hapticsEnabled: boolean;
}
