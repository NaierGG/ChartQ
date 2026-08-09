import { GAME_CONFIG } from '../config/gameConfig';
import type { Candle, Difficulty, PreparedRound } from '../domain/types';

interface StockSeed {
  ticker: string;
  companyName: string;
  seed: number;
  startPrice: number;
  volatility: number;
  drift: number;
  baseVolume: number;
}

// Development fixtures use deterministic, market-shaped OHLCV series. The provider
// boundary can be replaced with an API-backed implementation without changing game logic.
const STOCK_UNIVERSE: readonly StockSeed[] = [
  { ticker: 'AAPL', companyName: 'Apple Inc.', seed: 103, startPrice: 83, volatility: 0.018, drift: 0.0006, baseVolume: 84_000_000 },
  { ticker: 'MSFT', companyName: 'Microsoft Corp.', seed: 211, startPrice: 156, volatility: 0.016, drift: 0.0007, baseVolume: 31_000_000 },
  { ticker: 'NVDA', companyName: 'NVIDIA Corp.', seed: 307, startPrice: 48, volatility: 0.027, drift: 0.001, baseVolume: 55_000_000 },
  { ticker: 'AMZN', companyName: 'Amazon.com Inc.', seed: 401, startPrice: 92, volatility: 0.021, drift: 0.0005, baseVolume: 49_000_000 },
  { ticker: 'JPM', companyName: 'JPMorgan Chase & Co.', seed: 509, startPrice: 111, volatility: 0.015, drift: 0.0003, baseVolume: 13_000_000 },
  { ticker: 'COST', companyName: 'Costco Wholesale Corp.', seed: 601, startPrice: 291, volatility: 0.014, drift: 0.0008, baseVolume: 2_700_000 },
  { ticker: 'AMD', companyName: 'Advanced Micro Devices Inc.', seed: 709, startPrice: 52, volatility: 0.026, drift: 0.0006, baseVolume: 63_000_000 },
  { ticker: 'DIS', companyName: 'The Walt Disney Co.', seed: 811, startPrice: 126, volatility: 0.019, drift: 0.0001, baseVolume: 12_000_000 },
];

function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random: () => number): number {
  const u = Math.max(Number.EPSILON, random());
  const v = Math.max(Number.EPSILON, random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function nextBusinessDay(timestamp: number): number {
  const date = new Date(timestamp);
  do date.setUTCDate(date.getUTCDate() + 1);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6);
  return date.getTime();
}

export function generateMarketSeries(stock: StockSeed, variation: number): readonly Candle[] {
  const random = mulberry32(stock.seed + variation * 997);
  const candles: Candle[] = [];
  let close = stock.startPrice * (0.88 + random() * 0.24);
  let timestamp = Date.UTC(2020 + (variation % 3), variation % 12, 2 + (variation % 15));

  for (let index = 0; index < 420; index += 1) {
    const cycle = Math.sin((index + stock.seed) / 31) * 0.0009;
    const shock = gaussian(random) * stock.volatility;
    const overnight = gaussian(random) * stock.volatility * 0.24;
    const open = Math.max(1, close * (1 + overnight));
    close = Math.max(1, open * Math.exp(stock.drift + cycle + shock));
    const intradayRange = Math.abs(gaussian(random)) * stock.volatility * 0.72 + 0.0035;
    const high = Math.max(open, close) * (1 + intradayRange * (0.45 + random() * 0.55));
    const low = Math.min(open, close) * (1 - intradayRange * (0.45 + random() * 0.55));
    const volumePulse = 0.68 + random() * 0.62 + Math.min(0.8, Math.abs(shock) * 18);

    candles.push({
      timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(Math.max(0.01, low).toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.round(stock.baseVolume * volumePulse),
    });
    timestamp = nextBusinessDay(timestamp);
  }
  return candles;
}

function percentMove(from: number, to: number): number {
  return ((to - from) / from) * 100;
}

export interface MarketDataProvider {
  prepareRound(difficulty: Difficulty): Promise<PreparedRound>;
}

export class SampleMarketDataProvider implements MarketDataProvider {
  private roundCounter = Math.floor(Math.random() * 10_000);

  async prepareRound(difficulty: Difficulty): Promise<PreparedRound> {
    const horizonDays = GAME_CONFIG.difficulty[difficulty].horizonDays;

    for (let attempt = 0; attempt < 80; attempt += 1) {
      this.roundCounter += 1;
      const stockIndex = (this.roundCounter * 7 + attempt * 3) % STOCK_UNIVERSE.length;
      const stock = STOCK_UNIVERSE[stockIndex];
      if (!stock) continue;
      const series = generateMarketSeries(stock, this.roundCounter + attempt);
      const available = series.length - horizonDays - GAME_CONFIG.historyWindow - 5;
      const decisionIndex = GAME_CONFIG.historyWindow + 5 + ((this.roundCounter * 37 + attempt * 19) % available);
      const decision = series[decisionIndex];
      const finalFuture = series[decisionIndex + horizonDays];
      if (!decision || !finalFuture) continue;

      const movement = percentMove(decision.close, finalFuture.close);
      if (Math.abs(movement) < GAME_CONFIG.neutralThresholdPercent) continue;

      const historicalCandles = series.slice(
        decisionIndex - GAME_CONFIG.historyWindow + 1,
        decisionIndex + 1,
      );
      const futureCandles = series.slice(decisionIndex + 1, decisionIndex + horizonDays + 1);

      return {
        publicRound: Object.freeze({
          id: `${this.roundCounter}-${stockIndex}-${decisionIndex}`,
          historicalCandles: Object.freeze(historicalCandles),
          futureCapacity: horizonDays,
          decisionClose: decision.close,
        }),
        secret: Object.freeze({
          ticker: stock.ticker,
          companyName: stock.companyName,
          decisionDate: new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
          }).format(decision.timestamp),
          horizonDays,
          futureCandles: Object.freeze(futureCandles),
        }),
      };
    }
    throw new Error('Could not find a non-neutral historical round.');
  }
}

export const marketDataProvider = new SampleMarketDataProvider();
