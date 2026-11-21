/**
 * Shared Design System Theme Tokens for Bravework Mobile Apps
 */

export { BraveworkLogo } from "./Logo";
export type { LogoVariant, BraveworkLogoProps } from "./Logo";

export const colors = {
  // Professional Brand Theme (Workspace App)
  primary: {
    DEFAULT: "#008751",
    light: "#00a66e",
    dark: "#006b41",
  },
  secondary: {
    DEFAULT: "#01365c",
    light: "#1a5580",
    dark: "#012641",
  },
  tertiary: {
    DEFAULT: "#f97316",
    light: "#fb923c",
    dark: "#ea580c",
  },
  
  // Kids Brand Theme (Kids App Overlay)
  kids: {
    bg: "#FEFCE8",       // Yellow-50 background tint
    primary: "#22C55E",  // Bright green for primary buttons
    secondary: "#3B82F6",// Bright blue for educational sections
    accent: "#DB2777",   // Pink-600 accent color
    orange: "#F97316",   // Vibrant orange for timelines
    pinkLight: "#FCE7F3",// Pink-100 highlight tint
  },

  // Base Neutrals
  neutral: {
    white: "#ffffff",
    black: "#000000",
    gray50: "#f9fafb",
    gray100: "#f3f4f6",
    gray200: "#e5e7eb",
    gray300: "#d1d5db",
    gray400: "#9ca3af",
    gray500: "#6b7280",
    gray600: "#4b5563",
    gray700: "#374151",
    gray800: "#1f2937",
    gray900: "#111827",
  },

  // Status Alerts
  status: {
    success: "#22c55e",
    warning: "#f59e0b",
    danger: "#ef4444",
    info: "#3b82f6",
  }
} as const;

export const typography = {
  fonts: {
    main: "Inter",
  },
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    heading: 32,
    kidsHeading: 48,
  }
};
