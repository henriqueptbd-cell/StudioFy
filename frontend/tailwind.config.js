/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                tenant: {
                    primary: 'var(--primary-color, #15803d)',
                    secondary: 'var(--secondary-color, #1e293b)',
                },
            },
            // Escala de texto pensada para uso no celular: nenhum texto abaixo
            // de 12px e leitura confortável para quem não é técnico.
            fontSize: {
                xxs: ['0.75rem', { lineHeight: '1.05rem' }],
                xs: ['0.8125rem', { lineHeight: '1.15rem' }],
                sm: ['0.9375rem', { lineHeight: '1.4rem' }],
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
