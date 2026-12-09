import { isModalOpen, isTyping } from '@/shared/utils/dom';
import { useEffect, useRef } from 'react';

export type Hotkeys = Readonly<Record<string, () => void>>;

export const useHotkeys = (keys: Hotkeys) => {
    const latest = useRef(keys);

    useEffect(() => {
        latest.current = keys;
    });

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if(event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target) || isModalOpen()) return;
            const run = latest.current[event.key];
            if(run === undefined) return;
            event.preventDefault();
            run();
        };
        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, []);
};
