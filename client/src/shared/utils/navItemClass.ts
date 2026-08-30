export const navItemClass = (active: boolean): string =>
    `relative isolate flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none ${
        active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
    }`;
