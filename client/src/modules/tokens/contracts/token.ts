import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface Token{
    id: number;
    email: string;
    comment: string | null;
    authorizedIps: string[];
    createdAt: string | null;
    updatedAt: string | null;
}

export interface CreatedToken extends Token{
    token: string;
}

export interface TokenInput{
    email: string & tags.MinLength<1> & tags.Format<'email'>;
    comment: string;
    authorizedIps: string[];
}

export const tokenRoutes = {
    list: get<Token[]>('/tokens'),
    create: post<TokenInput, CreatedToken>('/tokens'),
    update: patch<TokenInput, undefined>('/tokens/:id'),
    remove: del('/tokens/:id')
};

export const TokenErrors = defineErrors({
    domain: 'Token',
    causes: {
        NotFound: 404
    }
});
