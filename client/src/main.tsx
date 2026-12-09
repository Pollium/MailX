import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { configureApi } from '@/app/api';
import { App } from '@/app/App';
import { initAppearance } from '@/shared/store/appearance';
import { initTheme } from '@/shared/utils/theme';
import '@/index.css';

const root = document.getElementById('root');
if(root === null) throw new Error('Missing #root');

configureApi();
initTheme();
initAppearance();

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>
);
