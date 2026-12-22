/** A colour held in a CSS variable as "r g b", so that opacity classes work */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: { DEFAULT: token('surface'), 2: token('surface-2'), 3: token('surface-3') },
        border: { DEFAULT: token('border'), strong: token('border-strong') },
        fg: token('fg'),
        muted: token('muted'),
        subtle: token('subtle'),
        // DEFAULT fills buttons and marks (black text on it); ink is the readable accent for text
        brand: { DEFAULT: token('brand'), strong: token('brand-strong'), ink: token('brand-ink') },
        success: token('success'),
        danger: token('danger'),
        info: token('info'),
        accent: token('accent'),
        amber: { DEFAULT: token('brand'), dark: token('brand-strong') },
      },
      fontFamily: {
        sans: ['Inter Variable', 'system-ui', 'sans-serif'],
        heading: ['Barlow Condensed', 'Arial Narrow', 'sans-serif'],
        // Printed bills and job sheets are laid out around this face
        print: ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / 0.06), 0 1px 3px rgb(0 0 0 / 0.04)',
        pop: '0 10px 30px -10px rgb(0 0 0 / 0.35), 0 4px 10px -6px rgb(0 0 0 / 0.2)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'rise-in': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { 'fade-in': 'fade-in 0.15s ease-out', 'rise-in': 'rise-in 0.2s ease-out' },
    },
  },
  plugins: [],
};
