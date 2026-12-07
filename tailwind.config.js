/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./app/index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // Square-cornered UI. `full` stays round for spinners, dots, and progress rings only.
    borderRadius: {
      none: "0",
      sm: "0",
      DEFAULT: "0",
      md: "0",
      lg: "0",
      xl: "0",
      "2xl": "0",
      "3xl": "0",
      full: "9999px",
    },
    extend: {
      colors: {
        ink: {
          50: "#f7f7f8",
          100: "#eeeef1",
          200: "#d9d9df",
          300: "#b5b5c0",
          400: "#86868f",
          500: "#5e5e68",
          600: "#42424a",
          700: "#2f2f35",
          800: "#1f1f24",
          900: "#121216",
        },
        accent: {
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        },
      },
      fontFamily: {
        sans: [
          "Geist Sans",
          '"Noto Sans KR"',
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        brand: ['"Geist Sans"', '"Noto Sans KR"', "system-ui", "sans-serif"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
