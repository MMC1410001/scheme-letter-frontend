/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#1DB874',
          'green-dark': '#17A362',
          'green-light': '#E8F8F2',
          yellow: '#F5B800',
          'yellow-light': '#FFF8E1',
          orange: '#E8540A',
          'orange-light': '#FEF0E8',
          purple: '#111111',
          'purple-light': '#F5F5F5',
          black: '#111111',
          gray: '#F5F5F5',
          'gray-2': '#EBEBEB',
          'gray-3': '#D4D4D4',
          'gray-4': '#9A9A9A',
          'gray-5': '#6B6B6B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'fade-in-slow': 'fadeIn 0.6s ease-in-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'dot-bounce-1': 'dotBounce 1.2s ease-in-out infinite 0s',
        'dot-bounce-2': 'dotBounce 1.2s ease-in-out infinite 0.2s',
        'dot-bounce-3': 'dotBounce 1.2s ease-in-out infinite 0.4s',
        'dot-bounce-4': 'dotBounce 1.2s ease-in-out infinite 0.6s',
        'splash-fade': 'splashFade 0.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { '0%': { opacity: '0', transform: 'translateX(100%)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        pulseSoft: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
        dotBounce: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: '0.4' },
          '40%': { transform: 'scale(1.2)', opacity: '1' },
        },
        splashFade: { '0%': { opacity: '1' }, '100%': { opacity: '0', pointerEvents: 'none' } },
      },
    },
  },
  plugins: [],
};
