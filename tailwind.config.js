module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        peacock: { DEFAULT: "#0f4c4f", dark: "#0a3638", light: "#e4efee" },
        gold: { DEFAULT: "#b98a2e", light: "#f3e6c8" },
        ink: "#1d1b19",
        paper: "#fbfaf7",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
