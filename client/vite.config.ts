import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    base: '/admin/',
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@/shared': path.resolve(__dirname, './src/shared/index.ts'),
        },
    },
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: process.env.ADMIN_URL ?? 'http://localhost:8080',
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
    },
});
