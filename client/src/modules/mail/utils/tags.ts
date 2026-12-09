import { MailTag } from '@/modules/mail/contracts/mail';

export const DEFAULT_TAG_COLOR = '#3b82f6';

export const TAG_COLORS: string[] = ['#ef4444', '#f97316', '#eab308', '#22c55e', DEFAULT_TAG_COLOR, '#a855f7', '#ec4899'];

export const tagsOf = (keywords: string[], tags: MailTag[]): MailTag[] =>
    tags.filter((tag) => keywords.includes(tag.keyword));
