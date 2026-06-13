/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink:    '#1C2541',   // deep navy — headings, primary text
        paper:  '#F7F4ED',   // warm paper background
        gold:   '#C8932B',   // academic gold — accents, seals, honors
        forest: '#2F5D50',   // success / paid / approved
        rose:   '#B5483D',   // alerts / overdue / rejected
        slate:  {
          DEFAULT: '#6B7280',
          50:  '#F8F8F7',
          100: '#EFEEEA',
          200: '#E4DFD3',  // hairline borders
          300: '#D1CCC0',
          400: '#A8A296',
          500: '#6B7280',
          600: '#54514A',
          700: '#3D3B36',
        },
        navy: {
          50:  '#EEF1F8',
          100: '#D7DDED',
          400: '#5A6C99',
          500: '#3A4C7A',
          600: '#2A3A60',
          700: '#1C2541',
          800: '#141A30',
          900: '#0D1120',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        arabic:  ['var(--font-arabic)', 'Tahoma', 'sans-serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        seal: '6px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,37,65,0.04), 0 4px 16px rgba(28,37,65,0.04)',
        lift: '0 8px 24px rgba(28,37,65,0.10)',
      },
      backgroundImage: {
        'paper-texture': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        stamp: {
          '0%':   { opacity: '0', transform: 'scale(1.4) rotate(-8deg)' },
          '60%':  { opacity: '1', transform: 'scale(0.96) rotate(-3deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-3deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
        stamp: 'stamp 0.35s cubic-bezier(.2,.8,.3,1.2) both',
      },
    },
  },
  plugins: [],
};
