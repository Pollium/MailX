import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { Modal } from '@/shared/components/overlay/Modal';
import { CopyButton } from '@/shared/components/ui/CopyButton';
import { parseCommaList } from '@/shared/utils/csv';
import { notify } from '@/shared/services/toast';
import { CreateTokenSchema } from '@/modules/tokens/contracts/token';
import type {
    Token,
    CreateTokenInput,
    CreatedToken,
    UpdateTokenInput,
} from '@/modules/tokens/contracts/token';

interface TokenFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    token: Token | null;
    onCreate: (input: CreateTokenInput) => Promise<CreatedToken>;
    onUpdate: (id: string, input: UpdateTokenInput) => Promise<Token>;
}

const EMPTY: CreateTokenInput = { email: '', comment: '', authorizedIps: [] };

export const TokenFormDialog = ({ open, onOpenChange, token, onCreate, onUpdate }: TokenFormDialogProps) => {
    const isEdit = Boolean(token);
    const [ipsText, setIpsText] = useState('');
    const [created, setCreated] = useState<CreatedToken | null>(null);

    const form = useForm({
        schema: CreateTokenSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            const authorizedIps = parseCommaList(ipsText);
            if (token) {
                await onUpdate(token.id, { comment: values.comment, authorizedIps });
                notify.success('Token actualizado.');
                onOpenChange(false);
            } else {
                const result = await onCreate({ ...values, authorizedIps });
                notify.success('Token creado.');
                setCreated(result);
            }
        },
    });

    useEffect(() => {
        if (!open) return;
        setCreated(null);
        if (token) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
                email: token.email,
                comment: token.comment ?? '',
                authorizedIps: token.authorizedIps,
            });
            setIpsText(token.authorizedIps.join(', '));
        } else {
            form.reset();
            setIpsText('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, token]);

    if (created) {
        return (
            <Modal isOpen={open} onClose={() => onOpenChange(false)}>
                <div className='space-y-4'>
                    <div className='space-y-1'>
                        <h2 className='text-lg font-semibold'>Token creado</h2>
                        <p className='text-sm text-muted-foreground'>Cópialo ahora: no se volverá a mostrar.</p>
                    </div>
                    <div className='flex items-center gap-2 rounded-md border border-border bg-muted-surface p-3'>
                        <code className='flex-1 break-all font-mono text-sm'>{created.token}</code>
                        <CopyButton value={created.token} label='Copiar token' />
                    </div>
                    <div className='flex justify-end'>
                        <Button onPress={() => onOpenChange(false)}>Hecho</Button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal isOpen={open} onClose={() => !form.submitting && onOpenChange(false)}>
            <div className='space-y-4'>
                <h2 className='text-lg font-semibold'>{isEdit ? 'Editar token' : 'Nuevo token'}</h2>
                <Form form={form} className='space-y-4'>
                    {isEdit ? (
                        <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                            Usuario: <span className='font-medium'>{token?.email}</span>
                        </div>
                    ) : (
                        <Field form={form} name='email' label='Usuario (email)' type='email' placeholder='usuario@example.com' />
                    )}
                    <Field form={form} name='comment' label='Comentario' placeholder='Opcional' />
                    <div className='flex flex-col gap-1'>
                        <span className='text-sm'>IPs autorizadas</span>
                        <input
                            className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                            placeholder='10.0.0.1, 192.168.1.0/24'
                            value={ipsText}
                            onChange={(e) => setIpsText(e.target.value)}
                        />
                        <span className='text-xs text-muted-foreground'>Lista separada por comas. Vacío = cualquier origen.</span>
                    </div>
                    <div className='flex justify-end gap-2 pt-2'>
                        <Button type='button' variant='ghost' onPress={() => onOpenChange(false)} isDisabled={form.submitting}>
                            Cancelar
                        </Button>
                        <Button type='submit' isPending={form.submitting}>
                            {isEdit ? 'Guardar' : 'Crear'}
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
};
