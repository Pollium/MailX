import { describe, it, expect } from 'vitest';
import { Inbox } from 'lucide-react';
import { renderWithProviders, screen } from '@/test/utils';
import { EmptyState } from '@/shared/components/ui/EmptyState';

describe('<EmptyState />', () => {
    it('renderiza título, descripción y acción', () => {
        renderWithProviders(
            <EmptyState
                icon={Inbox}
                title='Sin mensajes'
                description='No hay nada en esta bandeja.'
                action={<button>Redactar</button>}
            />
        );

        expect(screen.getByText('Sin mensajes')).toBeInTheDocument();
        expect(
            screen.getByText('No hay nada en esta bandeja.')
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Redactar' })
        ).toBeInTheDocument();
    });

    it('omite descripción y acción cuando no se pasan', () => {
        renderWithProviders(<EmptyState title='Vacío' />);

        expect(screen.getByText('Vacío')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
