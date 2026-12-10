export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0D',
        crimsonDark: '#120608',
        crimsonBright: '#E11D48',
        crimsonDeep: '#991B1B'
      },
      boxShadow: {
        crimsonGlow: '0 0 20px rgba(225, 29, 72, 0.45)',
        crimsonBorder: '0 0 12px rgba(225, 29, 72, 0.25)'
      }
    }
  },
  plugins: []
};