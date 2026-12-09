import { ComposeContext } from '@/modules/mail/utils/composer';
import { create } from 'zustand';

interface ComposerState{
    isOpen: boolean;
    context: ComposeContext | null;
    session: number;
    open: (context?: ComposeContext | null) => void;
    close: () => void;
}

export const useComposer = create<ComposerState>((set) => ({
    isOpen: false,
    context: null,
    session: 0,
    open: (context = null) => set((state) => ({ isOpen: true, context, session: state.session + 1 })),
    close: () => set({ isOpen: false, context: null })
}));
