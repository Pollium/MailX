import './global.css';
import { Inter } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    metadataBase: new URL('https://mailx.pollium.io'),
    title: { default: 'Mailu Admin', template: '%s | Mailu Admin' },
    description: 'Deploy the React admin panel and webmail for Mailu.'
};

export default function Layout({ children }: LayoutProps<'/'>){
    return (
        <html lang='en' className={inter.className} suppressHydrationWarning>
            <body className='flex min-h-screen flex-col'>
                <RootProvider>{children}</RootProvider>
            </body>
        </html>
    );
}
