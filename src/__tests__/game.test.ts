import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, GAME_CONFIG } from '../config/gameConfig';
import { SampleMarketDataProvider } from '../data/marketData';
import { gameReducer, initialGameState } from '../domain/gameMachine';
import {
  calculateMovementPercent,
  getStreakMultiplier,
  resolvePrediction,
} from '../domain/scoring';
import type { Direction, PublicRound, RoundSecret } from '../domain/types';

const PUBLIC_ROUND: PublicRound = {
  id: 'test-round',
  historicalCandles: [],
  futureCapacity: 10,
  decisionClose: 100,
};

const SECRET: RoundSecret = {
  ticker: 'TEST',
  companyName: 'Test Company',
  decisionDate: 'Jan 1, 2024',
  horizonDays: 10,
  futureCandles: [],
};

describe('BUY/SELL calculation', () => {
  it('calculates direction and movement from close to close', () => {
    expect(calculateMovementPercent(100, 107.82)).toBeCloseTo(7.82, 8);
    const buyResult = resolvePrediction('BUY', 100, 107.82, 'normal', 0);
    expect(buyResult).toMatchObject({
      actualDirection: 'BUY',
      correct: true,
      earnedXp: 20,
    });
    expect(buyResult.movementPercent).toBeCloseTo(7.82, 8);
    const sellResult = resolvePrediction('SELL', 100, 94.69, 'normal', 0);
    expect(sellResult).toMatchObject({
      actualDirection: 'SELL',
      correct: true,
      earnedXp: 20,
    });
    expect(sellResult.movementPercent).toBeCloseTo(-5.31, 8);
  });

  it('awards no XP for a wrong call', () => {
    expect(resolvePrediction('BUY', 100, 99, 'extreme', 9)).toMatchObject({
      actualDirection: 'SELL',
      correct: false,
      earnedXp: 0,
      multiplier: 1,
    });
  });

  it('uses every configured streak bracket', () => {
    expect(getStreakMultiplier(1)).toBe(1);
    expect(getStreakMultiplier(2)).toBe(1);
    expect(getStreakMultiplier(3)).toBe(1.1);
    expect(getStreakMultiplier(4)).toBe(1.1);
    expect(getStreakMultiplier(5)).toBe(1.25);
    expect(getStreakMultiplier(9)).toBe(1.25);
    expect(getStreakMultiplier(10)).toBe(1.5);
  });
});

describe('game state machine', () => {
  it('permits only the intended round sequence', () => {
    const loading = gameReducer(initialGameState, { type: 'LOAD', difficulty: 'normal' });
    const ready = gameReducer(loading, { type: 'LOAD_SUCCESS', difficulty: 'normal', round: PUBLIC_ROUND });
    const locked = gameReducer(ready, { type: 'PREDICT', prediction: 'BUY', secret: SECRET });
    const revealing = gameReducer(locked, { type: 'START_REVEAL' });
    const result = resolvePrediction('BUY', 100, 101, 'normal', 0);
    const completed = gameReducer(revealing, { type: 'REVEAL_COMPLETE', result });
    const next = gameReducer(completed, { type: 'NEXT_ROUND' });

    expect(ready.phase).toBe('ready');
    expect(locked.phase).toBe('predictionLocked');
    expect(revealing.phase).toBe('revealing');
    expect(completed.phase).toBe('result');
    expect(next.phase).toBe('loading');
  });

  it('ignores rapid second predictions and invalid transitions', () => {
    const ready = gameReducer(
      { phase: 'loading', difficulty: 'normal' },
      { type: 'LOAD_SUCCESS', difficulty: 'normal', round: PUBLIC_ROUND },
    );
    const first = gameReducer(ready, { type: 'PREDICT', prediction: 'BUY', secret: SECRET });
    const second = gameReducer(first, { type: 'PREDICT', prediction: 'SELL', secret: SECRET });
    const invalidNext = gameReducer(ready, { type: 'NEXT_ROUND' });

    expect(first.phase).toBe('predictionLocked');
    expect(second).toBe(first);
    if (second.phase === 'predictionLocked') expect(second.prediction).toBe('BUY');
    expect(invalidNext).toBe(ready);
  });
});

describe('round preparation and future-data boundary', () => {
  it.each(DIFFICULTIES)('prepares valid %s rounds outside the neutral threshold', async (difficulty) => {
    const provider = new SampleMarketDataProvider();
    const bundle = await provider.prepareRound(difficulty);
    const config = GAME_CONFIG.difficulty[difficulty];
    const history = bundle.publicRound.historicalCandles;
    const future = bundle.secret.futureCandles;
    const lastHistory = history[history.length - 1];
    const firstFuture = future[0];
    const finalFuture = future[future.length - 1];

    expect(history).toHaveLength(GAME_CONFIG.historyWindow);
    expect(future).toHaveLength(config.horizonDays);
    expect(bundle.publicRound.futureCapacity).toBe(config.horizonDays);
    expect(lastHistory?.timestamp).toBeLessThan(firstFuture?.timestamp ?? 0);
    expect(bundle.publicRound.decisionClose).toBe(lastHistory?.close);
    expect(Math.abs(calculateMovementPercent(bundle.publicRound.decisionClose, finalFuture?.close ?? 0)))
      .toBeGreaterThanOrEqual(GAME_CONFIG.neutralThresholdPercent);
  });

  it('keeps identity and future candles out of the public round object', async () => {
    const provider = new SampleMarketDataProvider();
    const { publicRound } = await provider.prepareRound('normal');
    const publicKeys = Object.keys(publicRound);
    const serialized = JSON.stringify(publicRound);

    expect(publicKeys).toEqual(['id', 'historicalCandles', 'futureCapacity', 'decisionClose']);
    expect(serialized).not.toContain('ticker');
    expect(serialized).not.toContain('companyName');
    expect(serialized).not.toContain('futureCandles');
  });

  it.each(DIFFICULTIES)('resolves the true direction correctly for %s', async (difficulty) => {
    const provider = new SampleMarketDataProvider();
    const bundle = await provider.prepareRound(difficulty);
    const final = bundle.secret.futureCandles[bundle.secret.futureCandles.length - 1];
    expect(final).toBeDefined();
    const direction: Direction = (final?.close ?? 0) > bundle.publicRound.decisionClose ? 'BUY' : 'SELL';
    expect(resolvePrediction(direction, bundle.publicRound.decisionClose, final?.close ?? 0, difficulty, 0).correct)
      .toBe(true);
  });
});
