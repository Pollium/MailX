import { MailErrors } from '@/modules/mail/contracts/mail';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const mailCopy = copyFor(MailErrors, {
    MessageNotFound: 'Ese mensaje ya no está en la carpeta.',
    AttachmentNotFound: 'Ese adjunto ya no está en el mensaje.'
});
