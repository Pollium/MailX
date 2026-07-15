import * as React from 'react';

import { cn } from '@/lib/utils';

interface AvatarContextValue {
    imageLoaded: boolean;
    setImageLoaded: (loaded: boolean) => void;
}
const AvatarContext = React.createContext<AvatarContextValue | null>(null);

const Avatar = React.forwardRef<
    HTMLSpanElement,
    React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => {
    const [imageLoaded, setImageLoaded] = React.useState(false);
    return (
        <AvatarContext.Provider value={{ imageLoaded, setImageLoaded }}>
            <span
                ref={ref}
                className={cn(
                    'relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full',
                    className,
                )}
                {...props}
            />
        </AvatarContext.Provider>
    );
});
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef<
    HTMLImageElement,
    React.ImgHTMLAttributes<HTMLImageElement>
>(({ className, onLoad, onError, ...props }, ref) => {
    const ctx = React.useContext(AvatarContext);
    return (
        <img
            ref={ref}
            className={cn('aspect-square h-full w-full object-cover', className)}
            onLoad={(e) => {
                ctx?.setImageLoaded(true);
                onLoad?.(e);
            }}
            onError={(e) => {
                ctx?.setImageLoaded(false);
                onError?.(e);
            }}
            {...props}
        />
    );
});
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef<
    HTMLSpanElement,
    React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => {
    const ctx = React.useContext(AvatarContext);
    if (ctx?.imageLoaded) return null;
    return (
        <span
            ref={ref}
            className={cn(
                'flex h-full w-full items-center justify-center rounded-full bg-muted text-sm font-medium',
                className,
            )}
            {...props}
        />
    );
});
AvatarFallback.displayName = 'AvatarFallback';

export { Avatar, AvatarImage, AvatarFallback };
