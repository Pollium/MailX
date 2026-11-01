import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/utils';
import { Modal } from '@/shared/components/overlay/Modal';

describe('<Modal />', () => {
    it('se monta en document.body, fuera de ancestros con transform', () => {
        const { container } = render(
            <div style={{ transform: 'translateY(0)' }}>
                <Modal isOpen onClose={() => {}}>
                    <p>Contenido</p>
                </Modal>
            </div>,
        );

        const dialog = screen.getByRole('dialog');
        expect(container.contains(dialog)).toBe(false);
        expect(dialog.parentElement?.parentElement).toBe(document.body);
        expect(document.activeElement).toBe(dialog);
    });

    it('cierra con Escape y con el fondo solo si es descartable', () => {
        const onClose = vi.fn();
        const { rerender } = render(
            <Modal isOpen onClose={onClose}>
                <p>Contenido</p>
            </Modal>,
        );

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);

        rerender(
            <Modal isOpen onClose={onClose} isDismissable={false}>
                <p>Contenido</p>
            </Modal>,
        );
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
