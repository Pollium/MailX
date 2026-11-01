import { useEffect } from 'react';
import { authApi } from '@/modules/auth/api/api';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useAccountUnread } from '@/modules/auth/store/unread';

const INTERVAL = 120_000;

// Contadores de no leídos de todas las cuentas: un STATUS de INBOX por cuenta al
// montar, al volver a la pestaña y cada 2 minutos mientras está visible. Solo con
// dos cuentas o más: con una, la lista de carpetas ya muestra los suyos.
export function useAccountUnreadPoller() {
    const multi = useAuthStore((s) => s.accounts.length >= 2);
    const signature = useAuthStore((s) =>
        s.accounts.map((a) => `${a.slot}:${a.expired ? 'x' : 'ok'}`).join(','),
    );
    const setUnread = useAccountUnread((s) => s.set);

    useEffect(() => {
        if (!multi) {
            setUnread({});
            return;
        }
        let cancelled = false;
        const load = async () => {
            if (document.visibilityState !== 'visible') return;
            try {
                const res = await authApi.unread().send();
                if (cancelled) return;
                const map: Record<number, number | null> = {};
                for (const row of res.unread) map[row.slot] = row.unread;
                setUnread(map);
            } catch {
                // Sin contadores no pasa nada: se reintenta en el siguiente ciclo.
            }
        };
        void load();
        const timer = window.setInterval(() => void load(), INTERVAL);
        const onVisible = () => {
            if (document.visibilityState === 'visible') void load();
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            cancelled = true;
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [multi, signature, setUnread]);
}
