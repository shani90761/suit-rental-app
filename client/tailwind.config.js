/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary - כחול-אפור מלכותי
        primary: {
          DEFAULT: '#1E293B',
          light: '#334155',
          dark: '#0F172A',
        },
        // Accent - זהב
        accent: {
          DEFAULT: '#D4AF37',
          light: '#E5C158',
          dark: '#B8941F',
        },
        // Secondary
        secondary: '#64748B',
        // Background
        background: '#F8FAFC',
        surface: '#FFFFFF',
        // Status
        success: '#059669',
        warning: '#D97706',
        error: '#DC2626',
        info: '#0891B2',
      },
      fontFamily: {
        hebrew: ['Heebo', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
