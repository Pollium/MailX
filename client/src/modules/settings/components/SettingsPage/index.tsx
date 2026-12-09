import { ReactNode } from 'react';
import { ScrollShadow } from '@heroui/react';

interface SettingsPageProps{
    title: string;
    note: string;
    children: ReactNode;
}

const SettingsPage = ({ title, note, children }: SettingsPageProps) => (
    <ScrollShadow hideScrollBar size={24} className='min-h-0 flex-1'>
        <div className='mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 pb-16 pt-8 sm:px-6 sm:pt-12'>
            <div className='flex flex-col gap-1'>
                <h1 className='text-xl font-semibold tracking-tight text-foreground'>{title}</h1>
                <p className='text-sm text-muted'>{note}</p>
            </div>
            {children}
        </div>
    </ScrollShadow>
);

export default SettingsPage;
