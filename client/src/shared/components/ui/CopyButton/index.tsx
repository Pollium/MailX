import Tool from '@/shared/components/ui/Tool';
import { notify } from '@/shared/services/toast';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const COPIED_MS = 1500;

const CopyButton = ({ value, label = 'Copiar' }: { value: string; label?: string }) => {
    const [isCopied, setCopied] = useState(false);

    const copy = async () => {
        try{
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), COPIED_MS);
        }catch{
            notify.error('El navegador no dejó copiar.');
        }
    };

    return <Tool icon={isCopied ? Check : Copy} hint={isCopied ? 'Copiado' : label} onPress={() => void copy()} />;
};

export default CopyButton;
