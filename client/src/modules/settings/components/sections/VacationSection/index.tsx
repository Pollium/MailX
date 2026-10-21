import { useEffect, useState } from 'react';
import { SettingList, SettingRow } from '@/modules/settings/components/primitives';
import { ToggleSwitch } from '@/modules/settings/components/controls/ToggleSwitch';
import {
    SettingsSection,
    useSettingsSection,
} from '@/modules/settings/components/sections/SettingsSection';

const fieldLabel = 'block text-sm font-medium text-foreground';
const fieldInput =
    'h-10 w-full rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground';

export const VacationSection = () => {
    const { data, loadingNode, save, isPending } = useSettingsSection();

    const [enabled, setEnabled] = useState(false);
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');

    useEffect(() => {
        if (!data) return;
        setEnabled(data.replyEnabled);
        setSubject(data.replySubject ?? '');
        setBody(data.replyBody ?? '');
        setStart(data.replyStartdate ?? '');
        setEnd(data.replyEnddate ?? '');
    }, [data]);

    if (loadingNode) return loadingNode;

    return (
        <SettingsSection
            title='Respuesta automática'
            description='Responde automáticamente mientras estás ausente.'
            isPending={isPending}
            onSave={() =>
                save(
                    {
                        replyEnabled: enabled,
                        replySubject: subject,
                        replyBody: body,
                        // Siempre se envían: omitirlas impedía vaciar una fecha ya guardada.
                        replyStartdate: start || null,
                        replyEnddate: end || null,
                    },
                    'Respuesta automática guardada.',
                )
            }
        >
            <SettingList>
                <SettingRow
                    label='Activar respuesta automática'
                    description='Se envía una sola vez a cada remitente.'
                    control={
                        <ToggleSwitch
                            isSelected={enabled}
                            onChange={setEnabled}
                            aria-label='Activar respuesta automática'
                        />
                    }
                />
            </SettingList>

            <fieldset
                disabled={!enabled}
                className='mt-4 space-y-4 transition-opacity disabled:opacity-50'
            >
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div className='space-y-1.5'>
                        <label htmlFor='vac-start' className={fieldLabel}>
                            Inicio
                        </label>
                        <input
                            id='vac-start'
                            type='date'
                            value={start}
                            onChange={(e) => setStart(e.target.value)}
                            className={fieldInput}
                        />
                    </div>
                    <div className='space-y-1.5'>
                        <label htmlFor='vac-end' className={fieldLabel}>
                            Fin
                        </label>
                        <input
                            id='vac-end'
                            type='date'
                            value={end}
                            onChange={(e) => setEnd(e.target.value)}
                            className={fieldInput}
                        />
                    </div>
                </div>
                <div className='space-y-1.5'>
                    <label htmlFor='vac-subject' className={fieldLabel}>
                        Asunto
                    </label>
                    <input
                        id='vac-subject'
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder='Ausente de la oficina'
                        className={fieldInput}
                    />
                </div>
                <div className='space-y-1.5'>
                    <label htmlFor='vac-body' className={fieldLabel}>
                        Mensaje
                    </label>
                    <textarea
                        id='vac-body'
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder='Gracias por tu mensaje. Estaré de vuelta el…'
                        className='min-h-[120px] w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground'
                    />
                </div>
            </fieldset>
        </SettingsSection>
    );
};
