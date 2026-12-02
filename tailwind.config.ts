import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        'light-bg': '#F5F5F5',      // Soft off-white
        'light-surface': '#FFFFFF', // Pure white for cards
        'light-text': '#111111',    // Almost black
        'light-muted': '#6B7280',   // Gray for secondary text
        'brand-accent': '#FF4D4D',  // Vibrant coral red
      },
      fontFamily: {
        syne: ["var(--font-syne)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
