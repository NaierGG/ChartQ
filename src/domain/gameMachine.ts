import type {
  Difficulty,
  Direction,
  PublicRound,
  RoundResult,
  RoundSecret,
} from './types';

export type GameState =
  | { phase: 'loading'; difficulty: Difficulty }
  | { phase: 'error'; difficulty: Difficulty; message: string }
  | { phase: 'ready'; difficulty: Difficulty; round: PublicRound }
  | {
      phase: 'predictionLocked';
      difficulty: Difficulty;
      round: PublicRound;
      secret: RoundSecret;
      prediction: Direction;
    }
  | {
      phase: 'revealing';
      difficulty: Difficulty;
      round: PublicRound;
      secret: RoundSecret;
      prediction: Direction;
    }
  | {
      phase: 'result';
      difficulty: Difficulty;
      round: PublicRound;
      secret: RoundSecret;
      result: RoundResult;
    };

export type GameAction =
  | { type: 'LOAD'; difficulty: Difficulty }
  | { type: 'LOAD_SUCCESS'; difficulty: Difficulty; round: PublicRound }
  | { type: 'LOAD_FAILURE'; message: string }
  | { type: 'PREDICT'; prediction: Direction; secret: RoundSecret }
  | { type: 'START_REVEAL' }
  | { type: 'REVEAL_COMPLETE'; result: RoundResult }
  | { type: 'NEXT_ROUND' };

export const initialGameState: GameState = { phase: 'loading', difficulty: 'normal' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD':
      return { phase: 'loading', difficulty: action.difficulty };
    case 'LOAD_SUCCESS':
      if (state.phase !== 'loading') return state;
      return { phase: 'ready', difficulty: action.difficulty, round: action.round };
    case 'LOAD_FAILURE':
      if (state.phase !== 'loading') return state;
      return { phase: 'error', difficulty: state.difficulty, message: action.message };
    case 'PREDICT':
      if (state.phase !== 'ready') return state;
      return {
        phase: 'predictionLocked',
        difficulty: state.difficulty,
        round: state.round,
        prediction: action.prediction,
        secret: action.secret,
      };
    case 'START_REVEAL':
      if (state.phase !== 'predictionLocked') return state;
      return { ...state, phase: 'revealing' };
    case 'REVEAL_COMPLETE':
      if (state.phase !== 'revealing') return state;
      return {
        phase: 'result',
        difficulty: state.difficulty,
        round: state.round,
        secret: state.secret,
        result: action.result,
      };
    case 'NEXT_ROUND':
      if (state.phase !== 'result') return state;
      return { phase: 'loading', difficulty: state.difficulty };
    default:
      return state;
  }
}
