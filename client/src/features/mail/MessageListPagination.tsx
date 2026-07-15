import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

interface MessageListPaginationProps {
    total: number;
    page: number;
    pageSize: number;
    onPrev: () => void;
    onNext: () => void;
}

export function MessageListPagination({
    total,
    page,
    pageSize,
    onPrev,
    onNext,
}: MessageListPaginationProps) {
    const hasPrev = page > 0;
    const hasNext = (page + 1) * pageSize < total;

    return (
        <>
            <Tooltip label="Anteriores" side="bottom">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={!hasPrev}
                    onClick={onPrev}
                    aria-label="Página anterior"
                >
                    <span className="text-base leading-none">‹</span>
                </Button>
            </Tooltip>
            <Tooltip label="Siguientes" side="bottom">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={!hasNext}
                    onClick={onNext}
                    aria-label="Página siguiente"
                >
                    <span className="text-base leading-none">›</span>
                </Button>
            </Tooltip>
        </>
    );
}
