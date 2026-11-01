import { create } from 'zustand';

// react-query invalidaba las queries activas y estas se re-pedían solas. En alova
// `invalidateCache` solo limpia caché (no re-dispara los hooks montados), así que
// se replica ese comportamiento con un contador de revisión: las queries del mail
// lo observan con useWatcher y las mutaciones lo incrementan tras invalidar caché.
//
// `listRevision` refresca solo carpetas, etiquetas y lista de hilos (no los cuerpos
// abiertos): p. ej. tras abrir un mensaje no leído, que el servidor marca \Seen.
interface MailSyncState {
    revision: number;
    listRevision: number;
    invalidate: () => void;
    invalidateLists: () => void;
}

export const useMailSync = create<MailSyncState>((set) => ({
    revision: 0,
    listRevision: 0,
    invalidate: () => set((state) => ({ revision: state.revision + 1 })),
    invalidateLists: () => set((state) => ({ listRevision: state.listRevision + 1 })),
}));
