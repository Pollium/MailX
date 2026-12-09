import { expireOnRefusal } from '@/modules/auth/services/expiry';
import { toast } from '@heroui/react';
import { describeError, ErrorCopy } from '@pollium/readable-react/errors/copy';
import { toError } from '@pollium/readable-react/http/ApiError';

export const notify = {
    success: (message: string) => toast.success(message),
    error: (message: string) => toast.danger(message),
    warning: (message: string) => toast.warning(message),
    info: (message: string) => toast.info(message),
    failure: (cause: unknown, copy: ErrorCopy = describeError) => {
        const error = toError(cause);
        expireOnRefusal(error);
        toast.danger(copy(error) ?? error.message);
    }
};
