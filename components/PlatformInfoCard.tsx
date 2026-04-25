import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { InfoRow } from '@/components/InfoRow';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';
import { useScreenDimensions } from '@/hooks/useScreenDimensions';
import { Text } from 'react-native';

export function PlatformInfoCard() {
  const insets = useSafeAreaInsets();
  const { width, height } = useScreenDimensions();

  const platformOS = Platform.OS;
  const platformVersion = String(Platform.Version);
  const screenSize = `${Math.round(width)} × ${Math.round(height)}`;
  const insetsValue = `T${Math.round(insets.top)} R${Math.round(insets.right)} B${Math.round(insets.bottom)} L${Math.round(insets.left)}`;

  return (
    <Card testID="platform-info-card">
      <Text style={styles.heading}>Platform Readout</Text>
      <View style={styles.divider} />
      <InfoRow label="Platform.OS" value={platformOS} testID="platform-os" />
      {Platform.OS !== 'web' ? (
        <InfoRow
          label="Platform.Version"
          value={platformVersion}
          testID="platform-version"
        />
      ) : null}
      <InfoRow label="Screen size" value={screenSize} testID="platform-screen" />
      {Platform.OS !== 'web' ? (
        <InfoRow label="Safe-area insets" value={insetsValue} testID="platform-insets" />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  heading: {
    ...Typography.heading,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.sm,
  },
});
