import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface User{
    email: string;
    comment: string | null;
    quotaBytes: number;
    quotaBytesUsed: number;
    globalAdmin: boolean;
    enabled: boolean;
    changePwNextLogin: boolean;
    enableImap: boolean;
    enablePop: boolean;
    allowSpoofing: boolean;
    forwardEnabled: boolean;
    forwardDestination: string[];
    forwardKeep: boolean;
    replyEnabled: boolean;
    replySubject: string | null;
    replyBody: string | null;
    replyStartdate: string | null;
    replyEnddate: string | null;
    displayedName: string | null;
    spamEnabled: boolean;
    spamMarkAsRead: boolean;
    spamThreshold: number;
}

export interface UserInput{
    email: string & tags.MinLength<1> & tags.Format<'email'>;
    rawPassword: string;
    displayedName: string;
    comment: string;
    quotaBytes: number & tags.Type<'int64'> & tags.Minimum<0>;
    globalAdmin: boolean;
    enabled: boolean;
    changePwNextLogin: boolean;
    enableImap: boolean;
    enablePop: boolean;
    allowSpoofing: boolean;
    forwardEnabled: boolean;
    forwardDestination: (string & tags.Format<'email'>)[];
    forwardKeep: boolean;
    replyEnabled: boolean;
    replySubject: string;
    replyBody: string;
    replyStartdate: (string & tags.Format<'date'>) | null;
    replyEnddate: (string & tags.Format<'date'>) | null;
    spamEnabled: boolean;
    spamMarkAsRead: boolean;
    spamThreshold: number & tags.Type<'int32'> & tags.Minimum<0> & tags.Maximum<100>;
}

export interface AdminInput{
    globalAdmin: boolean;
}

export const userRoutes = {
    list: get<User[]>('/users'),
    get: get<User>('/users/:email'),
    create: post<UserInput>('/users'),
    update: patch<UserInput>('/users/:email'),
    setAdmin: patch<AdminInput>('/users/:email'),
    remove: del('/users/:email')
};

export const UserErrors = defineErrors({
    domain: 'User',
    causes: {
        NotFound: 404,
        Exists: 409
    }
});
