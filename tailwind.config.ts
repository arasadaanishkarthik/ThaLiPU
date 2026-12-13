import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#F5EFE6", card: "#FBF8F2", deep: "#EDE4D6", edge: "#DDD3C5" },
        ink: { DEFAULT: "#1F1B16", soft: "#4E463D", faint: "#81776A" },
        terracotta: { DEFAULT: "#C65D3B", deep: "#A84A2C" },
        saffron: { DEFAULT: "#D9A441", soft: "#EBCB8B" },
        olive: { DEFAULT: "#6B7B3A" },
        divider: "#DDD3C5",
        hairline: "#DDD3C5",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
        mono: ["var(--font-dm-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: { label: "0.18em" },
      transitionTimingFunction: { calm: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
export default config;
