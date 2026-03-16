/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Dark base palette
        bg: {
          base: "#0A0A0F",
          surface: "#12121A",
          elevated: "#1A1A26",
        },
        // Glass effect layers
        glass: {
          DEFAULT: "rgba(255,255,255,0.06)",
          border: "rgba(255,255,255,0.10)",
          strong: "rgba(255,255,255,0.12)",
        },
        // Brand accent — electric blue
        accent: {
          DEFAULT: "#3B82F6",
          light: "#60A5FA",
          glow: "rgba(59,130,246,0.25)",
        },
        // Semantic
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        muted: "#6B7280",
        subtle: "#374151",
      },
      fontFamily: {
        sans: ["System", "sans-serif"],
      },
      borderRadius: {
        glass: "16px",
        card: "20px",
      },
    },
  },
  plugins: [],
};
