export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#4b030b',
          dark: '#320207',
          light: '#6d0a15',
        },
        gold: {
          DEFAULT: '#F6AB23',
          light: '#FFD166',
          dark: '#D4890B',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
