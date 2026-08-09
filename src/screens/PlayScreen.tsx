import React, { useEffect, useMemo } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, runOnJS } from 'react-native-reanimated';

import { Brand } from '../components/Brand';
import { CandlestickChart } from '../components/CandlestickChart';
import { DifficultySelector } from '../components/DifficultySelector';
import { PrimaryButton } from '../components/PrimaryButton';
import { GAME_CONFIG } from '../config/gameConfig';
import { useGameSession } from '../hooks/useGameSession';
import { usePlayer } from '../state/PlayerContext';
import { colors } from '../theme';

function signedPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function PlayScreen() {
  const { height: windowHeight } = useWindowDimensions();
  const { stats } = usePlayer();
  const {
    state,
    revealProgress,
    submitPrediction,
    nextRound,
    retry,
    changeDifficulty,
  } = useGameSession();
  const chartHeight = Math.max(238, Math.min(345, windowHeight * 0.37));

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      if (event.key.toLowerCase() === 'b') submitPrediction('BUY');
      if (event.key.toLowerCase() === 's') submitPrediction('SELL');
      if (event.key === 'ArrowUp') nextRound();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextRound, submitPrediction]);

  const swipe = useMemo(
    () => Gesture.Pan()
      .activeOffsetY([-12, 12])
      .onEnd((event) => {
        if (event.translationY < -64 || event.velocityY < -700) runOnJS(nextRound)();
      }),
    [nextRound],
  );

  if (state.phase === 'loading') {
    return (
      <View style={styles.centerState}>
        <View style={styles.loadingMark}><Brand compact /></View>
        <ActivityIndicator color={colors.purpleBright} size="small" />
        <Text style={styles.loadingTitle}>PREPARING CHART</Text>
        <Text style={styles.loadingMeta}>Selecting a clean historical setup…</Text>
      </View>
    );
  }

  if (state.phase === 'error') {
    return (
      <View style={styles.centerState}>
        <View style={styles.errorIcon}><Ionicons color={colors.red} name="cloud-offline-outline" size={26} /></View>
        <Text style={styles.errorTitle}>Chart unavailable</Text>
        <Text style={styles.loadingMeta}>{state.message}</Text>
        <PrimaryButton accessibilityLabel="Retry loading chart" icon="refresh" label="TRY AGAIN" onPress={retry} style={styles.retryButton} />
      </View>
    );
  }

  const isReady = state.phase === 'ready';
  const isResult = state.phase === 'result';
  const isRevealing = state.phase === 'predictionLocked' || state.phase === 'revealing';
  const futureCandles = state.phase === 'ready' ? undefined : state.secret.futureCandles;

  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.screen}>
        <View style={styles.topBar}>
          <Brand />
          <View style={styles.topStats}>
            <View style={styles.topStat}>
              <Ionicons color={colors.amber} name="flame" size={14} />
              <Text style={styles.topStatText}>{stats.currentStreak}</Text>
            </View>
            <View style={styles.topStat}>
              <Text style={styles.xpMini}>XP</Text>
              <Text style={styles.topStatText}>{stats.totalXp.toLocaleString()}</Text>
            </View>
          </View>
        </View>

        <DifficultySelector
          compact
          disabled={!isReady}
          onChange={changeDifficulty}
          value={state.difficulty}
        />

        <View style={styles.chartShell}>
          <View style={styles.chartHeader}>
            <View style={styles.identityRow}>
              <View style={[styles.identityBadge, isResult && styles.identityBadgeRevealed]}>
                <Text style={[styles.identityTicker, isResult && styles.identityTickerRevealed]}>
                  {isResult ? state.secret.ticker : '???'}
                </Text>
              </View>
              <View style={styles.identityCopy}>
                <Text numberOfLines={1} style={styles.chartTitle}>
                  {isResult ? state.secret.companyName : 'Historical Chart'}
                </Text>
                <Text style={styles.chartSubtitle}>
                  {isResult
                    ? `${state.secret.decisionDate}  ·  ${state.secret.horizonDays} trading day${state.secret.horizonDays === 1 ? '' : 's'}`
                    : 'Date Hidden'}
                </Text>
              </View>
            </View>
            <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>HISTORICAL</Text></View>
          </View>

          <CandlestickChart
            futureCandles={futureCandles}
            futureCapacity={state.round.futureCapacity}
            height={chartHeight}
            historicalCandles={state.round.historicalCandles}
            revealProgress={revealProgress}
          />
        </View>

        <View style={styles.actionArea}>
          {isReady ? (
            <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(100)} style={styles.readyArea}>
              <View style={styles.promptRow}>
                <View>
                  <Text style={styles.prompt}>Which way next?</Text>
                  <Text style={styles.promptMeta}>
                    {GAME_CONFIG.difficulty[state.difficulty].horizonDays} trading day horizon
                    {Platform.OS === 'web' ? '  ·  B / S keyboard shortcuts' : ''}
                  </Text>
                </View>
                <View style={styles.rewardPill}>
                  <Text style={styles.rewardText}>+{GAME_CONFIG.difficulty[state.difficulty].baseXp} XP</Text>
                </View>
              </View>
              <View style={styles.predictionButtons}>
                <PrimaryButton
                  accessibilityHint="Locks in a prediction that the price will fall"
                  accessibilityLabel="SELL, predict price down"
                  icon="trending-down"
                  label="SELL"
                  onPress={() => submitPrediction('SELL')}
                  style={styles.predictionButton}
                  variant="red"
                />
                <PrimaryButton
                  accessibilityHint="Locks in a prediction that the price will rise"
                  accessibilityLabel="BUY, predict price up"
                  icon="trending-up"
                  label="BUY"
                  onPress={() => submitPrediction('BUY')}
                  style={styles.predictionButton}
                  variant="green"
                />
              </View>
            </Animated.View>
          ) : null}

          {isRevealing ? (
            <Animated.View entering={FadeIn.duration(160)} style={styles.revealingArea}>
              <View style={styles.revealIcon}><Ionicons color={colors.purpleBright} name="pulse" size={20} /></View>
              <View>
                <Text style={styles.revealingTitle}>REVEALING FUTURE…</Text>
                <Text style={styles.revealingMeta}>Prediction locked · {state.prediction}</Text>
              </View>
              <ActivityIndicator color={colors.purpleBright} size="small" style={styles.revealSpinner} />
            </Animated.View>
          ) : null}

          {isResult ? (
            <Animated.View entering={FadeIn.duration(220)} style={styles.resultArea}>
              <View style={styles.resultTop}>
                <View>
                  <Text style={[styles.resultVerdict, { color: state.result.correct ? colors.green : colors.red }]}>
                    {state.result.correct ? 'CORRECT!' : 'WRONG'}
                  </Text>
                  <View style={styles.movementRow}>
                    <Ionicons
                      color={state.result.movementPercent >= 0 ? colors.green : colors.red}
                      name={state.result.movementPercent >= 0 ? 'trending-up' : 'trending-down'}
                      size={17}
                    />
                    <Text style={styles.movementText}>
                      {state.result.prediction} CALL · {state.result.actualDirection} {signedPercent(state.result.movementPercent)}
                    </Text>
                  </View>
                </View>
                <View style={styles.earnedBlock}>
                  <Text style={styles.earnedValue}>+{state.result.earnedXp}</Text>
                  <Text style={styles.earnedLabel}>XP · {state.result.multiplier.toFixed(2).replace(/0$/, '')}×</Text>
                </View>
              </View>
              <View style={styles.resultStats}>
                <View style={styles.resultStat}><Text style={styles.resultStatValue}>{stats.currentStreak}</Text><Text style={styles.resultStatLabel}>STREAK</Text></View>
                <View style={styles.resultStatRule} />
                <View style={styles.resultStat}><Text style={styles.resultStatValue}>{stats.bestStreak}</Text><Text style={styles.resultStatLabel}>BEST</Text></View>
                <View style={styles.resultStatRule} />
                <View style={styles.resultStat}><Text style={styles.resultStatValue}>{stats.totalXp.toLocaleString()}</Text><Text style={styles.resultStatLabel}>TOTAL XP</Text></View>
              </View>
              <PrimaryButton
                accessibilityHint="Loads a new anonymized historical chart"
                accessibilityLabel="Next round"
                icon="arrow-up"
                label="NEXT ROUND"
                onPress={nextRound}
              />
              <Text style={styles.swipeHint}>SWIPE UP FOR NEXT CHART</Text>
            </Animated.View>
          ) : null}
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, paddingTop: 4 },
  topBar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topStats: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  topStat: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  topStatText: { color: colors.text, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  xpMini: { color: colors.purpleBright, fontSize: 9, fontWeight: '900' },
  chartShell: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.backgroundRaised,
  },
  chartHeader: {
    height: 63,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  identityRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 8 },
  identityBadge: {
    minWidth: 43,
    height: 35,
    paddingHorizontal: 7,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  identityBadgeRevealed: { backgroundColor: colors.purpleMuted },
  identityTicker: { color: colors.textMuted, fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  identityTickerRevealed: { color: colors.purpleBright, fontSize: 11 },
  identityCopy: { flex: 1 },
  chartTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  chartSubtitle: { color: colors.textMuted, fontSize: 10, fontWeight: '600', marginTop: 3 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.purpleBright },
  liveText: { color: colors.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  actionArea: { flex: 1, justifyContent: 'center', minHeight: 138 },
  readyArea: { width: '100%' },
  promptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  prompt: { color: colors.text, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  promptMeta: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
  rewardPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9, backgroundColor: colors.purpleMuted },
  rewardText: { color: colors.purpleBright, fontSize: 11, fontWeight: '800' },
  predictionButtons: { flexDirection: 'row', gap: 10 },
  predictionButton: { flex: 1 },
  revealingArea: {
    minHeight: 84,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.purpleMuted,
  },
  revealIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.purpleMuted },
  revealingTitle: { color: colors.text, fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  revealingMeta: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
  revealSpinner: { marginLeft: 'auto' },
  resultArea: { width: '100%' },
  resultTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 11 },
  resultVerdict: { fontSize: 23, fontWeight: '900', letterSpacing: -0.4 },
  movementRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  movementText: { color: colors.text, fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  earnedBlock: { alignItems: 'flex-end' },
  earnedValue: { color: colors.purpleBright, fontSize: 23, fontWeight: '900', fontVariant: ['tabular-nums'] },
  earnedLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', marginTop: 1 },
  resultStats: { height: 40, flexDirection: 'row', alignItems: 'center', marginBottom: 9, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.backgroundRaised },
  resultStat: { flex: 1, alignItems: 'center' },
  resultStatValue: { color: colors.text, fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  resultStatLabel: { color: colors.textDim, fontSize: 7, fontWeight: '900', letterSpacing: 0.6, marginTop: 1 },
  resultStatRule: { width: 1, height: 20, backgroundColor: colors.border },
  swipeHint: { color: colors.textDim, fontSize: 9, fontWeight: '800', letterSpacing: 1, textAlign: 'center', marginTop: 7 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  loadingMark: { marginBottom: 22 },
  loadingTitle: { color: colors.text, fontSize: 13, fontWeight: '900', letterSpacing: 1.1, marginTop: 15 },
  loadingMeta: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 7 },
  errorIcon: { width: 52, height: 52, borderRadius: 17, backgroundColor: colors.redDark, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  errorTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  retryButton: { minWidth: 180, marginTop: 22 },
});
