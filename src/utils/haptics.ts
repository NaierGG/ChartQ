import * as Haptics from 'expo-haptics';

import type { Direction } from '../domain/types';

export function predictionHaptic(direction: Direction, enabled: boolean): void {
  if (!enabled) return;
  const style = direction === 'BUY'
    ? Haptics.ImpactFeedbackStyle.Medium
    : Haptics.ImpactFeedbackStyle.Rigid;
  void Haptics.impactAsync(style);
}

export function resultHaptic(correct: boolean, enabled: boolean): void {
  if (!enabled) return;
  void Haptics.notificationAsync(
    correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
  );
}

export function milestoneHaptic(enabled: boolean): void {
  if (!enabled) return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

export function selectionHaptic(enabled: boolean): void {
  if (!enabled) return;
  void Haptics.selectionAsync();
}
