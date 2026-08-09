import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { applyResult } from '../domain/scoring';
import type {
  Difficulty,
  PlayerProfile,
  PlayerStats,
  RoundResult,
} from '../domain/types';

const STORAGE_KEY = '@chartq/player-v1';

const DEFAULT_STATS: PlayerStats = {
  totalRounds: 0,
  wins: 0,
  losses: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalXp: 0,
  history: [],
};

const DEFAULT_PROFILE: PlayerProfile = {
  username: 'ChartRookie',
  preferredDifficulty: 'normal',
  hapticsEnabled: true,
};

interface PlayerState {
  stats: PlayerStats;
  profile: PlayerProfile;
}

interface PlayerContextValue extends PlayerState {
  hydrated: boolean;
  recordResult: (result: RoundResult) => void;
  setPreferredDifficulty: (difficulty: Difficulty) => void;
  setHapticsEnabled: (enabled: boolean) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayerState>({ stats: DEFAULT_STATS, profile: DEFAULT_PROFILE });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!mounted || !value) return;
        const parsed = JSON.parse(value) as Partial<PlayerState>;
        setState({
          stats: { ...DEFAULT_STATS, ...parsed.stats },
          profile: { ...DEFAULT_PROFILE, ...parsed.profile },
        });
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [hydrated, state]);

  const recordResult = useCallback((result: RoundResult) => {
    setState((current) => ({ ...current, stats: applyResult(current.stats, result) }));
  }, []);

  const setPreferredDifficulty = useCallback((preferredDifficulty: Difficulty) => {
    setState((current) => ({
      ...current,
      profile: { ...current.profile, preferredDifficulty },
    }));
  }, []);

  const setHapticsEnabled = useCallback((hapticsEnabled: boolean) => {
    setState((current) => ({
      ...current,
      profile: { ...current.profile, hapticsEnabled },
    }));
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      ...state,
      hydrated,
      recordResult,
      setPreferredDifficulty,
      setHapticsEnabled,
    }),
    [hydrated, recordResult, setHapticsEnabled, setPreferredDifficulty, state],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be used inside PlayerProvider.');
  return context;
}
