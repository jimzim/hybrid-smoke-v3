import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

interface TitleProps {
  text: string;
  subtitle?: string;
  testID?: string;
}

export function Title({ text, subtitle, testID }: TitleProps) {
  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.title} accessibilityRole="header">
        {text}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  title: {
    ...Typography.title,
    color: Colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
