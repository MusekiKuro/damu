import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        damu: {
          ink: "#172033",
          muted: "#64748b",
          violet: "#6d5dfc",
          sky: "#37a2ff",
          mint: "#20c997",
          amber: "#f5a524",
          paper: "#f8fafc"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 32, 51, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
