import Face from '@/shared/components/ui/Face';
import Keys from '@/shared/components/ui/Keys';
import Tool from '@/shared/components/ui/Tool';
import { useAuthStore } from '@/modules/auth/store/auth';
import { MessageFull, mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { nameOf, replyTargetsOf } from '@/modules/mail/utils/address';
import { EMPTY_DRAFT, prefixSubject } from '@/modules/mail/utils/composer';
import { notify } from '@/shared/services/toast';
import { localPart } from '@/shared/utils/account';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { Maximize2 } from 'lucide-react';
import { useState } from 'react';

interface QuickReplyProps{
    message: MessageFull;
    onExpand: (text: string) => void;
}

const QuickReply = ({ message, onExpand }: QuickReplyProps) => {
    const self = useAuthStore((state) => state.user?.email ?? '');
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
        <div className='flex items-start gap-3'>
            <span className='hidden pt-2.5 sm:block'>
                <Face name={localPart(self)} size={28} />
            </span>
            <div className='min-w-0 flex-1 rounded-xl border border-line bg-panel shadow-xs transition-[border-color,box-shadow] focus-within:border-foreground/20 focus-within:shadow-md'>
                <textarea
                    value={text}
                    rows={2}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => {
                        if(event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
                        event.preventDefault();
                        void submit();
                    }}
                    aria-label='Respuesta rápida'
                    placeholder={`Responder a ${nameOf(message.from[0])}…`}
                    className='block max-h-80 min-h-16 w-full resize-none bg-transparent px-4 pt-3 text-base leading-relaxed outline-none field-sizing-content placeholder:text-faint'
                />
                <div className='flex items-center gap-2 px-2 pb-2'>
                    <Tool icon={Maximize2} hint='Abrir en el redactor' onPress={() => onExpand(text)} />
                    <span className='ms-auto flex items-center gap-2'>
                        <Keys keys={['⌘', '↵']} />
                        <Tool tone='solid' label={send.loading ? 'Enviando…' : 'Enviar'} isDisabled={!isReady} onPress={() => void submit()} />
                    </span>
                </div>
            </div>
        </div>
    );
};

export default QuickReply;
