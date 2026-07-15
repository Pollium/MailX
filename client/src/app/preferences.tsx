import * as React from 'react';

export type Density = 'compact' | 'regular' | 'comfortable';
export type FontSize = 'sm' | 'md' | 'lg';

interface Preferences {
    density: Density;
    fontSize: FontSize;
    animations: boolean;
}

interface PreferencesContextValue extends Preferences {
    setDensity: (value: Density) => void;
    setFontSize: (value: FontSize) => void;
    setAnimations: (value: boolean) => void;
}

const DEFAULTS: Preferences = {
    density: 'regular',
    fontSize: 'md',
    animations: true,
};

const STORAGE_KEY = 'mailu.appearance';

const PreferencesContext = React.createContext<PreferencesContextValue | null>(
    null,
);

function readStored(): Preferences {
    if (typeof window === 'undefined') return DEFAULTS;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULTS;
        const parsed = JSON.parse(raw) as Partial<Preferences>;
        return { ...DEFAULTS, ...parsed };
    } catch {
        return DEFAULTS;
    }
}

function applyToRoot(prefs: Preferences) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.density = prefs.density;
    root.dataset.fontSize = prefs.fontSize;
    root.dataset.animations = prefs.animations ? 'on' : 'off';
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
    const [prefs, setPrefs] = React.useState<Preferences>(readStored);

    React.useEffect(() => {
        applyToRoot(prefs);
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
        } catch {
        }
    }, [prefs]);

    const value = React.useMemo<PreferencesContextValue>(
        () => ({
            ...prefs,
            setDensity: (density) => setPrefs((p) => ({ ...p, density })),
            setFontSize: (fontSize) => setPrefs((p) => ({ ...p, fontSize })),
            setAnimations: (animations) => setPrefs((p) => ({ ...p, animations })),
        }),
        [prefs],
    );

    return (
        <PreferencesContext.Provider value={value}>
            {children}
        </PreferencesContext.Provider>
    );
}

export function usePreferences(): PreferencesContextValue {
    const ctx = React.useContext(PreferencesContext);
    if (!ctx) {
        throw new Error('usePreferences debe usarse dentro de <PreferencesProvider>');
    }
    return ctx;
}
