import { create } from 'zustand';

const STORAGE_KEY = 'mailu.sidebar';

interface SidebarState{
    collapsed: boolean;
    toggle: () => void;
}

const readCollapsed = (): boolean => {
    try{
        return localStorage.getItem(STORAGE_KEY) === 'collapsed';
    }catch{
        return false;
    }
};

const writeCollapsed = (collapsed: boolean) => {
    try{
        localStorage.setItem(STORAGE_KEY, collapsed ? 'collapsed' : 'expanded');
    }catch{
        return;
    }
};

export const useSidebarStore = create<SidebarState>((set) => ({
    collapsed: readCollapsed(),
    toggle: () => set((state) => {
        const collapsed = !state.collapsed;
        writeCollapsed(collapsed);
        return { collapsed };
    })
}));
