import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CounterControls } from '@/components/CounterControls';
import { CounterDisplay } from '@/components/CounterDisplay';
import { PlatformInfoCard } from '@/components/PlatformInfoCard';
import { Title } from '@/components/Title';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { useCounter } from '@/hooks/useCounter';

export default function HomeScreen() {
  const { count, increment, decrement, reset } = useCounter(0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Title text="Hybrid Smoke Test" subtitle="Tri-target counter (iOS · Android · Web)" />
        <View style={styles.counterSection}>
          <CounterDisplay count={count} />
          <CounterControls
            count={count}
            onIncrement={increment}
            onDecrement={decrement}
            onReset={reset}
          />
        </View>
        <View style={styles.platformSection}>
          <PlatformInfoCard />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  counterSection: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  platformSection: {
    marginTop: Spacing.lg,
  },
});
