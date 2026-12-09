import FormDialog from '@/shared/components/forms/FormDialog';
import ListInput from '@/shared/components/forms/ListInput';
import NumberInput from '@/shared/components/forms/NumberInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import SegmentedControl from '@/shared/components/ui/SegmentedControl';
import { fetchCopy } from '@/modules/fetch/i18n/errors';
import { Fetch, FetchInput, FetchProtocol, fetchRoutes } from '@/modules/fetch/contracts/fetch';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface FetchDialogProps{
    fetch: Fetch | null;
    onClose: () => void;
}

const SECURE_PORTS: Record<FetchProtocol, number> = { imap: 993, pop3: 995 };

const PROTOCOLS = [
    { value: 'imap' as const, label: 'IMAP' },
    { value: 'pop3' as const, label: 'POP3' }
];

const inputOf = (fetch: Fetch | null): FetchInput => ({
    userEmail: fetch?.userEmail ?? '',
    protocol: fetch?.protocol ?? 'imap',
    host: fetch?.host ?? '',
    port: fetch?.port ?? SECURE_PORTS.imap,
    tls: fetch?.tls ?? true,
    username: fetch?.username ?? '',
    password: '',
    keep: fetch?.keep ?? true,
    scan: fetch?.scan ?? false,
    folders: fetch?.folders ?? []
});

const FetchDialog = ({ fetch, onClose }: FetchDialogProps) => {
    const isNew = fetch === null;
    const endpoint = isNew ? fetchRoutes.create : fetchRoutes.update;
    const form = useForm(endpoint, {
        initial: inputOf(fetch),
        path: { id: fetch?.id },
        copy: fetchCopy,
        fieldOf: { 'User::NotFound': 'userEmail' },
        onDone: () => {
            notify.success(isNew ? 'Cuenta externa creada.' : 'Cuenta externa guardada.');
            onClose();
        }
    });
    const protocol = form.watch('protocol');

    return (
        <FormDialog
            isOpen
            title={isNew ? 'Nueva cuenta externa' : `${fetch.username} en ${fetch.host}`}
            submitLabel={isNew ? 'Crear' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            {isNew ? <TextInput {...form.field('userEmail')} label='Entregar en' type='email' placeholder='nombre@ejemplo.com' autoFocus /> : null}
            <div className='flex items-center justify-between gap-3'>
                <span className='text-xs text-muted'>Protocolo</span>
                <SegmentedControl label='Protocolo' options={PROTOCOLS} value={protocol} onChange={(next) => form.setValues({ protocol: next, port: SECURE_PORTS[next] })} />
            </div>
            <div className='grid grid-cols-[minmax(0,1fr)_7rem] gap-3'>
                <TextInput {...form.field('host')} label='Servidor' placeholder='imap.gmail.com' />
                <NumberInput {...form.field('port')} label='Puerto' minValue={1} />
            </div>
            <div className='grid grid-cols-2 gap-3'>
                <TextInput {...form.field('username')} label='Usuario' autoComplete='off' />
                <TextInput {...form.field('password')} label='Contraseña' type='password' autoComplete='new-password' placeholder={isNew ? '' : 'Sin cambios'} />
            </div>
            {protocol === 'imap' ? <ListInput {...form.field('folders')} label='Carpetas' placeholder='INBOX' hint='Vacío trae solo la bandeja de entrada.' /> : null}
            <Toggle {...form.field('tls')} label='Conexión cifrada (TLS)' />
            <Toggle {...form.field('keep')} label='Dejar el correo en el servidor' />
            <Toggle {...form.field('scan')} label='Pasar el antispam y el antivirus' />
        </FormDialog>
    );
};

export default FetchDialog;
