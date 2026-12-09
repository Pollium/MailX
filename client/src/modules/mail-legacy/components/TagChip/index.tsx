import { cn } from '@/shared/utils/cn';
import type { MailTag } from '@/modules/mail-legacy/contracts/mail';

export function tagMap(tags: MailTag[] | undefined): Map<string, MailTag> {
    const map = new Map<string, MailTag>();
    for (const t of tags ?? []) map.set(t.keyword, t);
    return map;
}

interface TagChipProps {
    tag: MailTag;
    className?: string;
}

export function TagChip({ tag, className }: TagChipProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none',
                className,
            )}
            style={{
                borderColor: `${tag.color}55`,
                backgroundColor: `${tag.color}14`,
                color: tag.color,
            }}
        >
            <span
                className='h-1.5 w-1.5 shrink-0 rounded-full'
                style={{ backgroundColor: tag.color }}
            />
            <span className='max-w-[120px] truncate'>{tag.name}</span>
        </span>
    );
}

export function MessageTags({
    keywords,
    tags,
    className,
}: {
    keywords: string[];
    tags: Map<string, MailTag>;
    className?: string;
}) {
    const matched = keywords
        .map((kw) => tags.get(kw))
        .filter((t): t is MailTag => Boolean(t));
    if (matched.length === 0) return null;
    return (
        <span className={cn('inline-flex flex-wrap items-center gap-1', className)}>
            {matched.map((tag) => (
                <TagChip key={tag.keyword} tag={tag} />
            ))}
        </span>
    );
}
