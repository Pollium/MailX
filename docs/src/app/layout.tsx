import './global.css';
import { Inter } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Translations } from 'fumadocs-ui/contexts/i18n';
import type { Metadata } from 'next';

const inter = Inter({ subsets: ['latin'] });

const spanish: Partial<Translations> = {
    search: 'Buscar',
    searchNoResult: 'Sin resultados',
    toc: 'En esta página',
    tocNoHeadings: 'Sin secciones',
    lastUpdate: 'Actualizado',
    nextPage: 'Siguiente',
    previousPage: 'Anterior',
    chooseTheme: 'Tema'
};

export const metadata: Metadata = {
    metadataBase: new URL('https://mailx.pollium.io'),
    title: { default: 'Mailu Admin', template: '%s | Mailu Admin' },
    description: 'Cómo desplegar el admin y webmail de Mailu rehechos en React.'
};

export default function Layout({ children }: LayoutProps<'/'>){
    return (
        <html lang='es' className={inter.className} suppressHydrationWarning>
            <body className='flex min-h-screen flex-col'>
                <RootProvider i18n={{ locale: 'es', translations: spanish }}>{children}</RootProvider>
            </body>
        </html>
    );
}
