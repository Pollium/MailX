import { create } from 'zustand';

export type Density = 'compact' | 'regular' | 'comfortable';

export type FontSize = 'sm' | 'md' | 'lg';

interface Appearance{
    density: Density;
    fontSize: FontSize;
}

interface AppearanceState extends Appearance{
    setDensity: (density: Density) => void;
    setFontSize: (fontSize: FontSize) => void;
}

const STORAGE_KEY = 'mailu.appearance';

const DEFAULTS: Appearance = { density: 'regular', fontSize: 'md' };

const stored = (): Appearance => {
    try{
        return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Appearance> };
    }catch{
        return DEFAULTS;
    }
};

const apply = ({ density, fontSize }: Appearance) => {
    document.documentElement.dataset.density = density;
    document.documentElement.dataset.fontSize = fontSize;
    try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ density, fontSize }));
    }catch{
        return;
    }
};

export const useAppearance = create<AppearanceState>((set, get) => ({
    ...stored(),
    setDensity: (density) => {
        set({ density });
        apply(get());
    },
    setFontSize: (fontSize) => {
        set({ fontSize });
        apply(get());
    }
}));

export const initAppearance = () => apply(useAppearance.getState());
