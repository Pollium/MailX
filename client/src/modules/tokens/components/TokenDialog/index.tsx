import FormDialog from '@/shared/components/forms/FormDialog';
import ListInput from '@/shared/components/forms/ListInput';
import TextInput from '@/shared/components/forms/TextInput';
import Dialog from '@/shared/components/overlay/Dialog';
import CopyButton from '@/shared/components/ui/CopyButton';
import Tool from '@/shared/components/ui/Tool';
import { tokenCopy } from '@/modules/tokens/i18n/errors';
import { CreatedToken, Token, tokenRoutes } from '@/modules/tokens/contracts/token';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { useState } from 'react';

interface TokenDialogProps{
    token: Token | null;
    onClose: () => void;
}

const TokenDialog = ({ token, onClose }: TokenDialogProps) => {
    const [created, setCreated] = useState<CreatedToken | null>(null);
    const isNew = token === null;
    const endpoint = isNew ? tokenRoutes.create : tokenRoutes.update;
    const form = useForm(endpoint, {
        initial: { email: token?.email ?? '', comment: token?.comment ?? '', authorizedIps: token?.authorizedIps ?? [] },
        path: { id: token?.id },
        copy: tokenCopy,
        fieldOf: { 'User::NotFound': 'email' },
        onDone: (output) => {
            if(output !== undefined) return setCreated(output);
            notify.success('Token guardado.');
            onClose();
        }
    });

    if(created !== null){
        return (
            <Dialog isOpen title='Token creado' onClose={onClose}>
                <div className='flex flex-col gap-3 p-4'>
                    <p className='text-sm text-muted'>Cópialo ahora. No se volverá a mostrar.</p>
                    <div className='flex items-center gap-2 rounded-md border border-line bg-band px-3 py-2'>
                        <code className='min-w-0 flex-1 break-all font-mono text-xs'>{created.token}</code>
                        <CopyButton value={created.token} label='Copiar token' />
                    </div>
                </div>
                <div className='flex justify-end border-t border-line px-4 py-3'>
                    <Tool label='Hecho' tone='solid' onPress={onClose} />
                </div>
            </Dialog>
        );
    }

    return (
        <FormDialog
            isOpen
            title={isNew ? 'Nuevo token' : token.email}
            submitLabel={isNew ? 'Crear token' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            {isNew ? <TextInput {...form.field('email')} label='Usuario' type='email' placeholder='nombre@ejemplo.com' autoFocus /> : null}
            <TextInput {...form.field('comment')} label='Descripción' placeholder='Thunderbird del portátil' />
            <ListInput {...form.field('authorizedIps')} label='IPs permitidas' placeholder='10.0.0.1, 192.168.1.0/24' hint='Vacío permite cualquier IP.' />
        </FormDialog>
    );
};

export default TokenDialog;
