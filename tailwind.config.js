/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0B6E4F',
          dark: '#085A41',
          light: '#0F8A63',
          50: '#E6F5F0',
          100: '#C2E6D9',
          200: '#9AD6C1',
          300: '#72C6A9',
          400: '#4AB691',
          500: '#0B6E4F',
          600: '#085A41',
          700: '#064633',
          800: '#043225',
          900: '#021E16',
        },
        accent: {
          DEFAULT: '#F4B400',
          dark: '#D99A00',
          light: '#FFC933',
          50: '#FFF8E6',
          100: '#FFEFBF',
          200: '#FFE699',
          300: '#FFDD73',
          400: '#FFD44D',
          500: '#F4B400',
          600: '#D99A00',
          700: '#B37F00',
          800: '#8C6400',
          900: '#664900',
        },
        background: {
          light: '#F8FAF9',
          dark: '#0F1412',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 40px -10px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [],
}
