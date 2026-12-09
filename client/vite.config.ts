import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readableConfig } from '@pollium/readable-react/app/vite';

export default readableConfig({
    base: '/admin/',
    plugins: [react({ babel: { plugins: ['babel-plugin-react-compiler'] } }), tailwindcss()]
}, { api: process.env.ADMIN_URL ?? 'http://localhost:8080', apiPrefix: '/api' });
