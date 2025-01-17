/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        status: {
          completed: '#C8C8FF',
          partComplete: '#FFCFFF',
          assigned: '#9dfa9d',
          assignedSnag: '#9bcc9b',
          unavailable: '#FFDCDC',
          meeting: '#D0E1F2',
          meetingCosmetic: '#D2D2DC',
          sickAndHoliday: '#E6E6FF',
          siteVisit: '#D2D2DC',
          unAssigned: '#faf4b4',
          snagAppointment: '#e9e9ff',
          cosmeticCare: '#D7E5F2',
          confirmed: '#66c966',
          confirmedSnag: '#65f065',
          default: '#85b7f2',
          ghost: '#060806',
        },
        slot: {
          completed: '#E1E1FF',
          partComplete: '#FFC8FF',
          unavailable: '#FFDCDC',
        },
        popup: {
          rowColorInUpdate: '#C8C8FF',
          rowColorForOutstanding: '#ffdcdc',
        },
      },
    },
  },
  plugins: [],
};
