import * as React from 'react';
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import { ApiClientError } from '@/lib/api';

/** Split a comma-separated input into a trimmed, non-empty list. */
export function parseCommaList(value: string): string[] {
    return value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

/**
 * Run `reset` whenever a dialog opens (or its `deps` change while open).
 * Centralises the `if (!open) return` guard shared by every form dialog.
 */
export function useResetOnOpen(
    open: boolean,
    deps: React.DependencyList,
    reset: () => void,
): void {
    React.useEffect(() => {
        if (!open) return;
        reset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, ...deps]);
}

export function applyApiFieldErrors<T extends FieldValues>(
    form: UseFormReturn<T>,
    error: unknown,
): boolean {
    if (error instanceof ApiClientError && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
            form.setError(field as Path<T>, { message });
        }
        return true;
    }
    return false;
}
