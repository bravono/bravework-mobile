/**
 * Shared BraveworkLogo component for use across all apps.
 *
 * Variants:
 *   - "green"  : Brand green logo (default) — for use on white/light backgrounds
 *   - "black"  : Monochrome logo — for use on white/light backgrounds
 *   - "white"  : White logo — for use on dark/colored backgrounds
 */

import React from "react";
import { Image, ImageStyle, StyleProp } from "react-native";

export type LogoVariant = "green" | "black" | "white";

const LOGO_SOURCES: Record<LogoVariant, ReturnType<typeof require>> = {
  green: require("./assets/logo-green.png"),
  black: require("./assets/logo-black.png"),
  white: require("./assets/logo-white.png"),
};

// Exact aspect ratio of the official 130x150 logo asset
const LOGO_ASPECT_RATIO = 130 / 150;

export interface BraveworkLogoProps {
  variant?: LogoVariant;
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function BraveworkLogo({
  variant = "green",
  size = 80,
  style,
}: BraveworkLogoProps) {
  const calculatedWidth = Math.round(size * LOGO_ASPECT_RATIO);

  return (
    <Image
      source={LOGO_SOURCES[variant]}
      style={[
        {
          width: calculatedWidth,
          height: size,
          resizeMode: "contain",
        },
        style,
      ]}
      accessibilityLabel="Bravework Studio logo"
    />
  );
}
