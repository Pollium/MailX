import { User, UserInput } from '@/modules/users/contracts/user';
import { Validation, ValidationError } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

const SPAM_THRESHOLD = 80;

export const inputOf = (user: User | null): UserInput => ({
    email: user?.email ?? '',
    rawPassword: '',
    displayedName: user?.displayedName ?? '',
    comment: user?.comment ?? '',
    quotaBytes: user?.quotaBytes ?? 0,
    globalAdmin: user?.globalAdmin ?? false,
    enabled: user?.enabled ?? true,
    changePwNextLogin: user?.changePwNextLogin ?? false,
    enableImap: user?.enableImap ?? true,
    enablePop: user?.enablePop ?? true,
    allowSpoofing: user?.allowSpoofing ?? false,
    forwardEnabled: user?.forwardEnabled ?? false,
    forwardDestination: user?.forwardDestination ?? [],
    forwardKeep: user?.forwardKeep ?? true,
    replyEnabled: user?.replyEnabled ?? false,
    replySubject: user?.replySubject ?? '',
    replyBody: user?.replyBody ?? '',
    replyStartdate: user?.replyStartdate ?? null,
    replyEnddate: user?.replyEnddate ?? null,
    spamEnabled: user?.spamEnabled ?? true,
    spamMarkAsRead: user?.spamMarkAsRead ?? false,
    spamThreshold: user?.spamThreshold ?? SPAM_THRESHOLD
});

const validateInput = typia.createValidate<UserInput>();

const NO_PASSWORD: ValidationError = { path: '$input.rawPassword', expected: 'password', value: '', description: 'Elige una contraseña.' };

const described = (error: ValidationError): ValidationError => error.path === '$input.email'
    ? { ...error, description: error.value === '' ? 'Escribe la dirección.' : 'Esa dirección no parece válida.' }
    : error;

export const validateNewUser = (input: UserInput): Validation => {
    const result = validateInput({ ...input, email: input.email.trim().toLowerCase() });
    const errors = [...result.success ? [] : result.errors.map(described), ...input.rawPassword === '' ? [NO_PASSWORD] : []];
    return errors.length === 0 ? { success: true } : { success: false, errors };
};
