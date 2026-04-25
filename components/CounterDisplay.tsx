import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

interface CounterDisplayProps {
  count: number;
  testID?: string;
}

export function CounterDisplay({ count, testID = 'counter-value' }: CounterDisplayProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.1, { duration: 110 }),
      withTiming(1, { duration: 140 }),
    );
  }, [count, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.container} accessible accessibilityRole="text" accessibilityLabel={`Counter value ${count}`}>
      <Animated.Text
        style={[styles.count, animatedStyle]}
        testID={testID}
        accessibilityLiveRegion="polite"
      >
        {count}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  count: {
    ...Typography.count,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
});
