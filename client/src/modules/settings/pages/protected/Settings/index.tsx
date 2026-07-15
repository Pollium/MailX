import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    KeyRound,
    Mail as MailIcon,
    Palette,
    Plane,
    ShieldCheck,
    Forward as ForwardIcon,
    User as UserIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { AppearanceSection } from '@/modules/settings/components/sections/AppearanceSection';
import { IdentitySection } from '@/modules/settings/components/sections/IdentitySection';
import { VacationSection } from '@/modules/settings/components/sections/VacationSection';
import { ForwardingSection } from '@/modules/settings/components/sections/ForwardingSection';
import { SpamSection } from '@/modules/settings/components/sections/SpamSection';
import { PasswordSection } from '@/modules/settings/components/sections/PasswordSection';

interface SectionDef {
    id: string;
    label: string;
    icon: LucideIcon;
    render: () => ReactNode;
}

interface SectionGroup {
    title: string;
    sections: SectionDef[];
}

const GROUPS: SectionGroup[] = [
    {
        title: 'General',
        sections: [
            { id: 'account', label: 'Cuenta', icon: UserIcon, render: () => <IdentitySection /> },
            { id: 'password', label: 'Contraseña', icon: KeyRound, render: () => <PasswordSection /> },
        ],
    },
    {
        title: 'Apariencia',
        sections: [
            { id: 'appearance', label: 'Tema y vista', icon: Palette, render: () => <AppearanceSection /> },
        ],
    },
    {
        title: 'Correo',
        sections: [
            { id: 'vacation', label: 'Respuesta automática', icon: Plane, render: () => <VacationSection /> },
            { id: 'forwarding', label: 'Reenvío', icon: ForwardIcon, render: () => <ForwardingSection /> },
            { id: 'spam', label: 'Antispam', icon: ShieldCheck, render: () => <SpamSection /> },
        ],
    },
];

const ALL_SECTIONS = GROUPS.flatMap((g) => g.sections);

const Settings = () => {
    const [activeId, setActiveId] = useState('appearance');
    const active = ALL_SECTIONS.find((s) => s.id === activeId) ?? ALL_SECTIONS[0]!;

    return (
        <div className='flex h-full min-h-0 overflow-hidden'>
            <nav className='hidden w-60 shrink-0 flex-col overflow-y-auto border-r bg-card/40 px-3 py-5 md:flex'>
                <div className='flex items-center gap-2 px-3 pb-4'>
                    <MailIcon className='h-5 w-5 text-muted-foreground' />
                    <h1 className='text-base font-semibold tracking-tight'>Ajustes</h1>
                </div>
                {GROUPS.map((group) => (
                    <div key={group.title} className='mb-4'>
                        <p className='px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
                            {group.title}
                        </p>
                        <div className='space-y-0.5'>
                            {group.sections.map((section) => {
                                const Icon = section.icon;
                                const isActive = section.id === activeId;
                                return (
                                    <button
                                        key={section.id}
                                        type='button'
                                        onClick={() => setActiveId(section.id)}
                                        className={cn(
                                            'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
                                            isActive
                                                ? 'bg-accent text-foreground'
                                                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                                        )}
                                    >
                                        <Icon className='h-4 w-4 shrink-0' />
                                        {section.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className='min-h-0 flex-1 overflow-y-auto scrollbar-thin'>
                <div className='mx-auto max-w-2xl px-6 py-8 lg:px-10'>
                    <div className='mb-6 flex flex-wrap gap-1.5 md:hidden'>
                        {ALL_SECTIONS.map((section) => (
                            <button
                                key={section.id}
                                type='button'
                                onClick={() => setActiveId(section.id)}
                                className={cn(
                                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                                    section.id === activeId
                                        ? 'border-transparent bg-primary text-primary-foreground'
                                        : 'text-muted-foreground hover:bg-accent',
                                )}
                            >
                                {section.label}
                            </button>
                        ))}
                    </div>
                    {active.render()}
                </div>
            </div>
        </div>
    );
};

export default Settings;
