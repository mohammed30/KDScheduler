/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        completed: '#C8C8FF',
        partComplelte: '#FFC8FF',
        assigned: '#C8FFC8',
        unAvailable: '#FFDCDC',
        // -----------------------------------------------------------------------------------------------
        slotCompleted: '#E1E1FF',
        slotPartComplelte: '#FFC8FF',
        slotAssigned: '#C8FFC8',
        slotUnAvailable: '#FFDCDC',
      },
    },
  },
  plugins: [],
};
