import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        surface: '#0c0c0d',
        'surface-2': '#141416',
        rs: {
          red: '#E11D24',
          'red-dark': '#B9141A',
          silver: '#B8B8C0',
        },
      },
      fontFamily: {
        display: ['var(--font-michroma)', 'var(--font-inter)', 'sans-serif'],
        watermark: ['var(--font-barlow-condensed)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

export default config;
