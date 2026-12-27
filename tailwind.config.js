/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: { colors: { ivory: '#F8F5EF', beige: '#EDE5D8', cream: '#FFFDF9', olive: '#59634B', espresso: '#302A25', taupe: '#756B60', terracotta: '#B87558', sand: '#DED5C7' }, fontFamily: { sans: ['DM Sans', 'sans-serif'], serif: ['Lora', 'serif'] } } },
  plugins: [],
}