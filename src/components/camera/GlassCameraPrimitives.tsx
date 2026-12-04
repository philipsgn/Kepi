import React from 'react';
import { Platform, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { ColorTokens } from '../../theme/tokens';

export type TactileGlassVariant = 'surface' | 'strong' | 'key' | 'primary';

/**
 * Native BlurView backdrop for rounded frosted glass containers (Android/iOS).
 * Web uses CSS backdropFilter via getTactileGlass3DStyle.
 */
export const GlassBlurFill: React.FC<{ intensity?: number }> = ({ intensity = 26 }) => {
  if (Platform.OS === 'web') return null;
  return (
    <BlurView
      intensity={intensity}
      tint="light"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
};

/**
 * Shared Tactile 3D Frosted Glass surface style (QĐ 315):
 * - Translucent frosted fill from active theme tokens
 * - Crisp 1px crystal rim + bright top specular edge
 * - Soft theme-tinted 3D bottom lip (no heavy #2B2118 black strokes)
 */
export function getTactileGlass3DStyle(
  tokens: ColorTokens,
  variant: TactileGlassVariant = 'surface',
  lipWidth = 3
): ViewStyle {
  const backgroundColor =
    variant === 'primary'
      ? tokens.primary
      : variant === 'strong'
      ? tokens.glassSurfaceStrong
      : variant === 'key'
      ? tokens.glassKeySurface
      : tokens.glassSurface;

  const bottomLipColor =
    variant === 'primary' ? tokens.glassPrimaryEdge3D : tokens.glassEdge3D;

  return {
    backgroundColor,
    borderWidth: 1,
    borderColor: tokens.glassBorder,
    borderTopColor: tokens.glassHighlight,
    borderBottomWidth: lipWidth,
    borderBottomColor: bottomLipColor,
    shadowColor: tokens.shadowColor,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: variant === 'primary' ? 0.16 : 0.08,
    shadowRadius: 10,
    elevation: variant === 'primary' ? 4 : 2,
    ...(Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(18px) saturate(1.15)',
          WebkitBackdropFilter: 'blur(18px) saturate(1.15)',
        } as any)
      : {}),
  };
}
