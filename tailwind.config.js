/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./app/index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // Match landing: uniform 0.25rem on buttons/boxes. `full` stays for spinners/dots/rings.
    borderRadius: {
      none: "0.25rem",
      sm: "0.25rem",
      DEFAULT: "0.25rem",
      md: "0.25rem",
      lg: "0.25rem",
      xl: "0.25rem",
      "2xl": "0.25rem",
      "3xl": "0.25rem",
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
          50: "#eff6ff",
          100: "#e0f0ff",
          200: "#b8daff",
          300: "#7dc1ff",
          500: "#2997ff",
          600: "#0071e3",
          700: "#0058b0",
          800: "#004a94",
          900: "#003d7a",
        },
      },
      fontFamily: {
        sans: [
          "Geist Sans",
          '"Pretendard"',
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        brand: ['"Geist Sans"', '"Pretendard"', "system-ui", "sans-serif"],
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
