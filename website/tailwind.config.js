/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="light"]'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface2)',
        accent: 'var(--accent)', accent2: 'var(--accent2)', muted: 'var(--muted)',
        line: 'var(--line)', fg: 'var(--fg)',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { glow: '0 0 24px var(--accent-glow)' },
    },
  },
  plugins: [],
};
