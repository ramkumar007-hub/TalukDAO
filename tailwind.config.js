/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2B124C",
        "primary-dark": "#190019",
        secondary: "#522B5B",
        "secondary-dark": "#2B124C",
        accent: "#854F6C",
        palette: {
          darkest: "#190019",
          dark: "#2B124C",
          mid: "#522B5B",
          muted: "#854F6C",
          soft: "#DFB6B2",
          light: "#FBE4D8"
        },
        ui: {
          orange: "#2B124C",
          blue: "#522B5B",
          dark: "#190019",
          "dark-2": "#2B124C",
          "dark-3": "#522B5B",
          base: "#FBE4D8",
          "base-2": "#DFB6B2",
          "base-3": "#f5ddd6",
          text: "#190019",
          "text-muted": "#854F6C",
          border: "#DFB6B2",
          upvote: "#2B124C",
          downvote: "#522B5B",
          gold: "#854F6C"
        }
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "Inter", "sans-serif"]
      },
      boxShadow: {
        card: "0 1px 3px rgba(25,0,25,0.10), 0 1px 2px rgba(25,0,25,0.06)",
        "card-hover": "0 4px 16px rgba(43,18,76,0.18)"
      },
      borderRadius: {
        card: "4px"
      }
    }
  },
  plugins: []
};

