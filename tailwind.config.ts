import type { Config } from 'tailwindcss';

/*
 * Level Up Dojo theme — "underground gym": charcoal surfaces (dark, not
 * pitch black), a single muted steel-lavender accent, muted gold for XP and
 * crimson for effort. Serious enough for anyone, manga-tinged for anime fans.
 *
 * Token names are historical (the app began as "FORGE Protocol"):
 *   forge = primary accent (steel lavender)   brass = gold accent
 * They are kept so the ~70 components using them didn't need renaming;
 * only the values changed.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#121216',
          raised: '#17171C',
        },
        surface: {
          DEFAULT: '#1C1C22',
          raised: '#24242B',
          hover: '#2C2C35',
        },
        line: {
          DEFAULT: '#33333D',
          faint: '#24242B',
        },
        ink: {
          DEFAULT: '#EDEBF2',
          muted: '#B0ADBC',
          faint: '#8A8797',
        },
        forge: {
          DEFAULT: '#9A8FE0',
          hover: '#B2A9EE',
          dim: '#25223A',
          soft: '#2F2B4A',
        },
        brass: {
          DEFAULT: '#D4A84F',
          hover: '#E2BD6C',
          dim: '#2E2615',
        },
        violet: {
          DEFAULT: '#7B6FD0',
          dim: '#221F38',
        },
        aqua: {
          DEFAULT: '#6CB4D9',
          dim: '#142531',
        },
        ok: {
          DEFAULT: '#5BBF85',
          dim: '#15281E',
        },
        danger: {
          DEFAULT: '#E0525E',
          dim: '#33161B',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xs: '3px',
        sm: '5px',
        md: '8px',
        lg: '10px',
        xl: '12px',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #9A8FE0 0%, #5E54A8 100%)',
        'gold-gradient': 'linear-gradient(135deg, #E2BD6C 0%, #B8862F 100%)',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 10px 30px -16px rgba(0,0,0,0.75)',
        raised: '0 18px 44px -18px rgba(0,0,0,0.8)',
        glow: '0 0 0 1px rgba(154,143,224,0.28), 0 8px 24px -10px rgba(154,143,224,0.35)',
        'glow-violet': '0 0 0 1px rgba(123,111,208,0.3), 0 8px 26px -10px rgba(123,111,208,0.4)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          // `none` (not translateY(0)): with fill-mode `both` the final frame sticks, and any
          // lingering transform would trap position:fixed children inside the page column.
          '100%': { opacity: '1', transform: 'none' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        ember: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        confetti: {
          '0%': { transform: 'translate3d(0, 0, 0) rotate(0deg)', opacity: '1' },
          '100%': {
            transform: 'translate3d(var(--confetti-drift, 0px), 105vh, 0) rotate(var(--confetti-rotate, 720deg))',
            opacity: '0.9',
          },
        },
        pulseRing: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.04)', opacity: '0.85' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        // Coach animations
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.025)' },
        },
        hype: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.025)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-1.5px)' },
          '40%, 80%': { transform: 'translateX(1.5px)' },
        },
        auraPulse: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.6' },
        },
        pop: {
          '0%': { transform: 'translateY(4px)', opacity: '0' },
          '100%': { transform: 'none', opacity: '1' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.35s ease both',
        scaleIn: 'scaleIn 0.2s ease both',
        shimmer: 'shimmer 1.6s linear infinite',
        ember: 'ember 2.4s ease-in-out infinite',
        confetti: 'confetti 3s cubic-bezier(0.2, 0.6, 0.4, 1) forwards',
        pulseRing: 'pulseRing 1s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        breathe: 'breathe 3.2s ease-in-out infinite',
        hype: 'hype 2.4s ease-in-out infinite',
        shake: 'shake 0.35s ease-in-out infinite',
        auraPulse: 'auraPulse 4s ease-in-out infinite',
        pop: 'pop 0.25s ease-out both',
        spinSlow: 'spinSlow 40s linear infinite',
        slideUp: 'slideUp 0.4s ease both',
      },
    },
  },
  plugins: [],
};

export default config;
