import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: { light: "#315EEA", dark: "#7290FF" },
        mint: { light: "#0F766E", dark: "#54C2A8" },
        violetx: { light: "#7557C8", dark: "#B69AFF" },
      },
    },
  },
  plugins: [],
};

export default config;
