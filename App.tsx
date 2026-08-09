import React, { useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { BottomNav, type TabKey } from './src/components/BottomNav';
import { DesktopNav } from './src/components/DesktopNav';
import { HomeScreen } from './src/screens/HomeScreen';
import { LeaderboardScreen } from './src/screens/LeaderboardScreen';
import { PlayScreen } from './src/screens/PlayScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { PlayerProvider } from './src/state/PlayerContext';
import { colors } from './src/theme';

function ChartQApp() {
  const [tab, setTab] = useState<TabKey>('play');
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;

  const screen = (
    <>
      {tab === 'home' && <HomeScreen onPlay={() => setTab('play')} />}
      {tab === 'stats' && <StatsScreen />}
      {tab === 'play' && <PlayScreen />}
      {tab === 'leaderboard' && <LeaderboardScreen />}
      {tab === 'profile' && <ProfileScreen />}
    </>
  );

  return (
    <SafeAreaView edges={desktop ? [] : ['top', 'bottom']} style={styles.safeArea}>
      <StatusBar style="light" />
      {desktop ? (
        <View style={styles.desktopShell}>
          <DesktopNav active={tab} onChange={setTab} />
          <View style={styles.desktopMain}>
            <View pointerEvents="none" style={styles.glowTop} />
            <View pointerEvents="none" style={styles.glowBottom} />
            <View style={styles.desktopViewport}>{screen}</View>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.content}>{screen}</View>
          <BottomNav active={tab} onChange={setTab} />
        </>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <PlayerProvider>
          <ChartQApp />
        </PlayerProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  desktopShell: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  desktopMain: { flex: 1, overflow: 'hidden', backgroundColor: colors.background },
  desktopViewport: { flex: 1, width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  glowTop: { position: 'absolute', width: 480, height: 480, borderRadius: 240, right: -180, top: -260, backgroundColor: colors.purpleMuted, opacity: 0.26 },
  glowBottom: { position: 'absolute', width: 360, height: 360, borderRadius: 180, left: -180, bottom: -230, backgroundColor: colors.greenDark, opacity: 0.15 },
});
