/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1E40AF",
        secondary: "#10B981",
        accent: "#F59E0B"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      },
      boxShadow: {
        civic: "0 10px 30px -10px rgba(30, 64, 175, 0.22)"
      }
    }
  },
  plugins: []
};
