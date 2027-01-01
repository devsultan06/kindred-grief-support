import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        inter: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      colors: {
        canvas: "#FAF7F2",
        cream: "#F4EEE4",
        sand: { DEFAULT: "#E9E0D1", dark: "#D9CDB9" },
        ink: { DEFAULT: "#23262A", soft: "#4A4F55", muted: "#767B80" },
        line: "#E7E1D6",
        sage: {
          50: "#F2F5EF",
          100: "#E4EADF",
          200: "#CBD6C2",
          300: "#ADBEA0",
          400: "#8DA27E",
          500: "#718864",
        },
        forest: {
          500: "#4C6A4B",
          600: "#3D5A3D",
          700: "#2F4A32",
          800: "#243B28",
          900: "#1B2C1F",
        },
        clay: { 100: "#F5E6DA", 500: "#B5774F", 600: "#9A6240" },
        rose: { 50: "#FBF1EF", 600: "#A4473B" },
      },
      borderRadius: { xl: "0.875rem", "2xl": "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(35,38,42,0.04), 0 8px 24px -12px rgba(35,38,42,0.10)",
        lift: "0 2px 4px rgba(35,38,42,0.04), 0 24px 48px -24px rgba(35,38,42,0.18)",
      },
      maxWidth: { content: "72rem" },
    },
  },
  plugins: [],
};
export default config;
