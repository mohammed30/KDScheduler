/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        completed: '#C8C8FF',
        partComplelte: '#FFCFFF',
        assigned: '#C8FFC8',
        unAvailable: '#FFDCDC',
        meeting: '#D0E1F2',
        meeting_COSMETIC: '#D2D2DC',
        sickAndHoliday: '#E6E6FF',
        siteVisit: '#D2D2DC',
        snag: '#e4f779',
        cosmeticCare: '#97cafc',
        // -----------------------------------------------------------------------------------------------
        rowColorInUpdatePopup: '#C8C8FF',
        slotCompleted: '#E1E1FF',
        slotPartComplelte: '#FFC8FF',
        slotUnAvailable: '#FFDCDC',
      },
    },
  },
  plugins: [],
};
