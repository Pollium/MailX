import { Spinner } from '@heroui/react';
import { ApiError } from '@/shared/services/ApiError';

export const SectionLoading = () => (
    <div className='flex h-40 items-center justify-center'>
        <Spinner className='h-5 w-5 text-muted-foreground' />
    </div>
);

export const SectionError = ({ error }: { error: unknown }) => (
    <div className='rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
        {error instanceof ApiError ? error.message : 'No se pudieron cargar los ajustes.'}
    </div>
);
