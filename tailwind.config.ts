import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // StoreKit AI app chrome tokens (extracted from 01–08 design PNGs)
        app: {
          bg: '#FAF7F2',
          sand: '#F3EFE6',
          surface: '#FFFFFF',
          border: '#E5DFD5',
          ink: '#1C1917',
          muted: '#6B655D',
          subtle: '#8C857B',
          primary: '#145E48',
          'primary-hover': '#0F4C3A',
          'primary-soft': '#E8F3EE',
          accent: '#C96A2E',
        },
        // Storefront theme tokens
        warm: {
          bg: '#FAF5EE',
          hero: '#EAD0AA',
          'hero-orb': '#DFBC8C',
          primary: '#B84A26',
          'primary-hover': '#9E3D1E',
          badge: '#F5E8D8',
          'badge-ink': '#8F4A23',
          border: '#EAE1D5',
        },
        minimal: {
          bg: '#F7F7F7',
          hero: '#E8E8E6',
          'hero-orb': '#DCDCD8',
          primary: '#111111',
          'primary-hover': '#262626',
          badge: '#EFEFEF',
          'badge-ink': '#333333',
          border: '#E5E5E5',
        },
        bold: {
          bg: '#141236',
          card: '#1F1D4D',
          hero: '#FF5F87',
          'hero-orb': '#FFE14D',
          primary: '#FFE14D',
          'primary-hover': '#FFD61A',
          badge: '#FF6B93',
          'badge-ink': '#141236',
          border: '#35326B',
          muted: '#A5A2CE',
        },
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      borderRadius: {
        card: '1rem',
        pill: '9999px',
        btn: '0.875rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 25, 23, 0.04)',
        sheet: '0 -6px 24px rgba(28, 25, 23, 0.08)',
      },
    },
  },
  plugins: [],
}

export default config
