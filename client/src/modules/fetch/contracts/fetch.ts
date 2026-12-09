import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export type FetchProtocol = 'imap' | 'pop3';

export interface Fetch{
    id: number;
    userEmail: string;
    protocol: FetchProtocol;
    host: string;
    port: number;
    tls: boolean;
    username: string;
    keep: boolean;
    scan: boolean;
    folders: string[];
    lastCheck: string | null;
    error: string | null;
}

export interface FetchInput{
    userEmail: string & tags.MinLength<1> & tags.Format<'email'>;
    protocol: FetchProtocol;
    host: string & tags.MinLength<1>;
    port: number & tags.Type<'int32'> & tags.Minimum<1> & tags.Maximum<65535>;
    tls: boolean;
    username: string & tags.MinLength<1>;
    password: string;
    keep: boolean;
    scan: boolean;
    folders: string[];
}

export const fetchRoutes = {
    list: get<Fetch[]>('/fetch'),
    create: post<FetchInput>('/fetch'),
    update: patch<FetchInput>('/fetch/:id'),
    remove: del('/fetch/:id')
};

export const FetchErrors = defineErrors({
    domain: 'Fetch',
    causes: {
        NotFound: 404
    }
});
