/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
        display: ['Cabinet Grotesk', 'Geist', 'sans-serif'],
      },
      colors: {
        surface: {
          0: '#0a0a0f',
          1: '#0f0f1a',
          2: '#141421',
          3: '#1a1a2e',
          4: '#1f1f38',
        },
        accent: {
          DEFAULT: '#6c63ff',
          hover: '#7c74ff',
          muted: '#6c63ff33',
          glow: '#6c63ff22',
        },
        jade: '#00d9a3',
        ember: '#ff6b6b',
        amber: '#ffa94d',
        frost: '#7ec8e3',
        text: {
          primary: '#f0f0ff',
          secondary: '#9898b8',
          muted: '#5a5a7a',
          ghost: '#3a3a5a',
        },
      },
      boxShadow: {
        'glow': '0 0 20px rgba(108, 99, 255, 0.15)',
        'glow-lg': '0 0 40px rgba(108, 99, 255, 0.2)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'elevated': '0 8px 32px rgba(0,0,0,0.5)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease',
        'slide-up': 'slideUp 0.3s ease',
        'scale-in': 'scaleIn 0.2s ease',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(0.95)' }, to: { opacity: 1, transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
