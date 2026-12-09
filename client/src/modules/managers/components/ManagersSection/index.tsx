import Face from '@/shared/components/ui/Face';
import Section from '@/shared/components/ui/Section';
import Tool from '@/shared/components/ui/Tool';
import { managerCopy } from '@/modules/managers/i18n/errors';
import { managerRoutes } from '@/modules/managers/contracts/manager';
import { notify } from '@/shared/services/toast';
import { localPart } from '@/shared/utils/account';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { UserPlus, X } from 'lucide-react';

const ManagersSection = ({ domain }: { domain: string }) => {
    const managers = useQuery(managerRoutes.list, { path: { domain } });
    const remove = useMutation(managerRoutes.remove, { path: { domain } });
    const form = useForm(managerRoutes.add, {
        initial: { email: '' },
        path: { domain },
        copy: managerCopy,
        onDone: (_, { email }) => {
            notify.success(`${email} ya gestiona ${domain}.`);
            form.reset({ email: '' });
        }
    });
    const email = form.field('email');

    const dismiss = async (manager: string) => {
        try{
            await remove.run({ path: { email: manager } });
            notify.success(`${manager} ya no gestiona ${domain}.`);
        }catch(error: unknown){
            notify.failure(error, managerCopy);
        }
    };

    return (
        <Section title='Gestores' note='Pueden administrar los usuarios y alias de este dominio.'>
            {managers.data?.map((manager) => (
                <div key={manager.email} className='flex h-10 items-center gap-3 border-b border-line px-4'>
                    <Face name={localPart(manager.email)} />
                    <span className='min-w-0 flex-1 truncate text-sm'>{manager.email}</span>
                    <Tool icon={X} hint={`Quitar a ${manager.email}`} isDisabled={remove.loading} onPress={() => void dismiss(manager.email)} />
                </div>
            ))}
            <form noValidate onSubmit={form.handleSubmit} className='flex items-center gap-2 px-4 py-2'>
                <UserPlus className='size-4 shrink-0 text-muted' aria-hidden='true' />
                <input
                    name={email.name}
                    value={email.value}
                    onChange={(event) => email.onChange(event.target.value)}
                    onBlur={email.onBlur}
                    type='email'
                    aria-label='Email del nuevo gestor'
                    aria-invalid={email.isInvalid}
                    placeholder='Añadir gestor por email'
                    className='h-7 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint'
                />
                {email.errorMessage === undefined && form.submitError === null ? null : <span role='alert' className='truncate text-xs text-danger'>{email.errorMessage ?? form.submitError}</span>}
                <Tool type='submit' label='Añadir' tone='outline' isDisabled={form.submitting} />
            </form>
        </Section>
    );
};

export default ManagersSection;
