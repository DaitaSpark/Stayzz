import type { Config } from 'tailwindcss';

/** Design tokens from docs/08-design-system.md (+ DECISIONS D9). */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#14122B', 2: '#4A4766', 3: '#6E6A8A' },
        canvas: '#F6F5FB',
        surface: '#FFFFFF',
        line: '#E6E4F0',
        brand: { DEFAULT: '#5B4BFF', ink: '#3A2DD6', soft: '#ECEAFF' },
        night: '#1E1A4D',
        good: { DEFAULT: '#12A16B', soft: '#E3F6EE', ink: '#0A7A50' },
        bad: { DEFAULT: '#E39B12', soft: '#FDF2DC', ink: '#8A5A00' },
        ugly: { DEFAULT: '#E0435A', soft: '#FDE6EA', ink: '#C42D45' },
        neutral: '#B9B6CC',
        lit: '#FFD66B',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        display: ['32px', { lineHeight: '38px', fontWeight: '700' }],
        h1: ['24px', { lineHeight: '30px', fontWeight: '700' }],
        h2: ['20px', { lineHeight: '26px', fontWeight: '600' }],
        h3: ['17px', { lineHeight: '22px', fontWeight: '600' }],
        body: ['15px', { lineHeight: '22px' }],
        caption: ['13px', { lineHeight: '18px', fontWeight: '500' }],
        micro: ['11px', { lineHeight: '14px', fontWeight: '600', letterSpacing: '0.06em' }],
      },
      borderRadius: { btn: '14px', card: '20px', sheet: '28px', tile: '10px' },
      boxShadow: {
        card: '0 1px 2px rgba(20,18,43,.06), 0 4px 16px rgba(20,18,43,.06)',
        float: '0 8px 30px rgba(20,18,43,.18)',
      },
      maxWidth: { app: '480px' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: { shimmer: 'shimmer 1.4s infinite' },
    },
  },
  plugins: [],
} satisfies Config;
