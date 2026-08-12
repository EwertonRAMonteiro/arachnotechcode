import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0F1A0F",
        surface: "#203320",
        "surface-2": "#2A4229",
        accent: "#A8FB75",
        "accent-dim": "#72AB53",
        text: "#EEF7E6",
        muted: "#8FAE7D",
        line: "rgba(168,251,117,0.18)",
      },
      fontFamily: {
        sans: ["'Albert Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.02em",
      },
      borderRadius: {
        card: "16px",
      },
      maxWidth: {
        content: "1120px",
      },
      boxShadow: {
        glow: "0 0 40px -12px rgba(168,251,117,0.35)",
        "glow-sm": "0 0 20px -8px rgba(168,251,117,0.4)",
      },
      keyframes: {
        "pulse-node": {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "pulse-node": "pulse-node 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
