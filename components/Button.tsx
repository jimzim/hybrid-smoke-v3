import { ReactNode } from 'react';
import {
  AccessibilityRole,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';
import { Radius, Spacing, TouchTarget } from '@/constants/Spacing';
import { Typography } from '@/constants/Typography';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label?: string;
  children?: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
}

export function Button({
  label,
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  testID,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  style,
  fullWidth = false,
}: ButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const variantStyle = VARIANT_STYLES[variant];

  const handlePressIn: PressableProps['onPressIn'] = () => {
    scale.value = withSpring(0.96, { damping: 18, stiffness: 240 });
    opacity.value = withTiming(0.85, { duration: 80 });
  };

  const handlePressOut: PressableProps['onPressOut'] = () => {
    scale.value = withSpring(1, { damping: 18, stiffness: 240 });
    opacity.value = withTiming(1, { duration: 120 });
  };

  return (
    <Animated.View
      style={[fullWidth ? { alignSelf: 'stretch' } : null, animatedStyle, style]}
    >
      <Pressable
        onPress={disabled ? undefined : onPress}
        onPressIn={disabled ? undefined : handlePressIn}
        onPressOut={disabled ? undefined : handlePressOut}
        disabled={disabled}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        testID={testID}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.base,
          variantStyle.base,
          disabled && styles.disabled,
          pressed && !disabled && variantStyle.pressed,
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          {children ?? (label ? (
            <Text
              style={[
                Typography.buttonLabel,
                { color: variantStyle.textColor },
              ]}
            >
              {label}
            </Text>
          ) : null)}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
});

const VARIANT_STYLES = {
  primary: {
    base: { backgroundColor: Colors.primary },
    pressed: { backgroundColor: Colors.primaryPressed },
    textColor: Colors.text,
  },
  secondary: {
    base: { backgroundColor: Colors.surfaceAlt },
    pressed: { backgroundColor: Colors.border },
    textColor: Colors.text,
  },
  ghost: {
    base: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.border },
    pressed: { backgroundColor: Colors.surface },
    textColor: Colors.text,
  },
  danger: {
    base: { backgroundColor: Colors.danger },
    pressed: { backgroundColor: '#b91c1c' },
    textColor: Colors.text,
  },
} as const;
