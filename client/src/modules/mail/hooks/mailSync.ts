import { create } from 'zustand';

// react-query invalidaba las queries activas y estas se re-pedían solas. En alova
// `invalidateCache` solo limpia caché (no re-dispara los hooks montados), así que
// se replica ese comportamiento con un contador de revisión: las queries del mail
// lo observan con useWatcher y las mutaciones lo incrementan tras invalidar caché.
interface MailSyncState {
    revision: number;
    invalidate: () => void;
}

export const useMailSync = create<MailSyncState>((set) => ({
    revision: 0,
    invalidate: () => set((state) => ({ revision: state.revision + 1 })),
}));
