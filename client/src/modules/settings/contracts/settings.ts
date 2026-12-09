import { defineErrors } from '@pollium/readable-contracts/errors';
import { get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export const MIN_PASSWORD_LENGTH = 8;

export interface MySettings{
    email: string;
    displayedName: string | null;
    forwardEnabled: boolean;
    forwardDestination: string[];
    forwardKeep: boolean;
    replyEnabled: boolean;
    replySubject: string | null;
    replyBody: string | null;
    replyStartdate: string | null;
    replyEnddate: string | null;
    spamEnabled: boolean;
    spamThreshold: number;
    quotaBytes: number;
    quotaBytesUsed: number;
}

export interface ProfileInput{
    displayedName: string;
}

export interface ReplyInput{
    replyEnabled: boolean;
    replySubject: string;
    replyBody: string;
    replyStartdate: (string & tags.Format<'date'>) | null;
    replyEnddate: (string & tags.Format<'date'>) | null;
}

export interface ForwardInput{
    forwardEnabled: boolean;
    forwardKeep: boolean;
    forwardDestination: (string & tags.Format<'email'>)[];
}

export interface SpamInput{
    spamEnabled: boolean;
    spamThreshold: number & tags.Type<'int32'> & tags.Minimum<0> & tags.Maximum<100>;
}

export interface PasswordInput{
    currentPassword: string & tags.MinLength<1>;
    newPassword: string & tags.MinLength<typeof MIN_PASSWORD_LENGTH>;
}

export const meRoutes = {
    get: get<MySettings>('/me'),
    profile: patch<ProfileInput>('/me'),
    reply: patch<ReplyInput>('/me'),
    forward: patch<ForwardInput>('/me'),
    spam: patch<SpamInput>('/me'),
    password: post<PasswordInput>('/me/password')
};

export const PasswordErrors = defineErrors({
    domain: 'Password',
    causes: {
        WrongCurrent: 403,
        TooShort: 400
    }
});
