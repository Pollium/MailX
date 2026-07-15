import { ApiClientError } from '@/lib/api';
import { Spinner } from '@/components/ui/spinner';

export function SectionLoading() {
    return (
        <div className="flex h-40 items-center justify-center">
            <Spinner className="h-5 w-5 text-muted-foreground" />
        </div>
    );
}

export function SectionError({ error }: { error: unknown }) {
    return (
        <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
            {error instanceof ApiClientError
                ? error.message
                : 'No se pudieron cargar los ajustes.'}
        </div>
    );
}
