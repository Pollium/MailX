import { useState } from 'react';
import { Button, Tooltip } from '@heroui/react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
    value: string;
    label?: string;
}

export const CopyButton = ({ value, label = 'Copiar' }: CopyButtonProps) => {
    const [copied, setCopied] = useState(false);

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // El navegador puede rechazar el acceso al portapapeles; se ignora.
        }
    };

    return (
        <Tooltip>
            <Button
                type='button'
                variant='ghost'
                size='sm'
                isIconOnly
                aria-label={label}
                onPress={() => void onCopy()}
                className='h-7 w-7 shrink-0'
            >
                {copied ? (
                    <Check className='h-3.5 w-3.5 text-emerald-600' />
                ) : (
                    <Copy className='h-3.5 w-3.5' />
                )}
            </Button>
            <Tooltip.Content>{copied ? 'Copiado' : label}</Tooltip.Content>
        </Tooltip>
    );
};
