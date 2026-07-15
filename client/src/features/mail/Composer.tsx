import * as React from 'react';
import { Minus, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { sendMessageSchema } from '@/shared';
import type { SendMessageInput } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { useSendMessage } from '@/features/mail/api';
import {
    buildInitial,
    fileToBase64,
    mergeEmails,
} from '@/features/mail/composerUtils';
import type {
    ComposeContext,
    DraftAttachment,
} from '@/features/mail/composerUtils';
import { ComposerRecipients } from '@/features/mail/ComposerRecipients';
import {
    AttachButton,
    AttachmentList,
} from '@/features/mail/ComposerAttachments';

export type {
    ComposeContext,
    ComposeMode,
} from '@/features/mail/composerUtils';

interface ComposerProps {
    open: boolean;
    context: ComposeContext | null;
    onClose: () => void;
}

export function Composer({ open, context, onClose }: ComposerProps) {
    const sendMutation = useSendMessage();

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
        const init = buildInitial(context);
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
    }, [open, context]);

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
                toast.error(`No se pudo adjuntar «${file.name}».`);
            }
        }
        setAttachments((prev) => [...prev, ...next]);
    };

    const onSubmit = async () => {
        const to = mergeEmails(toChips, toInput);
        const cc = mergeEmails(ccChips, ccInput);
        const bcc = mergeEmails(bccChips, bccInput);

        const payload: SendMessageInput = {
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

        const parsed = sendMessageSchema.safeParse(payload);
        if (!parsed.success) {
            const first = parsed.error.errors[0];
            toast.error(first?.message ?? 'Revisa los campos del mensaje.');
            return;
        }

        try {
            await sendMutation.mutateAsync(parsed.data);
            toast.success('Mensaje enviado.');
            onClose();
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo enviar.'));
        }
    };

    return (
        <div
            className={cn(
                'fixed bottom-0 right-4 z-50 flex w-[min(540px,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-xl border border-b-0 bg-card shadow-2xl',
                'duration-200 animate-in slide-in-from-bottom-4',
            )}
        >
            <div className="flex items-center justify-between bg-foreground px-4 py-2.5 text-background">
                <span className="truncate text-sm font-medium">{title}</span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label={minimized ? 'Expandir' : 'Minimizar'}
                        onClick={() => setMinimized((m) => !m)}
                        className="rounded-sm p-1 opacity-80 transition-opacity hover:opacity-100"
                    >
                        <Minus className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        onClick={onClose}
                        className="rounded-sm p-1 opacity-80 transition-opacity hover:opacity-100"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {!minimized && (
                <div className="flex max-h-[70vh] flex-col">
                    <div className="space-y-0 px-4">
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
                        <div className="flex items-center border-b py-1.5">
                            <Input
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="Asunto"
                                className="h-8 border-0 px-0 text-sm shadow-none focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    <Textarea
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="Escribe tu mensaje…"
                        className="min-h-[200px] flex-1 resize-none rounded-none border-0 px-4 py-3 text-sm shadow-none focus-visible:ring-0"
                    />

                    <AttachmentList
                        attachments={attachments}
                        onRemove={(i) =>
                            setAttachments((prev) => prev.filter((_, idx) => idx !== i))
                        }
                    />

                    <div className="flex items-center justify-between gap-2 border-t px-4 py-2.5">
                        <Button
                            onClick={() => void onSubmit()}
                            disabled={sendMutation.isPending}
                            className="gap-2"
                        >
                            {sendMutation.isPending ? (
                                <Spinner />
                            ) : (
                                <Send className="h-4 w-4" />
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
