import { Button, Tooltip } from '@heroui/react';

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
            <Tooltip delay={0} closeDelay={0}>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='h-8 w-8'
                    isDisabled={!hasPrev}
                    onPress={onPrev}
                    aria-label='Página anterior'
                >
                    <span className='text-base leading-none'>‹</span>
                </Button>
                <Tooltip.Content placement='bottom'>Anteriores</Tooltip.Content>
            </Tooltip>
            <Tooltip delay={0} closeDelay={0}>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='h-8 w-8'
                    isDisabled={!hasNext}
                    onPress={onNext}
                    aria-label='Página siguiente'
                >
                    <span className='text-base leading-none'>›</span>
                </Button>
                <Tooltip.Content placement='bottom'>Siguientes</Tooltip.Content>
            </Tooltip>
        </>
    );
}
