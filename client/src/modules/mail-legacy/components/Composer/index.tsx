import * as React from 'react';
import { Button, Spinner } from '@heroui/react';
import { Minus, Send, X } from 'lucide-react';
import { safeParse } from 'valibot';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/services/toast';
import { useSession } from '@/shared/hooks/routing/useSession';
import Face from '@/shared/components/ui/Face';
import { localPart } from '@/shared/utils/account';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { useSendMessage } from '@/modules/mail-legacy/hooks/useMail';
import {
    buildInitial,
    fileToBase64,
    mergeEmails,
} from '@/modules/mail-legacy/utils/composerUtils';
import { ComposerRecipients } from '@/modules/mail-legacy/components/ComposerRecipients';
import {
    AttachButton,
    AttachmentList,
} from '@/modules/mail-legacy/components/ComposerAttachments';
import { SendMessageSchema } from '@/modules/mail-legacy/contracts/mail';
import type {
    ComposeContext,
    DraftAttachment,
} from '@/modules/mail-legacy/utils/composerUtils';

export type {
    ComposeContext,
    ComposeMode,
} from '@/modules/mail-legacy/utils/composerUtils';

interface ComposerProps {
    open: boolean;
    context: ComposeContext | null;
    onClose: () => void;
}

export function Composer({ open, context, onClose }: ComposerProps) {
    const sendMutation = useSendMessage();
    const { user } = useSession();

    const [toChips, setToChips] = React.useState<string[]>([]);
    const [ccChips, setCcChips] = React.useState<string[]>([]);
    const [bccChips, setBccChips] = React.useState<string[]>([]);
    const [toInput, setToInput] = React.useState('');
    const [ccInput, setCcInput] = React.useState('');
    const [bccInput, setBccInput] = React.useState('');
    const [subject, setSubject] = React.useState('');
    const [body, setBody] = React.useState('');
    const [attachments, setAttachments] = React.useState<DraftAttachment[]>([]);
    const [showCc, setShowCc] = React.useState(false);
    const [minimized, setMinimized] = React.useState(false);
    const inReplyToRef = React.useRef<string | null>(null);

    React.useEffect(() => {
        if (!open) return;
        const init = buildInitial(context, user?.email);
        setToChips(init.to);
        setCcChips(init.cc);
        setBccChips([]);
        setToInput('');
        setCcInput('');
        setBccInput('');
        setSubject(init.subject);
        setBody(init.text);
        setAttachments([]);
        setShowCc(init.cc.length > 0);
        setMinimized(false);
        inReplyToRef.current = init.inReplyTo;
    }, [open, context, user?.email]);

    if (!open) return null;

    const title =
        context?.mode === 'forward'
            ? 'Reenviar'
            : context?.mode === 'reply' || context?.mode === 'replyAll'
                ? 'Responder'
                : 'Mensaje nuevo';

    const addFiles = async (files: FileList) => {
        const next: DraftAttachment[] = [];
        for (const file of Array.from(files)) {
            try {
                const contentBase64 = await fileToBase64(file);
                next.push({
                    filename: file.name,
                    contentType: file.type || 'application/octet-stream',
                    contentBase64,
                    size: file.size,
                });
            } catch {
                notify.error(`No se pudo adjuntar «${file.name}».`);
            }
        }
        setAttachments((prev) => [...prev, ...next]);
    };

    const onSubmit = async () => {
        const to = mergeEmails(toChips, toInput);
        const cc = mergeEmails(ccChips, ccInput);
        const bcc = mergeEmails(bccChips, bccInput);

        const payload = {
            to,
            cc,
            bcc,
            subject,
            text: body,
            attachments: attachments.map((a) => ({
                filename: a.filename,
                contentType: a.contentType,
                contentBase64: a.contentBase64,
            })),
            inReplyTo: inReplyToRef.current,
        };

        const parsed = safeParse(SendMessageSchema, payload);
        if (!parsed.success) {
            const first = parsed.issues[0];
            notify.error(first?.message ?? 'Revisa los campos del mensaje.');
            return;
        }

        try {
            await sendMutation.send(parsed.output);
            notify.success('Mensaje enviado.');
            onClose();
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo enviar.'));
        }
    };

    return (
        <div
            className={cn(
                'fixed bottom-0 right-4 z-50 flex w-[min(540px,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-xl border border-b-0 bg-card shadow-2xl',
                'duration-200 animate-in slide-in-from-bottom-4',
            )}
        >
            <div className='flex items-center justify-between bg-foreground px-4 py-2.5 text-background'>
                <span className='truncate text-sm font-medium'>{title}</span>
                <div className='flex items-center gap-1'>
                    <button
                        type='button'
                        aria-label={minimized ? 'Expandir' : 'Minimizar'}
                        onClick={() => setMinimized((m) => !m)}
                        className='rounded-sm p-1 opacity-80 transition-opacity hover:opacity-100'
                    >
                        <Minus className='h-4 w-4' />
                    </button>
                    <button
                        type='button'
                        aria-label='Cerrar'
                        onClick={onClose}
                        className='rounded-sm p-1 opacity-80 transition-opacity hover:opacity-100'
                    >
                        <X className='h-4 w-4' />
                    </button>
                </div>
            </div>

            {!minimized && (
                <div className='flex max-h-[70vh] flex-col'>
                    <div className='space-y-0 px-4'>
                        {/* Desde qué cuenta sale: con varias cuentas abiertas es fácil
                            responder desde el buzón equivocado. */}
                        {user ? (
                            <div className='flex items-center gap-2 border-b py-1.5'>
                                <span className='w-10 shrink-0 text-xs font-medium text-muted-foreground'>
                                    De
                                </span>
                                <Face name={localPart(user.email)} size={24} />
                                <span className='min-w-0 truncate text-sm font-medium'>
                                    {user.email}
                                </span>
                            </div>
                        ) : null}
                        <ComposerRecipients
                            toChips={toChips}
                            ccChips={ccChips}
                            bccChips={bccChips}
                            setToChips={setToChips}
                            setCcChips={setCcChips}
                            setBccChips={setBccChips}
                            toInput={toInput}
                            ccInput={ccInput}
                            bccInput={bccInput}
                            setToInput={setToInput}
                            setCcInput={setCcInput}
                            setBccInput={setBccInput}
                            showCc={showCc}
                            onShowCc={() => setShowCc(true)}
                        />
                        <div className='flex items-center border-b py-1.5'>
                            <input
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder='Asunto'
                                className='h-8 w-full border-0 bg-transparent px-0 text-sm outline-none'
                            />
                        </div>
                    </div>

                    <textarea
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder='Escribe tu mensaje…'
                        className='min-h-[200px] flex-1 resize-none border-0 bg-transparent px-4 py-3 text-sm outline-none'
                    />

                    <AttachmentList
                        attachments={attachments}
                        onRemove={(i) =>
                            setAttachments((prev) => prev.filter((_, idx) => idx !== i))
                        }
                    />

                    <div className='flex items-center justify-between gap-2 border-t px-4 py-2.5'>
                        <Button
                            onPress={() => void onSubmit()}
                            isDisabled={sendMutation.loading}
                            className='gap-2'
                        >
                            {sendMutation.loading ? (
                                <Spinner />
                            ) : (
                                <Send className='h-4 w-4' />
                            )}
                            Enviar
                        </Button>
                        <AttachButton onFiles={(files) => void addFiles(files)} />
                    </div>
                </div>
            )}
        </div>
    );
}
