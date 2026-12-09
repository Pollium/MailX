import TextInput from '@/shared/components/forms/TextInput';
import { parseCommaList } from '@/shared/utils/csv';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { useState } from 'react';

interface ListInputProps extends FieldBinding<string[]>{
    label: string;
    placeholder?: string;
    hint?: string;
}

const ListInput = ({ label, placeholder, hint = 'Separa varios con comas.', value, onChange, ...binding }: ListInputProps) => {
    const [text, setText] = useState(value.join(', '));

    return (
        <TextInput
            {...binding}
            label={label}
            placeholder={placeholder}
            hint={hint}
            value={text}
            onChange={(next) => {
                setText(next);
                onChange(parseCommaList(next));
            }}
        />
    );
};

export default ListInput;
