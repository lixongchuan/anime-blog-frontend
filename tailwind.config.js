/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FDFBF7',
        sakura: '#FFB7C5',
        lavender: '#E6E6FA',
        'ink-main': '#2C3E50',
        'ink-light': '#4A4A4A',
      },
      fontFamily: {
        sans: ['"LXGW WenKai TC"', '"Nunito"', '"Quicksand"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'sakura-soft': '0 10px 30px rgba(255, 183, 197, 0.2)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      borderRadius: {
        'soft': '12px',
        'softer': '16px',
      },
      // 👇 深度思考：魔改 typography 插件的默认样式，拒绝工业黑白
      typography: (theme) => ({
        sakura: {
          css: {
            '--tw-prose-body': theme('colors.ink-main'),
            '--tw-prose-headings': theme('colors.ink-main'),
            '--tw-prose-links': theme('colors.sakura'),
            '--tw-prose-bold': theme('colors.ink-main'),
            '--tw-prose-quotes': theme('colors.ink-light'),
            '--tw-prose-quote-borders': theme('colors.sakura'),
            '--tw-prose-code': theme('colors.sakura'),
            '--tw-prose-pre-bg': '#2E3440', // Nord 主题极暗蓝灰背景，超柔和
            '--tw-prose-pre-code': '#D8DEE9',
            'a': {
              textDecoration: 'none',
              fontWeight: 'bold',
              borderBottom: `2px dashed ${theme('colors.sakura')}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                color: theme('colors.lavender'),
                borderColor: theme('colors.lavender'),
              },
            },
            'img': {
              borderRadius: theme('borderRadius.soft'),
              boxShadow: theme('boxShadow.sakura-soft'),
              cursor: 'zoom-in', // 提示用户图片可放大
            }
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'), // 引入排版插件
  ],
}