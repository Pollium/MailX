import Face from '@/shared/components/ui/Face';
import Keys from '@/shared/components/ui/Keys';
import Tool from '@/shared/components/ui/Tool';
import OutgoingFiles from '@/modules/mail/components/OutgoingFiles';
import RecipientField from '@/modules/mail/components/RecipientField';
import { useAuthStore } from '@/modules/auth/store/auth';
import { OutgoingAttachment, SendInput, mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { ComposeContext, base64Of, draftOf } from '@/modules/mail/utils/composer';
import { validateSend } from '@/modules/mail/utils/send';
import { notify } from '@/shared/services/toast';
import { localPart } from '@/shared/utils/account';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { ChevronUp, Minus, Paperclip, X } from 'lucide-react';
import { ChangeEvent, KeyboardEvent, useRef, useState } from 'react';
import { ScrollShadow } from '@heroui/react';

interface ComposerPanelProps{
    context: ComposeContext | null;
    onClose: () => void;
}

const TITLES = { new: 'Mensaje nuevo', reply: 'Responder', replyAll: 'Responder a todos', forward: 'Reenviar' } as const;

const filesOf = async (list: FileList): Promise<OutgoingAttachment[]> => Promise.all([...list].map(async (file) => ({
    filename: file.name,
    contentType: file.type || 'application/octet-stream',
    contentBase64: await base64Of(file)
})));

const ComposerPanel = ({ context, onClose }: ComposerPanelProps) => {
    const self = useAuthStore((state) => state.user?.email ?? '');
    const [draft] = useState(() => draftOf(context, self));
    const initial: SendInput = { ...draft, attachments: [] };
    const [isMinimized, setMinimized] = useState(false);
    const [hasCopies, setCopies] = useState(draft.cc.length > 0);
    const picker = useRef<HTMLInputElement>(null);
    const title = TITLES[context?.mode ?? 'new'];

    const send = useMutation(mailRoutes.send, { invalidates: [mailRoutes.threads, mailRoutes.folders] });
    const form = useForm({
        initial,
        validate: validateSend,
        copy: mailCopy,
        submit: (body: SendInput) => send.run({ body }),
        onDone: () => {
            notify.success('Mensaje enviado.');
            onClose();
        }
    });
    const attachments = form.watch('attachments');

    const attach = async (event: ChangeEvent<HTMLInputElement>) => {
        const list = event.target.files;
        if(list === null) return;
        try{
            form.setValues({ attachments: [...form.watch('attachments'), ...await filesOf(list)] });
        }catch{
            notify.error('No se pudo adjuntar el archivo.');
        }
        event.target.value = '';
    };

    const sendOnShortcut = (event: KeyboardEvent) => {
        if(event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
        event.preventDefault();
        form.handleSubmit();
    };

    return (
        <section aria-label={title} className='fixed inset-x-0 bottom-0 z-40 flex max-h-[85dvh] flex-col overflow-hidden border-t border-line bg-raised shadow-2xl sm:inset-x-auto sm:end-4 sm:w-xl sm:rounded-t-xl sm:border sm:border-b-0'>
            <header className='flex h-10 shrink-0 items-center gap-1 border-b border-line pe-2 ps-3'>
                <button type='button' onClick={() => setMinimized(!isMinimized)} className='min-w-0 flex-1 truncate text-start text-sm font-medium'>{title}</button>
                <Tool icon={isMinimized ? ChevronUp : Minus} hint={isMinimized ? 'Expandir' : 'Minimizar'} onPress={() => setMinimized(!isMinimized)} />
                <Tool icon={X} hint='Descartar' isDisabled={form.submitting} onPress={onClose} />
            </header>
            {isMinimized ? null : (
                <form noValidate onSubmit={form.handleSubmit} onKeyDown={sendOnShortcut} className='flex min-h-0 flex-1 flex-col'>
                    <ScrollShadow hideScrollBar size={24} className='min-h-0 flex-1'>
                        <fieldset disabled={form.submitting}>
                            <div className='flex h-9 items-center gap-2 border-b border-line px-3'>
                                <span className='w-10 shrink-0 text-xs text-muted'>De</span>
                                <Face name={localPart(self)} size={18} />
                                <span className='truncate text-sm'>{self}</span>
                            </div>
                            <RecipientField
                                {...form.field('to')}
                                label='Para'
                                autoFocus={draft.to.length === 0}
                                trailing={hasCopies ? null : <Tool label='Cc Cco' onPress={() => setCopies(true)} />}
                            />
                            {hasCopies ? <RecipientField {...form.field('cc')} label='Cc' /> : null}
                            {hasCopies ? <RecipientField {...form.field('bcc')} label='Cco' /> : null}
                            <input
                                value={form.watch('subject')}
                                onChange={(event) => form.setValues({ subject: event.target.value })}
                                aria-label='Asunto'
                                placeholder='Asunto'
                                className='h-9 w-full border-b border-line bg-transparent px-3 text-sm outline-none placeholder:text-faint'
                            />
                            <textarea
                                value={form.watch('text')}
                                onChange={(event) => form.setValues({ text: event.target.value })}
                                autoFocus={draft.to.length > 0}
                                aria-label='Mensaje'
                                placeholder='Escribe tu mensaje…'
                                className='block min-h-56 w-full resize-none bg-transparent px-3 py-3 text-sm leading-relaxed outline-none placeholder:text-faint'
                            />
                            <OutgoingFiles files={attachments} onRemove={(index) => form.setValues({ attachments: attachments.filter((_, position) => position !== index) })} />
                        </fieldset>
                    </ScrollShadow>
                    <footer className='flex shrink-0 items-center gap-2 border-t border-line px-2 py-2'>
                        <Tool icon={Paperclip} hint='Adjuntar' isDisabled={form.submitting} onPress={() => picker.current?.click()} />
                        <input ref={picker} type='file' multiple hidden onChange={(event) => void attach(event)} />
                        {form.submitError === null ? null : <p role='alert' className='min-w-0 truncate text-xs text-danger'>{form.submitError}</p>}
                        <span className='ms-auto flex items-center gap-2'>
                            <Keys keys={['⌘', '↵']} />
                            <Tool type='submit' tone='solid' label={form.submitting ? 'Enviando…' : 'Enviar'} isDisabled={form.submitting} />
                        </span>
                    </footer>
                </form>
            )}
        </section>
    );
};

export default ComposerPanel;
