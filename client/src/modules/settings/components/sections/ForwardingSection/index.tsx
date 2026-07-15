import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { notify } from '@/shared/services/toast';
import { SettingList, SettingRow } from '@/modules/settings/components/primitives';
import { ToggleSwitch } from '@/modules/settings/components/controls/ToggleSwitch';
import {
    SettingsSection,
    useSettingsSection,
} from '@/modules/settings/components/sections/SettingsSection';

export const ForwardingSection = () => {
    const { data, loadingNode, save, isPending } = useSettingsSection();

    const [enabled, setEnabled] = useState(false);
    const [keep, setKeep] = useState(true);
    const [destinations, setDestinations] = useState<string[]>([]);
    const [draft, setDraft] = useState('');

    useEffect(() => {
        if (!data) return;
        setEnabled(data.forwardEnabled);
        setKeep(data.forwardKeep);
        setDestinations(data.forwardDestination);
    }, [data]);

    if (loadingNode) return loadingNode;

    const addDestination = () => {
        const value = draft.trim().toLowerCase();
        if (!value) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            notify.error('Introduce un email válido.');
            return;
        }
        if (!destinations.includes(value)) {
            setDestinations((prev) => [...prev, value]);
        }
        setDraft('');
    };

    const removeDestination = (email: string) =>
        setDestinations((prev) => prev.filter((d) => d !== email));

    return (
        <SettingsSection
            title='Reenvío'
            description='Reenvía automáticamente los mensajes entrantes.'
            isPending={isPending}
            onSave={() =>
                save(
                    {
                        forwardEnabled: enabled,
                        forwardKeep: keep,
                        forwardDestination: destinations,
                    },
                    'Reenvío actualizado.',
                )
            }
        >
            <SettingList>
                <SettingRow
                    label='Activar reenvío'
                    description='Las copias se envían a las direcciones indicadas.'
                    control={
                        <ToggleSwitch
                            isSelected={enabled}
                            onChange={setEnabled}
                            aria-label='Activar reenvío'
                        />
                    }
                />
                <SettingRow
                    label='Conservar una copia'
                    description='Guarda también el mensaje en tu bandeja.'
                    control={
                        <ToggleSwitch
                            isSelected={keep}
                            onChange={setKeep}
                            isDisabled={!enabled}
                            aria-label='Conservar una copia'
                        />
                    }
                />
            </SettingList>

            <fieldset disabled={!enabled} className='mt-4 transition-opacity disabled:opacity-50'>
                <p className='mb-2 text-sm font-medium text-foreground'>Direcciones de destino</p>
                <div className='flex min-h-[2.5rem] flex-wrap items-center gap-1.5 rounded-lg border bg-card p-2'>
                    {destinations.map((email) => (
                        <span
                            key={email}
                            className='inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 pl-2.5 pr-1 text-xs font-medium text-secondary-foreground'
                        >
                            {email}
                            <button
                                type='button'
                                aria-label={`Quitar ${email}`}
                                onClick={() => removeDestination(email)}
                                className='rounded-full p-0.5 hover:bg-background/60'
                            >
                                <X className='h-3 w-3' />
                            </button>
                        </span>
                    ))}
                    <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
                                if (draft.trim()) {
                                    e.preventDefault();
                                    addDestination();
                                }
                            } else if (e.key === 'Backspace' && !draft && destinations.length) {
                                removeDestination(destinations[destinations.length - 1]!);
                            }
                        }}
                        onBlur={() => draft.trim() && addDestination()}
                        placeholder={destinations.length === 0 ? 'destino@dominio.com' : ''}
                        className='h-7 min-w-[160px] flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground'
                    />
                </div>
            </fieldset>
        </SettingsSection>
    );
};
