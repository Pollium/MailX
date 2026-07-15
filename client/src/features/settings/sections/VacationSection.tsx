import * as React from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { SettingList, SettingRow } from '@/features/settings/components';
import {
    SettingsSection,
    useSettingsSection,
} from '@/features/settings/sections/SettingsSection';

export function VacationSection() {
    const { data, loadingNode, save, isPending } = useSettingsSection();

    const [enabled, setEnabled] = React.useState(false);
    const [subject, setSubject] = React.useState('');
    const [body, setBody] = React.useState('');
    const [start, setStart] = React.useState('');
    const [end, setEnd] = React.useState('');

    React.useEffect(() => {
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
            title="Respuesta automática"
            description="Responde automáticamente mientras estás ausente."
            isPending={isPending}
            onSave={() => save(
                {
                    replyEnabled: enabled,
                    replySubject: subject,
                    replyBody: body,
                    ...(start ? { replyStartdate: start } : {}),
                    ...(end ? { replyEnddate: end } : {}),
                },
                'Respuesta automática guardada.',
            )}
        >
            <SettingList>
                <SettingRow
                    label="Activar respuesta automática"
                    description="Se envía una sola vez a cada remitente."
                    control={<Switch checked={enabled} onCheckedChange={setEnabled} />}
                />
            </SettingList>

            <fieldset
                disabled={!enabled}
                className="mt-4 space-y-4 transition-opacity disabled:opacity-50"
            >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="vac-start">Inicio</Label>
                        <Input
                            id="vac-start"
                            type="date"
                            value={start}
                            onChange={(e) => setStart(e.target.value)}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="vac-end">Fin</Label>
                        <Input
                            id="vac-end"
                            type="date"
                            value={end}
                            onChange={(e) => setEnd(e.target.value)}
                        />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="vac-subject">Asunto</Label>
                    <Input
                        id="vac-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Ausente de la oficina"
                    />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="vac-body">Mensaje</Label>
                    <Textarea
                        id="vac-body"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Gracias por tu mensaje. Estaré de vuelta el…"
                        className="min-h-[120px]"
                    />
                </div>
            </fieldset>
        </SettingsSection>
    );
}
