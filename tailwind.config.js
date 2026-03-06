/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		"./app/**/*.{js,ts,jsx,tsx}",
		"./components/**/*.{js,ts,jsx,tsx}",
	],
	theme: {
		extend: {
			fontFamily: {
				display: ['"Chakra Petch"', "sans-serif"],
				body: ['"DM Sans"', "sans-serif"],
			},
		},
	},
	plugins: [],
};