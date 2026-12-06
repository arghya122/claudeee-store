/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FAF9F7',
          100: '#F4F2ED',
          200: '#EFECE6',
          300: '#E5E0D7',
          400: '#D1C9BC',
        },
        ink: {
          900: '#121211',
          800: '#1F1F1D',
          700: '#343330',
          600: '#4A4844',
          500: '#64625D',
          400: '#8A8781',
        },
        terracotta: {
          DEFAULT: '#B83B2A',
          dark: '#962E20',
          light: '#FDF2F0',
        },
        forest: {
          DEFAULT: '#2B4638',
          light: '#EEF4F0',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        brand: '-0.04em',
      },
    },
  },
  plugins: [],
};
