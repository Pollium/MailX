import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';

import { cn } from '@/lib/utils';

interface PopoverContextValue {
    open: boolean;
    setOpen: (open: boolean) => void;
}
const PopoverContext = React.createContext<PopoverContextValue | null>(null);

function usePopover(): PopoverContextValue {
    const ctx = React.useContext(PopoverContext);
    if (!ctx) throw new Error('Popover.* debe usarse dentro de <Popover>');
    return ctx;
}

interface PopoverProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    children: React.ReactNode;
}

function Popover({ open: controlled, onOpenChange, className, children }: PopoverProps) {
    const [uncontrolled, setUncontrolled] = React.useState(false);
    const open = controlled ?? uncontrolled;
    const setOpen = React.useCallback(
        (next: boolean) => {
            onOpenChange?.(next);
            if (controlled === undefined) setUncontrolled(next);
        },
        [controlled, onOpenChange],
    );

    const ref = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDoc);
            document.removeEventListener('keydown', onKey);
        };
    }, [open, setOpen]);

    return (
        <PopoverContext.Provider value={{ open, setOpen }}>
            <div ref={ref} className={cn('relative inline-flex', className)}>
                {children}
            </div>
        </PopoverContext.Provider>
    );
}

interface PopoverTriggerProps extends React.HTMLAttributes<HTMLElement> {
    asChild?: boolean;
}

const PopoverTrigger = React.forwardRef<HTMLElement, PopoverTriggerProps>(
    ({ asChild, onClick, ...props }, ref) => {
        const { open, setOpen } = usePopover();
        const handleClick = (e: React.MouseEvent<HTMLElement>) => {
            onClick?.(e as React.MouseEvent<HTMLButtonElement>);
            setOpen(!open);
        };
        if (asChild) {
            return <Slot ref={ref} onClick={handleClick} {...props} />;
        }
        return (
            <button
                ref={ref as React.Ref<HTMLButtonElement>}
                type="button"
                onClick={handleClick}
                {...props}
            />
        );
    },
);
PopoverTrigger.displayName = 'PopoverTrigger';

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';

interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
    side?: Side;
    align?: Align;
}

function placement(side: Side, align: Align): string {
    const sideClass = {
        bottom: 'top-full mt-2',
        top: 'bottom-full mb-2',
        right: 'left-full ml-2',
        left: 'right-full mr-2',
    }[side];

    const vertical = side === 'left' || side === 'right';
    const alignClass = vertical
        ? { start: 'top-0', center: 'top-1/2 -translate-y-1/2', end: 'bottom-0' }[align]
        : { start: 'left-0', center: 'left-1/2 -translate-x-1/2', end: 'right-0' }[align];

    return cn(sideClass, alignClass);
}

const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
    ({ className, side = 'bottom', align = 'center', ...props }, ref) => {
        const { open } = usePopover();
        if (!open) return null;
        return (
            <div
                ref={ref}
                role="dialog"
                className={cn(
                    'absolute z-50 min-w-[8rem] rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95',
                    placement(side, align),
                    className,
                )}
                {...props}
            />
        );
    },
);
PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent };
