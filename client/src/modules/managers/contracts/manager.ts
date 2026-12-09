import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface Manager{
    email: string;
}

export interface ManagerInput{
    email: string & tags.MinLength<1> & tags.Format<'email'>;
}

export const managerRoutes = {
    list: get<Manager[]>('/domains/:domain/managers'),
    add: post<ManagerInput>('/domains/:domain/managers'),
    remove: del('/domains/:domain/managers/:email')
};

export const ManagerErrors = defineErrors({
    domain: 'Manager',
    causes: {
        Exists: 409,
        NotFound: 404
    }
});
