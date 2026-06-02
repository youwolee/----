import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0a0b0f",
          900: "#0f111a",
          800: "#151a26",
          200: "#d8dbe6",
          100: "#eef0f6"
        }
      }
    }
  },
  plugins: []
} satisfies Config;

