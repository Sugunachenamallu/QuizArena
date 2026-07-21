/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#090a0f',
        darkSurface: 'rgba(15, 23, 42, 0.45)', // Sleek semi-transparent dark slate
        glassBorder: 'rgba(255, 255, 255, 0.08)',
        primary: {
          light: '#a78bfa', // purple-400
          DEFAULT: '#8b5cf6', // purple-600
          dark: '#6d28d9', // purple-700
        },
        secondary: {
          light: '#22d3ee', // cyan-400
          DEFAULT: '#06b6d4', // cyan-600
          dark: '#0891b2', // cyan-700
        },
        accent: {
          pink: '#ec4899',
          gold: '#fbbf24',
          emerald: '#10b981'
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-highlight': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.1)',
        'neon-primary': '0 0 15px rgba(139, 92, 246, 0.5)',
        'neon-secondary': '0 0 15px rgba(6, 182, 212, 0.5)',
      }
    },
  },
  plugins: [],
}
