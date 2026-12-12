/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        apple: {
          blue: '#0066CC',
          sky: '#2997FF',
          green: '#34C759',
          red: '#FF3B30',
          orange: '#FF9500',
          indigo: '#5856D6',
        },
      },
    },
  },
  plugins: [],
};
