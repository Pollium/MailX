import { create } from 'zustand';

// No leídos de INBOX por posición de cuenta, para la barra y el menú de cuenta.
interface UnreadState {
    bySlot: Record<number, number | null>;
    set: (bySlot: Record<number, number | null>) => void;
}

export const useAccountUnread = create<UnreadState>((set) => ({
    bySlot: {},
    set: (bySlot) => set({ bySlot }),
}));
