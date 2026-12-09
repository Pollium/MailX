import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface Relay{
    name: string;
    smtp: string | null;
    comment: string | null;
}

export interface RelayInput{
    name: string & tags.MinLength<1>;
    smtp: string;
    comment: string;
}

export const relayRoutes = {
    list: get<Relay[]>('/relays'),
    create: post<RelayInput>('/relays'),
    update: patch<RelayInput>('/relays/:name'),
    remove: del('/relays/:name')
};

export const RelayErrors = defineErrors({
    domain: 'Relay',
    causes: {
        NotFound: 404,
        Exists: 409
    }
});
