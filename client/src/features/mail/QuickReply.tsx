import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import type { MessageFull } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { useSendMessage } from '@/features/mail/api';
import { prefixSubject } from '@/features/mail/composerUtils';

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
        if (!body.trim()) return;
        if (replyTargets.length === 0) {
            toast.error('No hay destinatario al que responder.');
            return;
        }
        try {
            await send.mutateAsync({
                to: replyTargets,
                cc: [],
                bcc: [],
                subject: prefixSubject(message.subject, 'Re'),
                text: body,
                attachments: [],
                inReplyTo: message.messageId,
            });
            toast.success('Respuesta enviada.');
            setBody('');
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo enviar.'));
        }
    };

    return (
        <div className="border-t bg-card/40 px-4 py-3">
            <div className="rounded-xl border bg-background p-2 shadow-sm focus-within:ring-1 focus-within:ring-ring">
                <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                            e.preventDefault();
                            void onSend();
                        }
                    }}
                    placeholder="Escribe una respuesta rápida…"
                    className="min-h-[44px] resize-none border-0 px-2 py-1.5 text-sm shadow-none focus-visible:ring-0"
                    rows={1}
                />
                <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <button
                        type="button"
                        onClick={onExpand}
                        className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        Abrir respuesta completa
                    </button>
                    <Button
                        size="sm"
                        className="gap-2"
                        onClick={() => void onSend()}
                        disabled={send.isPending || !body.trim()}
                    >
                        {send.isPending ? (
                            <Spinner />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                        Enviar
                    </Button>
                </div>
            </div>
        </div>
    );
}
