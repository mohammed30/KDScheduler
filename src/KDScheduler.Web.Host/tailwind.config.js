/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        // General Status Colors
        status: {
          completed: '#C8C8FF',
          partComplete: '#FFCFFF',
          assigned: '#C8FFC8',
          unavailable: '#FFDCDC',
          meeting: '#D0E1F2',
          meetingCosmetic: '#D2D2DC',
          sickAndHoliday: '#E6E6FF',
          siteVisit: '#D2D2DC',
          snag: '#F0E88D',
          cosmeticCare: '#D7E5F2',
        },
        // Slot-Specific Colors
        slot: {
          completed: '#E1E1FF',
          partComplete: '#FFC8FF',
          unavailable: '#FFDCDC',
        },
        // Popup Colors
        popup: {
          rowColorInUpdate: '#C8C8FF',
        },
      },
    },
  },
  plugins: [],
};
