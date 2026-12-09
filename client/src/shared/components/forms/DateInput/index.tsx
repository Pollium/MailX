import TextInput from '@/shared/components/forms/TextInput';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface DateInputProps extends FieldBinding<string | null>{
    label: string;
}

const DateInput = ({ label, value, onChange, ...binding }: DateInputProps) => (
    <TextInput {...binding} label={label} type='date' value={value ?? ''} onChange={(next) => onChange(next === '' ? null : next)} />
);

export default DateInput;
