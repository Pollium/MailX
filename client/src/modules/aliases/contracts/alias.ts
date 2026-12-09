import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface Alias{
    email: string;
    destination: string[];
    comment: string | null;
    wildcard: boolean;
}

export interface AliasInput{
    email: string & tags.MinLength<1>;
    destination: (string & tags.Format<'email'>)[] & tags.MinItems<1>;
    comment: string;
    wildcard: boolean;
}

export const aliasRoutes = {
    list: get<Alias[]>('/aliases'),
    create: post<AliasInput>('/aliases'),
    update: patch<AliasInput>('/aliases/:email'),
    remove: del('/aliases/:email')
};

export const AliasErrors = defineErrors({
    domain: 'Alias',
    causes: {
        NotFound: 404,
        Exists: 409
    }
});
