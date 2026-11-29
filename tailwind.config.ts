import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "#000000",
        "primary-dark-red": "#8B0000",
        "secondary-dark-red": "#4A0000",
        "accent-red": "#FF0000",
        text: "#FFFFFF",
      },
    },
  },
  plugins: [],
};

export default config;
