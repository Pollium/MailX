import InsetField from '@/shared/components/forms/InsetField';
import InsetGroup from '@/shared/components/forms/InsetGroup';
import InsetLimit from '@/shared/components/forms/InsetLimit';
import InsetToggle from '@/shared/components/forms/InsetToggle';
import StepsPage, { Step } from '@/shared/components/layout/StepsPage';
import { DomainInput, domainRoutes } from '@/modules/domains/contracts/domain';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { inputOf, validateNewDomain } from '@/modules/domains/utils/domainInput';
import { useSteps } from '@/shared/hooks/useSteps';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { ApiError } from '@pollium/readable-react/http/ApiError';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useNavigate } from 'react-router-dom';

const MB = 1024 * 1024;

const STEPS: Step[] = [
    { name: 'Dominio', heading: 'Añade un dominio', description: 'El nombre con el que se recibirá el correo, como ejemplo.com.' },
    { name: 'Límites', heading: 'Pon límites', description: 'Deja vacío lo que no quieras limitar. Se puede cambiar más tarde.' }
];

const FIELDS: (keyof DomainInput & string)[][] = [
    ['name', 'comment'],
    ['maxUsers', 'maxAliases', 'maxQuotaBytes', 'signupEnabled']
];

const nameOf = (input: DomainInput): string => input.name.trim().toLowerCase();

const NewDomain = () => {
    const navigate = useNavigate();
    const create = useMutation(domainRoutes.create);
    const form = useForm({
        initial: inputOf(null),
        validate: validateNewDomain,
        copy: domainCopy,
        fieldOf: { 'Domain::Exists': 'name' },
        submit: (body: DomainInput) => create.run({ body: { ...body, name: nameOf(body) } }),
        onFail: (error) => {
            if(error instanceof ApiError && error.code === 'Domain::Exists') steps.showField('name');
        },
        onDone: (_, input) => {
            notify.success(`${nameOf(input)} añadido. Ahora configura sus registros DNS.`);
            void navigate(`/domains/${encodeURIComponent(nameOf(input))}`);
        }
    });
    const steps = useSteps(FIELDS, form.validateFields, form.handleSubmit);

    return (
        <StepsPage
            title='Nuevo dominio'
            back={{ to: '/domains', label: 'Dominios' }}
            steps={STEPS}
            step={steps.step}
            submitLabel='Añadir dominio'
            submitting={form.submitting}
            submitError={form.submitError}
            onPrevious={steps.previous}
            onSubmit={steps.onSubmit}
        >
            {steps.step === 0 ? (
                <InsetGroup footer='Después te diremos qué registros DNS crear para que el correo llegue.'>
                    <InsetField {...form.field('name')} label='Dominio' placeholder='ejemplo.com' autoComplete='off' autoFocus />
                    <InsetField {...form.field('comment')} label='Comentario' placeholder='Opcional' />
                </InsetGroup>
            ) : (
                <>
                    <InsetGroup title='Cuántos'>
                        <InsetLimit {...form.field('maxUsers')} label='Usuarios' unlimited={-1} />
                        <InsetLimit {...form.field('maxAliases')} label='Alias' unlimited={-1} />
                    </InsetGroup>
                    <InsetGroup title='Espacio' footer='El máximo que puede tener cada buzón de este dominio.'>
                        <InsetLimit {...form.field('maxQuotaBytes')} label='Por buzón' unlimited={0} scale={MB} unit='MB' />
                    </InsetGroup>
                    <InsetGroup>
                        <InsetToggle {...form.field('signupEnabled')} label='Registro abierto' hint='Cualquiera puede crearse una cuenta en este dominio.' />
                    </InsetGroup>
                </>
            )}
        </StepsPage>
    );
};

export default NewDomain;
