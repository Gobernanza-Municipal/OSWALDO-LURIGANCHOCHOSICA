/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './frontend/*.html',
    './frontend/partials/*.html',
    './frontend/src/**/*.js',
    './packages/shared/src/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        bosque: '#1F5216',
        territorio: '#2E741E',
        'territorio-light': '#97D13F',
        oro: '#6AB023',
        'oro-light': '#A4DC4A',
        ink: '#1B2E17',
        muted: '#4D614A',
        mist: '#F4FAEC'
      },
      fontFamily: {
        display: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['Poppins', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 12px 32px -12px rgba(31, 82, 22, .22)',
        card: '0 4px 22px -4px rgba(31, 82, 22, .09)'
      }
    }
  },
  plugins: []
};
