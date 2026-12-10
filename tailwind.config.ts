import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: 'var(--bw-brand)',
          bright: 'var(--bw-brand-bright)',
          dash: 'var(--bw-brand-dash)',
          hover: 'var(--bw-brand-hover)',
          tint: 'var(--bw-brand-tint)',
          'tint-soft': 'var(--bw-brand-tint-soft)',
          border: 'var(--bw-brand-border)',
        },
        ink: {
          DEFAULT: 'var(--bw-ink)',
          dash: 'var(--bw-ink-dash)',
          auth: 'var(--bw-ink-auth)',
          404: 'var(--bw-ink-404)',
          secondary: 'var(--bw-ink-secondary)',
          muted: 'var(--bw-ink-muted)',
          'dash-muted': 'var(--bw-ink-dash-muted)',
        },
        surface: {
          DEFAULT: 'var(--bw-surface)',
          landing: 'var(--bw-bg-landing)',
          dash: 'var(--bw-bg-dash)',
          panel: 'var(--bw-bg-panel)',
          404: 'var(--bw-bg-404)',
          footer: 'var(--bw-bg-footer)',
        },
        border: {
          subtle: 'var(--bw-border-subtle)',
          dash: 'var(--bw-border-dash)',
          soft: 'var(--bw-border-soft)',
        },
        status: {
          success: 'var(--bw-success)',
          'success-bg': 'var(--bw-success-bg)',
          danger: 'var(--bw-danger)',
          'danger-bg': 'var(--bw-danger-bg)',
        },
      },
      fontFamily: {
        display: ['var(--bw-font-display)'],
        sans: ['var(--bw-font-sans)'],
        jakarta: ['var(--bw-font-jakarta)'],
        inter: ['var(--bw-font-inter)'],
      },
      borderRadius: {
        sm: 'var(--bw-radius-sm)',
        md: 'var(--bw-radius-md)',
        lg: 'var(--bw-radius-lg)',
        xl: 'var(--bw-radius-xl)',
        '2xl': 'var(--bw-radius-2xl)',
      },
      boxShadow: {
        'bw-card': 'var(--bw-shadow-card)',
        'bw-soft': 'var(--bw-shadow-soft)',
        'bw-auth': 'var(--bw-shadow-auth)',
        'bw-float': 'var(--bw-shadow-float)',
      },
    },
  },
  plugins: [],
}

export default config
