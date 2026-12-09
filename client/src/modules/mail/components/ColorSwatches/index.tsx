import { TAG_COLORS } from '@/modules/mail/utils/tags';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface ColorSwatchesProps extends FieldBinding<string>{
    label: string;
}

const ColorSwatches = ({ label, value, onChange }: ColorSwatchesProps) => (
    <div role='radiogroup' aria-label={label} className='flex flex-col gap-1.5'>
        <span className='text-xs text-muted'>{label}</span>
        <span className='flex items-center gap-1.5'>
            {TAG_COLORS.map((color) => (
                <button
                    key={color}
                    type='button'
                    role='radio'
                    aria-checked={value === color}
                    aria-label={color}
                    onClick={() => onChange(color)}
                    className={`size-6 rounded-full ring-offset-2 ring-offset-raised transition-shadow ${value === color ? 'ring-2 ring-foreground/60' : 'hover:ring-2 hover:ring-line'}`}
                    style={{ backgroundColor: color }}
                />
            ))}
        </span>
    </div>
);

export default ColorSwatches;
