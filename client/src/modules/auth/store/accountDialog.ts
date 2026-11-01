import { create } from 'zustand';

// Diálogo único para "Añadir otra cuenta" y "Vuelve a entrar en esta cuenta".
// Lo montan los layouts; lo abren la barra de cuentas, el menú y los atajos.
export type AccountDialogMode = { type: 'add' } | { type: 'reauth'; slot: number };

interface AccountDialogState {
    mode: AccountDialogMode | null;
    openAdd: () => void;
    openReauth: (slot: number) => void;
    close: () => void;
}

export const useAccountDialog = create<AccountDialogState>((set) => ({
    mode: null,
    openAdd: () => set({ mode: { type: 'add' } }),
    openReauth: (slot) => set({ mode: { type: 'reauth', slot } }),
    close: () => set({ mode: null }),
}));
