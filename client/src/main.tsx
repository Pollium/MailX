import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { initTheme } from '@/shared/utils/theme';
import '@/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('No se encontró el elemento #root');
}

initTheme();

createRoot(rootElement).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
