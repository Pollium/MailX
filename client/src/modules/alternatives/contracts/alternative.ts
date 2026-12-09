import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface Alternative{
    name: string;
    domain: string;
}

export interface AlternativeInput{
    name: string & tags.MinLength<1>;
    domain: string & tags.MinLength<1>;
}

export const alternativeRoutes = {
    list: get<Alternative[]>('/alternatives'),
    create: post<AlternativeInput>('/alternatives'),
    remove: del('/alternatives/:name')
};

export const AlternativeErrors = defineErrors({
    domain: 'Alternative',
    causes: {
        NotFound: 404,
        Exists: 409
    }
});
