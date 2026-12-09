import NumberInput from '@/shared/components/forms/NumberInput';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

const MB = 1024 * 1024;

interface QuotaInputProps extends FieldBinding<number>{
    label: string;
}

const QuotaInput = ({ label, value, onChange, ...binding }: QuotaInputProps) => (
    <NumberInput
        {...binding}
        label={`${label} (MB)`}
        hint='0 sin límite'
        minValue={0}
        value={Math.round(value / MB)}
        onChange={(megabytes) => onChange(Number.isNaN(megabytes) ? Number.NaN : megabytes * MB)}
    />
);

export default QuotaInput;
