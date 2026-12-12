import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        industrial: {
          dark: "#102132",
          slate: "#20384c",
          steel: "#526a7d",
          mist: "#aab7c3",
          light: "#cad5dd",
        },
        accent: {
          DEFAULT: "#d4ac81",
          hover: "#e3c7a7",
        },
      },
      fontFamily: {
        sans: ["system-ui", "sans-serif"],
      },
      backgroundImage: {
        "industrial-gradient":
          "linear-gradient(135deg, #102132 0%, #20384c 50%, #102132 100%)",
        "metal-texture":
          "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.37)",
        industrial: "0 4px 24px rgba(15, 23, 42, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
