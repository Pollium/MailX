import { useState } from 'react';
import { Button, Spinner } from '@heroui/react';
import { Send } from 'lucide-react';
import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { useSendMessage } from '@/modules/mail-legacy/hooks/useMail';
import { prefixSubject } from '@/modules/mail-legacy/utils/composerUtils';
import type { MessageFull } from '@/modules/mail-legacy/contracts/mail';

export function QuickReply({
    message,
    onExpand,
}: {
    message: MessageFull;
    onExpand: () => void;
}) {
    const send = useSendMessage();
    const [body, setBody] = useState('');

    const replyTargets = (
        message.replyTo.length > 0 ? message.replyTo : message.from
    ).map((a) => a.address);

    const onSend = async () => {
        // Ctrl+Enter no pasa por el isDisabled del botón: evita el doble envío.
        if (send.loading || !body.trim()) return;
        if (replyTargets.length === 0) {
            notify.error('No hay destinatario al que responder.');
            return;
        }
        try {
            await send.send({
                to: replyTargets,
                cc: [],
                bcc: [],
                subject: prefixSubject(message.subject, 'Re'),
                text: body,
                attachments: [],
                inReplyTo: message.messageId,
            });
            notify.success('Respuesta enviada.');
            setBody('');
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo enviar.'));
        }
    };

    return (
        <div className='border-t bg-card/40 px-4 py-3'>
            <div className='rounded-xl border bg-background p-2 shadow-sm focus-within:ring-1 focus-within:ring-ring'>
                <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                            e.preventDefault();
                            void onSend();
                        }
                    }}
                    placeholder='Escribe una respuesta rápida…'
                    className='min-h-[44px] w-full resize-none border-0 bg-transparent px-2 py-1.5 text-sm outline-none'
                    rows={1}
                />
                <div className='flex items-center justify-between gap-2 px-1 pt-1'>
                    <button
                        type='button'
                        onClick={onExpand}
                        className='text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
                    >
                        Abrir respuesta completa
                    </button>
                    <Button
                        size='sm'
                        className='gap-2'
                        onPress={() => void onSend()}
                        isDisabled={send.loading || !body.trim()}
                    >
                        {send.loading ? <Spinner /> : <Send className='h-4 w-4' />}
                        Enviar
                    </Button>
                </div>
            </div>
        </div>
    );
}
