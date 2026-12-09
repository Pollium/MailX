import Page from '@/shared/components/layout/Page';
import Bar from '@/shared/components/ui/Bar';
import { Button } from '@heroui/react';
import { ChevronLeft } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface Step{
    name: string;
    heading: string;
    description: string;
}

interface StepsPageProps{
    title: string;
    back: { to: string; label: string };
    steps: Step[];
    step: number;
    submitLabel: string;
    submitting: boolean;
    submitError: string | null;
    onPrevious: () => void;
    onSubmit: (event: FormEvent) => void;
    children: ReactNode;
}

const StepsPage = ({ title, back, steps, step, submitLabel, submitting, submitError, onPrevious, onSubmit, children }: StepsPageProps) => {
    const current = steps[step];
    const isLast = step === steps.length - 1;

    const bar = (
        <Bar actions={<span className='text-xs tabular-nums text-muted'>Paso {step + 1} de {steps.length}</span>}>
            <Link to={back.to} className='flex items-center gap-1 text-sm text-muted transition-colors hover:text-foreground'>
                <ChevronLeft className='size-4' aria-hidden='true' />
                {back.label}
            </Link>
            <span className='text-sm text-faint' aria-hidden='true'>/</span>
            <span className='truncate text-sm font-medium'>{title}</span>
        </Bar>
    );

    return (
        <Page bar={bar}>
            <form noValidate onSubmit={onSubmit} className='mx-auto flex w-full max-w-xl flex-col px-4 pt-10 sm:pt-16'>
                <ol aria-label='Pasos' className='mb-10 grid gap-1.5' style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
                    {steps.map((item, index) => (
                        <li key={item.name} aria-current={index === step ? 'step' : undefined} className='flex flex-col gap-2'>
                            <span className={`h-1 rounded-full transition-colors duration-300 ${index <= step ? 'bg-foreground' : 'bg-foreground/10'}`} />
                            <span className={`text-xs ${index === step ? 'font-medium text-foreground' : 'text-muted'}`}>{item.name}</span>
                        </li>
                    ))}
                </ol>
                {current === undefined ? null : (
                    <header className='mb-8'>
                        <h1 className='text-2xl font-semibold tracking-tight text-pretty'>{current.heading}</h1>
                        <p className='mt-2 text-sm text-pretty text-muted'>{current.description}</p>
                    </header>
                )}
                <fieldset key={step} disabled={submitting} className='flex flex-col gap-7 motion-safe:animate-panel-in'>{children}</fieldset>
                <footer className='mt-10 flex flex-wrap items-center gap-3'>
                    {submitError === null ? null : <p role='alert' className='min-w-0 flex-1 text-sm text-danger'>{submitError}</p>}
                    <span className='ms-auto flex items-center gap-2'>
                        {step === 0 ? null : <Button variant='ghost' isDisabled={submitting} onPress={onPrevious}>Atrás</Button>}
                        <Button type='submit' isPending={submitting}>{isLast ? submitLabel : 'Continuar'}</Button>
                    </span>
                </footer>
            </form>
        </Page>
    );
};

export default StepsPage;
