import { KbdContent, KbdRoot } from '@heroui/react';

const Keys = ({ keys }: { keys: string[] }) => (
    <span className='flex shrink-0 items-center gap-1'>
        {keys.map((key) => (
            <KbdRoot key={key} className='h-4.5 min-w-4.5 rounded-sm border border-line bg-transparent px-1 text-micro font-medium text-muted shadow-none'>
                <KbdContent>{key}</KbdContent>
            </KbdRoot>
        ))}
    </span>
);

export default Keys;
