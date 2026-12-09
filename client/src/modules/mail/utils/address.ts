import { MailAddress, MessageFull } from '@/modules/mail/contracts/mail';

export const nameOf = (address: MailAddress | undefined): string =>
    address === undefined ? '—' : address.name?.trim() || address.address;

export const formatAddress = (address: MailAddress): string =>
    address.name?.trim() ? `${address.name} <${address.address}>` : address.address;

export const listOf = (addresses: MailAddress[]): string =>
    addresses.length === 0 ? '—' : addresses.map(formatAddress).join(', ');

export const replyTargetsOf = (message: MessageFull): string[] =>
    (message.replyTo.length > 0 ? message.replyTo : message.from).map((address) => address.address);

const isSelf = (address: MailAddress, self: string): boolean => address.address.toLowerCase() === self.toLowerCase();

export const recipientsOf = (message: Pick<MessageFull, 'to' | 'cc'>, self: string): string => {
    const names = [...message.to, ...message.cc].map((address) => isSelf(address, self) ? 'mí' : nameOf(address));
    return names.length === 0 ? '—' : names.join(', ');
};

export const sendersOf = (messages: Pick<MessageFull, 'from'>[]): MailAddress[] =>
    [...new Map(messages.flatMap((message) => message.from).map((address) => [address.address.toLowerCase(), address])).values()];
