import { Platform, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { Button } from '@/components/Button';
import { Spacing } from '@/constants/Spacing';

interface CounterControlsProps {
  count: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
}

const triggerHaptic = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(style).catch(() => {});
};

export function CounterControls({
  count,
  onIncrement,
  onDecrement,
  onReset,
}: CounterControlsProps) {
  const canDecrement = count > 0;
  const showReset = count > 0;

  const handleIncrement = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    onIncrement();
  };

  const handleDecrement = () => {
    if (!canDecrement) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    onDecrement();
  };

  const handleReset = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    onReset();
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Button
          label="−"
          variant="secondary"
          onPress={handleDecrement}
          disabled={!canDecrement}
          testID="counter-minus"
          accessibilityLabel="Decrement counter"
          accessibilityHint="Decreases the counter by one. Disabled when counter is zero."
          style={styles.button}
        />
        <Button
          label="+"
          variant="primary"
          onPress={handleIncrement}
          testID="counter-plus"
          accessibilityLabel="Increment counter"
          accessibilityHint="Increases the counter by one"
          style={styles.button}
        />
      </View>

      {showReset ? (
        <Button
          label="Reset"
          variant="ghost"
          onPress={handleReset}
          testID="counter-reset"
          accessibilityLabel="Reset counter"
          accessibilityHint="Resets the counter to zero"
          style={styles.resetButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  button: {
    minWidth: 96,
  },
  resetButton: {
    minWidth: 160,
  },
});
