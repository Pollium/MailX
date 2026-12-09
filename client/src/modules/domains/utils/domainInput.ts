import { Domain, DomainInput } from '@/modules/domains/contracts/domain';
import { Validation, ValidationError } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

const UNLIMITED = -1;
const DOMAIN = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export const inputOf = (domain: Domain | null): DomainInput => ({
    name: domain?.name ?? '',
    comment: domain?.comment ?? '',
    maxUsers: domain?.maxUsers ?? UNLIMITED,
    maxAliases: domain?.maxAliases ?? UNLIMITED,
    maxQuotaBytes: domain?.maxQuotaBytes ?? 0,
    signupEnabled: domain?.signupEnabled ?? false
});

const validateInput = typia.createValidate<DomainInput>();

const nameError = (name: string): ValidationError[] => {
    if(name === '') return [{ path: '$input.name', expected: 'domain', value: name, description: 'Escribe el dominio.' }];
    return DOMAIN.test(name) ? [] : [{ path: '$input.name', expected: 'domain', value: name, description: 'Escríbelo como ejemplo.com, sin @ ni http.' }];
};

export const validateNewDomain = (input: DomainInput): Validation => {
    const name = input.name.trim().toLowerCase();
    const result = validateInput({ ...input, name });
    const errors = [...nameError(name), ...result.success ? [] : result.errors.filter((error) => error.path !== '$input.name')];
    return errors.length === 0 ? { success: true } : { success: false, errors };
};
