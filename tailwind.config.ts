import type { Config } from 'tailwindcss';

export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        accent: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        status: {
          pending: {
            bg: '#fef3c7',
            text: '#92400e',
            border: '#fde68a',
          },
          progress: {
            bg: '#dbeafe',
            text: '#1e40af',
            border: '#bfdbfe',
          },
          approved: {
            bg: '#dcfce7',
            text: '#166534',
            border: '#bbf7d0',
          },
          rejected: {
            bg: '#fee2e2',
            text: '#991b1b',
            border: '#fca5a5',
          },
          completed: {
            bg: '#f1f5f9',
            text: '#334155',
            border: '#e2e8f0',
          },
        },
      },
      boxShadow: {
        card: '0 10px 15px -3px rgba(0,0,0,0.07), 0 4px 6px -2px rgba(0,0,0,0.05)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
} satisfies Config;

