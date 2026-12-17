import { Platform } from "react-native";

export const colors = {
  canvas: "#050711",
  canvasElevated: "#0B1020",
  surface: "rgba(18, 25, 45, 0.72)",
  surfaceStrong: "rgba(24, 32, 56, 0.88)",
  surfaceSoft: "rgba(255, 255, 255, 0.045)",
  surfaceHighlight: "rgba(255, 255, 255, 0.09)",
  border: "rgba(255, 255, 255, 0.075)",
  borderStrong: "rgba(255, 255, 255, 0.13)",
  borderAccent: "rgba(129, 140, 248, 0.35)",

  primary: "#818CF8",
  primaryBright: "#A5B4FC",
  primaryDeep: "#6366F1",
  primarySurface: "rgba(99, 102, 241, 0.16)",
  cyan: "#67E8F9",
  cyanSurface: "rgba(103, 232, 249, 0.12)",
  cyanBorder: "rgba(103, 232, 249, 0.18)",

  text: "#F8FAFC",
  textSoft: "#D8DEEC",
  textMuted: "#8D98B2",
  textFaint: "#606B83",

  success: "#5EE6B1",
  successSurface: "rgba(94, 230, 177, 0.12)",
  successBorder: "rgba(94, 230, 177, 0.28)",
  warning: "#F7C873",
  warningSurface: "rgba(247, 200, 115, 0.12)",
  warningBorder: "rgba(247, 200, 115, 0.28)",
  danger: "#FB7185",
  dangerSurface: "rgba(251, 113, 133, 0.12)",
  dangerBorder: "rgba(251, 113, 133, 0.30)",
} as const;

export const gradients = {
  background: ["#050711", "#090E20", "#11102A", "#07121B"] as const,
  ambient: [
    "rgba(99, 102, 241, 0.17)",
    "rgba(99, 102, 241, 0.025)",
    "rgba(34, 211, 238, 0.07)",
  ] as const,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  section: 48,
} as const;

export const radii = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
  xxl: 32,
  round: 999,
} as const;

export const typography = {
  size: {
    caption: 11,
    small: 13,
    body: 15,
    subtitle: 17,
    heading: 22,
    title: 36,
    display: 64,
  },
  weight: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    black: "800",
  },
  tracking: {
    tight: -0.8,
    title: -1.2,
    label: 1.6,
  },
} as const;

const webBlur =
  Platform.OS === "web"
    ? {
        backdropFilter: "blur(24px) saturate(145%)",
        WebkitBackdropFilter: "blur(24px) saturate(145%)",
      }
    : {};

export const glass = {
  subtle: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    ...webBlur,
  },
  regular: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    ...webBlur,
  },
  strong: {
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.borderStrong,
    ...webBlur,
  },
  accent: {
    backgroundColor: "rgba(71, 68, 178, 0.30)",
    borderColor: colors.borderAccent,
    ...webBlur,
  },
} as const;

export const shadows = {
  soft: Platform.select({
    web: { boxShadow: "0 14px 40px rgba(0, 0, 0, 0.18)" },
    ios: {},
    // Android renders elevation as an opaque native layer behind translucent
    // surfaces, which makes glass cards look like they have a second frame.
    android: {},
    default: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 18,
      elevation: 4,
    },
  }),
  elevated: Platform.select({
    web: { boxShadow: "0 24px 64px rgba(0, 0, 0, 0.26)" },
    ios: {},
    android: {},
    default: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.22,
      shadowRadius: 24,
      elevation: 7,
    },
  }),
  glow: Platform.select({
    web: { boxShadow: "0 20px 70px rgba(99, 102, 241, 0.18)" },
    ios: {},
    android: {},
    default: {
      shadowColor: colors.primaryDeep,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.22,
      shadowRadius: 24,
      elevation: 6,
    },
  }),
} as const;

export const layout = {
  contentMaxWidth: 1180,
  mobileGutter: spacing.xl,
  desktopGutter: 48,
} as const;
