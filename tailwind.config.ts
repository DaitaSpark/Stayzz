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
        // Layered "3D" depth: a top highlight, a tight contact shadow and a soft tinted ambient shadow.
        card: 'inset 0 1px 0 rgba(255,255,255,.9), 0 0 0 1px rgba(91,75,255,.06), 0 1px 2px rgba(20,18,43,.06), 0 8px 20px -6px rgba(58,45,214,.16), 0 22px 40px -18px rgba(58,45,214,.22)',
        lift: 'inset 0 1px 0 rgba(255,255,255,.9), 0 0 0 1px rgba(91,75,255,.10), 0 2px 4px rgba(20,18,43,.06), 0 16px 32px -8px rgba(58,45,214,.26), 0 32px 56px -24px rgba(58,45,214,.32)',
        float: '0 1px 0 rgba(255,255,255,.25) inset, 0 12px 28px -6px rgba(20,18,43,.30), 0 30px 60px -20px rgba(58,45,214,.40)',
        // Buttons / chips: glossy top edge + darker bottom lip = raised key.
        raised: 'inset 0 1px 0 rgba(255,255,255,.35), inset 0 -3px 0 rgba(0,0,0,.18), 0 8px 18px -6px rgba(58,45,214,.55)',
        'raised-sm': 'inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.16), 0 3px 8px -2px rgba(20,18,43,.28)',
        key: 'inset 0 1px 0 #fff, inset 0 -2px 0 rgba(20,18,43,.07), 0 1px 2px rgba(20,18,43,.08), 0 4px 10px -4px rgba(58,45,214,.18)',
        pressed: 'inset 0 2px 5px rgba(0,0,0,.22)',
        sunken: 'inset 0 2px 4px rgba(20,18,43,.08), inset 0 0 0 1px rgba(20,18,43,.05)',
        glow: '0 0 0 1px rgba(255,255,255,.5) inset, 0 10px 30px -4px rgba(91,75,255,.65), 0 0 0 6px rgba(91,75,255,.12)',
      },
      backgroundImage: {
        'brand-grad': 'linear-gradient(135deg, #6556FF 0%, #5B4BFF 40%, #3A2DD6 100%)',
        'good-grad': 'linear-gradient(160deg, #0A7A50 0%, #086A45 60%, #065A3A 100%)',
        'bad-grad': 'linear-gradient(160deg, #F4B740 0%, #E9A522 55%, #E39B12 100%)',
        'ugly-grad': 'linear-gradient(160deg, #C42D45 0%, #B02640 60%, #9C1C33 100%)',
        'night-grad': 'linear-gradient(160deg, #2B2470 0%, #1E1A4D 55%, #120F33 100%)',
        'surface-grad': 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FF 100%)',
        sheen: 'linear-gradient(180deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 50%)',
      },
      maxWidth: { app: '480px' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        aurora: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(4%,-3%,0) scale(1.08)' } },
        pulseglow: { '0%,100%': { boxShadow: '0 0 0 0 rgba(91,75,255,.45)' }, '50%': { boxShadow: '0 0 0 10px rgba(91,75,255,0)' } },
      },
      animation: { shimmer: 'shimmer 1.4s infinite', aurora: 'aurora 18s ease-in-out infinite', pulseglow: 'pulseglow 2.6s ease-in-out infinite' },
    },
  },
  plugins: [],
} satisfies Config;
