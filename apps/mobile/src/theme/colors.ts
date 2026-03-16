export const colors = {
  // ── Background layers ──────────────────────────────────────────────────────
  bgBase: "#0A0A0F",
  bgSurface: "#12121A",
  bgElevated: "#1A1A26",

  // ── Glass ─────────────────────────────────────────────────────────────────
  glassBg: "rgba(255,255,255,0.06)",
  glassBorder: "rgba(255,255,255,0.10)",
  glassStrong: "rgba(255,255,255,0.12)",

  // ── Accent ────────────────────────────────────────────────────────────────
  accent: "#3B82F6",
  accentLight: "#60A5FA",
  accentGlow: "rgba(59,130,246,0.25)",

  // ── Text ──────────────────────────────────────────────────────────────────
  textPrimary: "#F9FAFB",
  textSecondary: "#D1D5DB",
  textMuted: "#6B7280",
  textSubtle: "#374151",

  // ── Semantic ──────────────────────────────────────────────────────────────
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",

  // ── Gradient stops ────────────────────────────────────────────────────────
  gradientStart: "#0A0A0F",
  gradientMid: "#0D1117",
  gradientAccent: "#0F1729",
} as const;

export type ColorKey = keyof typeof colors;
