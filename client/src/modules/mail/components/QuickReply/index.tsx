import Keys from '@/shared/components/ui/Keys';
import Tool from '@/shared/components/ui/Tool';
import { MessageFull, mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { nameOf, replyTargetsOf } from '@/modules/mail/utils/address';
import { EMPTY_DRAFT, prefixSubject } from '@/modules/mail/utils/composer';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useState } from 'react';

interface QuickReplyProps{
    message: MessageFull;
    onExpand: (text: string) => void;
}

const QuickReply = ({ message, onExpand }: QuickReplyProps) => {
    const send = useMutation(mailRoutes.send, { invalidates: [mailRoutes.threads, mailRoutes.folders] });
    const [text, setText] = useState('');
    const isReady = text.trim() !== '' && !send.loading;

    const submit = async () => {
        if(!isReady) return;
        try{
            await send.run({ body: { ...EMPTY_DRAFT, to: replyTargetsOf(message), subject: prefixSubject(message.subject, 'Re'), text, attachments: [], inReplyTo: message.messageId } });
            notify.success('Respuesta enviada.');
            setText('');
        }catch(error: unknown){
            notify.failure(error, mailCopy);
        }
    };

    return (
        <div className='rounded-lg border border-line bg-panel transition-colors focus-within:border-foreground/25'>
            <textarea
                value={text}
                rows={3}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                    if(event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
                    event.preventDefault();
                    void submit();
                }}
                aria-label='Respuesta rápida'
                placeholder={`Responder a ${nameOf(message.from[0])}…`}
                className='block w-full resize-none bg-transparent px-4 py-3 text-sm outline-none placeholder:text-faint'
            />
            <div className='flex items-center gap-2 px-2 pb-2'>
                <Tool label='Abrir en el redactor' onPress={() => onExpand(text)} />
                <span className='ms-auto flex items-center gap-2'>
                    <Keys keys={['⌘', '↵']} />
                    <Tool tone='solid' label={send.loading ? 'Enviando…' : 'Enviar'} isDisabled={!isReady} onPress={() => void submit()} />
                </span>
            </div>
        </div>
    );
};

export default QuickReply;
