import type { Config } from 'tailwindcss'

/**
 * Tailwind config consumes CSS custom properties from tokens.css.
 * This means: change a token → all utility classes update.
 * Never hardcode a hex value or font name in a component class.
 */
const config: Config = {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: 'var(--color-navy)',
        'navy-dark': 'var(--color-navy-dark)',
        flame: 'var(--color-flame)',
        'flame-core': 'var(--color-flame-core)',
        'bg-light': 'var(--color-bg-light)',
        'bg-soft': 'var(--color-bg-soft)',
        'surface-light': 'var(--color-surface-light)',
        'text-primary': 'var(--color-text-primary)',
        'text-muted': 'var(--color-text-muted)',
        'bg-dark': 'var(--color-bg-dark)',
        'surface-dark': 'var(--color-surface-dark)',
        'text-on-dark': 'var(--color-text-on-dark)',
        'text-muted-dark': 'var(--color-text-muted-dark)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        danger: 'var(--color-danger)'
      },
      fontFamily: {
        brand: ['Oswald', 'sans-serif'],
        heading: ['Montserrat', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        scripture: ['Lora', 'serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)'
      },
      boxShadow: {
        flame: 'var(--shadow-flame)',
        navy: 'var(--shadow-navy)'
      }
    }
  },
  plugins: []
}

export default config
