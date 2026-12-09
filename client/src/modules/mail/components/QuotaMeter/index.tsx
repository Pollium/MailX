import Meter from '@/shared/components/ui/Meter';
import { meRoutes } from '@/modules/settings/contracts/settings';
import { formatBytes } from '@/shared/utils/format';
import { useQuery } from '@pollium/readable-react/query/useQuery';

const QuotaMeter = () => {
    const { data } = useQuery(meRoutes.get);
    if(data === null) return null;

    const { quotaBytes, quotaBytesUsed } = data;
    const isLimited = quotaBytes > 0;

    return (
        <div className='flex flex-col gap-1.5 px-2'>
            <span className='text-2xs tabular-nums text-muted'>
                {isLimited ? `${formatBytes(quotaBytesUsed)} de ${formatBytes(quotaBytes)}` : `${formatBytes(quotaBytesUsed)} usados`}
            </span>
            {isLimited ? <Meter used={quotaBytesUsed} total={quotaBytes} label='Espacio del buzón' /> : null}
        </div>
    );
};

export default QuotaMeter;
