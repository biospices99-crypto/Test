import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          base: '#102B35',
          raised: '#163844',
          lab: '#205B55',
        },
        gold: {
          DEFAULT: '#D4B779',
          soft: '#E4CFA0',
        },
        ink: {
          primary: '#F5F0E4',
          muted: '#B8C7C4',
          onLight: '#102B35',
        },
        feedback: {
          ok: '#34D399',
          error: '#F87171',
        },
        base: {
          A: '#E69F00',
          T: '#56B4E9',
          C: '#F0E442',
          G: '#CC79A7',
          U: '#19B388',
        },
      },
      fontFamily: {
        en: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        ar: ['Tajawal', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      minHeight: { touch: '3rem' },
      minWidth: { touch: '3rem' },
      borderRadius: { card: '1.25rem' },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'helix-scroll': {
          from: { transform: 'translateY(0)' },
          to: { transform: 'translateY(var(--helix-period))' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 400ms ease-out both',
        'helix-scroll': 'helix-scroll 6s linear infinite',
        shake: 'shake 400ms ease-in-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
