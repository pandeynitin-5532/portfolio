export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f3eee5',
        ink: '#11100e',
        accent: '#e54325',
      },
      fontFamily: {
        sans: ['Geist Variable', 'Geist', 'system-ui', 'sans-serif'],
        serif: ['Fraunces Variable', 'Fraunces', 'Georgia', 'serif'],
        mono: ['Geist Mono Variable', 'Geist Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
