import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { canvas: '#09090B', panel: '#18181B', line: '#27272A', muted: '#A1A1AA', accent: 'var(--accent-color)' }, fontFamily: { sans: ['Inter', 'sans-serif'] } } }, plugins: [] } satisfies Config;
