import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { colors } from "../theme/colors";

interface GlowButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  style?: ViewStyle;
}

export function GlowButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: GlowButtonProps): React.JSX.Element {
  const handlePress = (): void => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" ? styles.primary : styles.ghost,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {/* Glow layer behind primary button */}
      {variant === "primary" && (
        <View style={[StyleSheet.absoluteFill, styles.glow]} pointerEvents="none" />
      )}
      <Text
        style={[
          styles.label,
          variant === "ghost" && styles.ghostLabel,
          disabled && styles.disabledLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  primary: {
    backgroundColor: colors.accent,
  },
  ghost: {
    backgroundColor: colors.glassBg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  glow: {
    backgroundColor: colors.accentGlow,
    borderRadius: 14,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  ghostLabel: {
    color: colors.textSecondary,
  },
  disabledLabel: {
    color: colors.textMuted,
  },
});
