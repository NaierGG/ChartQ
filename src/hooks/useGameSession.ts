import { useCallback, useEffect, useReducer, useRef } from 'react';
import { Easing, cancelAnimation, useSharedValue, withTiming } from 'react-native-reanimated';

import { getRevealDuration } from '../config/gameConfig';
import { marketDataProvider } from '../data/marketData';
import { gameReducer, initialGameState } from '../domain/gameMachine';
import { resolvePrediction } from '../domain/scoring';
import type { Difficulty, Direction, PreparedRound, RoundSecret } from '../domain/types';
import { usePlayer } from '../state/PlayerContext';
import { milestoneHaptic, predictionHaptic, resultHaptic, selectionHaptic } from '../utils/haptics';

interface PreloadedRound {
  difficulty: Difficulty;
  promise: Promise<PreparedRound>;
}

export function useGameSession() {
  const { hydrated, profile, stats, recordResult, setPreferredDifficulty } = usePlayer();
  const [state, dispatch] = useReducer(gameReducer, {
    ...initialGameState,
    difficulty: profile.preferredDifficulty,
  });
  const revealProgress = useSharedValue(0);
  const secretRef = useRef<RoundSecret | null>(null);
  const preloadRef = useRef<PreloadedRound | null>(null);
  const requestRef = useRef(0);
  const mountedRef = useRef(true);
  const submitGuardRef = useRef(false);
  const scoredRoundRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  const preload = useCallback((difficulty: Difficulty) => {
    if (preloadRef.current?.difficulty === difficulty) return;
    const promise = marketDataProvider.prepareRound(difficulty);
    promise.catch(() => undefined);
    preloadRef.current = { difficulty, promise };
  }, []);

  const loadRound = useCallback(async (difficulty: Difficulty, preferPreloaded = true) => {
    const requestId = ++requestRef.current;
    submitGuardRef.current = false;
    scoredRoundRef.current = null;
    secretRef.current = null;
    cancelAnimation(revealProgress);
    revealProgress.value = 0;
    dispatch({ type: 'LOAD', difficulty });

    try {
      const cached = preferPreloaded && preloadRef.current?.difficulty === difficulty
        ? preloadRef.current
        : null;
      if (cached) preloadRef.current = null;
      const bundle = await (cached?.promise ?? marketDataProvider.prepareRound(difficulty));
      if (!mountedRef.current || requestId !== requestRef.current) return;
      secretRef.current = bundle.secret;
      dispatch({ type: 'LOAD_SUCCESS', difficulty, round: bundle.publicRound });
      preload(difficulty);
    } catch {
      if (!mountedRef.current || requestId !== requestRef.current) return;
      dispatch({ type: 'LOAD_FAILURE', message: 'Chart data could not be prepared.' });
    }
  }, [preload, revealProgress]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current += 1;
      cancelAnimation(revealProgress);
    };
  }, [revealProgress]);

  useEffect(() => {
    if (!hydrated || initializedRef.current) return;
    initializedRef.current = true;
    void loadRound(profile.preferredDifficulty, false);
  }, [hydrated, loadRound, profile.preferredDifficulty]);

  useEffect(() => {
    if (state.phase !== 'predictionLocked') return;
    const timeout = setTimeout(() => dispatch({ type: 'START_REVEAL' }), 45);
    return () => clearTimeout(timeout);
  }, [state.phase]);

  useEffect(() => {
    if (state.phase !== 'revealing') return;
    const duration = getRevealDuration(state.secret.horizonDays);
    revealProgress.value = 0;
    revealProgress.value = withTiming(1, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    const timeout = setTimeout(() => {
      const finalCandle = state.secret.futureCandles[state.secret.futureCandles.length - 1];
      if (!finalCandle || scoredRoundRef.current === state.round.id) return;
      scoredRoundRef.current = state.round.id;
      const result = resolvePrediction(
        state.prediction,
        state.round.decisionClose,
        finalCandle.close,
        state.difficulty,
        stats.currentStreak,
      );
      dispatch({ type: 'REVEAL_COMPLETE', result });
      recordResult(result);
      const resultingStreak = result.correct ? stats.currentStreak + 1 : 0;
      if (result.correct && [3, 5, 10].includes(resultingStreak)) {
        milestoneHaptic(profile.hapticsEnabled);
      } else {
        resultHaptic(result.correct, profile.hapticsEnabled);
      }
    }, duration + 80);

    return () => clearTimeout(timeout);
  }, [profile.hapticsEnabled, recordResult, revealProgress, state, stats.currentStreak]);

  const submitPrediction = useCallback((prediction: Direction) => {
    if (state.phase !== 'ready' || !secretRef.current || submitGuardRef.current) return;
    submitGuardRef.current = true;
    predictionHaptic(prediction, profile.hapticsEnabled);
    dispatch({ type: 'PREDICT', prediction, secret: secretRef.current });
  }, [profile.hapticsEnabled, state]);

  const nextRound = useCallback(() => {
    if (state.phase !== 'result') return;
    selectionHaptic(profile.hapticsEnabled);
    dispatch({ type: 'NEXT_ROUND' });
    void loadRound(state.difficulty, true);
  }, [loadRound, profile.hapticsEnabled, state]);

  const retry = useCallback(() => {
    if (state.phase !== 'error') return;
    void loadRound(state.difficulty, false);
  }, [loadRound, state]);

  const changeDifficulty = useCallback((difficulty: Difficulty) => {
    if (state.phase !== 'ready' || difficulty === state.difficulty) return;
    selectionHaptic(profile.hapticsEnabled);
    preloadRef.current = null;
    setPreferredDifficulty(difficulty);
    void loadRound(difficulty, false);
  }, [loadRound, profile.hapticsEnabled, setPreferredDifficulty, state]);

  return {
    state,
    revealProgress,
    submitPrediction,
    nextRound,
    retry,
    changeDifficulty,
  };
}
