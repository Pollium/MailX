import { MailAddress, MessageFull } from '@/modules/mail/contracts/mail';

export const nameOf = (address: MailAddress | undefined): string =>
    address === undefined ? '—' : address.name?.trim() || address.address;

export const formatAddress = (address: MailAddress): string =>
    address.name?.trim() ? `${address.name} <${address.address}>` : address.address;

export const listOf = (addresses: MailAddress[]): string =>
    addresses.length === 0 ? '—' : addresses.map(formatAddress).join(', ');

export const replyTargetsOf = (message: MessageFull): string[] =>
    (message.replyTo.length > 0 ? message.replyTo : message.from).map((address) => address.address);
