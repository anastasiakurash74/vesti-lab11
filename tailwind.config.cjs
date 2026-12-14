/** Та сама тема для IntelliSense у VS Code та форматування Prettier */
module.exports = {
  content: ['./index.html', './Pick-Element-demo.html', './js/**/*.js', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        wine: {
          DEFAULT: '#6b1e2e',
          dark: '#561726',
          deep: '#4e1422'
        },
        gold: '#c9a46a',
        cream: '#f7f1e8',
        linen: '#eadbc8',
        surface: '#fffdf9',
        ink: '#2b1b1f',
        muted: '#6b5a5e',
        line: '#8f7c74',
        rule: '#e2d6c6',
        success: '#2e7049',
        warning: '#8f5200',
        warnbg: '#fff3e0'
      },
      fontFamily: {
        display: [
          'Playfair Display',
          'Georgia',
          'serif'
        ],
        sans: [
          'Inter',
          'Arial',
          'Helvetica',
          'sans-serif'
        ]
      },
      boxShadow: {
        ambient: '0 8px 24px rgba(43,27,31,0.10)'
      },
      maxWidth: {
        container: '1200px'
      }
    }
  },
};
