import Toggle from '@/shared/components/forms/Toggle';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface InsetToggleProps extends Pick<FieldBinding<boolean>, 'name' | 'value' | 'onChange'>{
    label: string;
    hint?: string;
}

const InsetToggle = (props: InsetToggleProps) => (
    <div className='flex min-h-11 items-center px-4 py-2.5'>
        <Toggle {...props} />
    </div>
);

export default InsetToggle;
