/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // A few class names (e.g. TransactionItem's `hover:${classes.bg}`) are
  // built dynamically, so Tailwind's static scanner can't always see the
  // exact combination. Safelisting the color families used in the app
  // keeps those classes in the generated CSS.
  safelist: [
    {
      pattern:
        /^(bg|text|border|ring)-(teal|cyan|orange|amber|yellow|green|emerald|blue|purple|red|gray)-(50|100|200|300|400|500|600|700|800|900)$/,
      variants: ['hover', 'focus', 'group-hover'],
    },
  ],
  theme: {
    extend: {
      fontFamily: {
        lobster: ['"Lobster"', 'cursive'],
      },
    },
  },
  plugins: [],
};
