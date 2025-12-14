import type { Config } from 'tailwindcss'

export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                'coral-orange': {
                    DEFAULT: '#FF6B6B',
                    light: '#FF8E8E',
                    dark: '#E55555',
                },
                'teal-blue': {
                    DEFAULT: '#4ECDC4',
                    light: '#7EDDD6',
                    dark: '#3DBDB4',
                },
                'silver': {
                    DEFAULT: '#BDC3C7',
                    light: '#ECF0F1',
                    dark: '#95A5A6',
                },
            },
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out',
                'slide-in': 'slideIn 0.3s ease-out',
                'pulse-custom': 'pulse 2s infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(-10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideIn: {
                    '0%': { opacity: '0', transform: 'translateX(-20px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
            },
        },
    },
    plugins: [],
} satisfies Config
