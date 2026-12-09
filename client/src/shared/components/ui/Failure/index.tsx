import Empty from '@/shared/components/ui/Empty';
import Tool from '@/shared/components/ui/Tool';
import { expireOnRefusal } from '@/modules/auth/services/expiry';
import { describeError, ErrorCopy } from '@pollium/readable-react/errors/copy';
import { RotateCw } from 'lucide-react';
import { useEffect } from 'react';

interface FailureProps{
    error: Error;
    onRetry: () => void;
    copy?: ErrorCopy;
}

const Failure = ({ error, onRetry, copy = describeError }: FailureProps) => {
    useEffect(() => {
        expireOnRefusal(error);
    }, [error]);

    return (
        <Empty>
            <div role='alert' className='flex flex-col items-center gap-3'>
                {copy(error) ?? error.message}
                <Tool icon={RotateCw} label='Reintentar' tone='outline' onPress={onRetry} />
            </div>
        </Empty>
    );
};

export default Failure;
