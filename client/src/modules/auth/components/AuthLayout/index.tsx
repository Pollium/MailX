import ThemeTool from '@/shared/components/ui/ThemeTool';
import { Mail } from 'lucide-react';
import { ReactNode } from 'react';

interface AuthLayoutProps{
    title: string;
    subtitle: string;
    children: ReactNode;
    footnote?: ReactNode;
}

const AuthLayout = ({ title, subtitle, children, footnote = null }: AuthLayoutProps) => (
    <main className='relative isolate flex min-h-dvh flex-col overflow-hidden bg-side px-4 text-foreground'>
        <div aria-hidden='true' className='pointer-events-none absolute inset-x-0 -top-48 -z-10 mx-auto h-96 max-w-2xl rounded-full bg-black/[0.035] blur-3xl dark:bg-white/[0.05]' />
        <div className='flex flex-1 items-center justify-center py-16'>
            <div className='flex w-full max-w-sm flex-col'>
                <span className='mb-6 grid size-11 place-items-center self-center rounded-xl border border-line bg-panel shadow-sm'>
                    <Mail className='size-5' aria-hidden='true' />
                </span>
                <h1 className='text-center text-xl font-medium tracking-tight'>{title}</h1>
                <p className='mt-1.5 text-center text-sm text-pretty text-muted'>{subtitle}</p>
                <div className='mt-8 rounded-xl border border-line bg-panel p-5 shadow-sm'>{children}</div>
                {footnote === null ? null : <div className='mt-5 text-center text-xs text-pretty text-muted'>{footnote}</div>}
            </div>
        </div>
        <footer className='flex h-14 items-center justify-center gap-1 text-xs text-faint'>
            <span>{window.location.host}</span>
            <span aria-hidden='true'>·</span>
            <ThemeTool />
        </footer>
    </main>
);

export default AuthLayout;
