import type { CreateUserInput, UpdateUserInput, User } from '@/shared';

import { createCrudHooks } from '@/lib/crud';

const USERS_KEY = ['users'] as const;

const crud = createCrudHooks<User, CreateUserInput, UpdateUserInput>(
    '/users',
    USERS_KEY,
);

export const useUsers = crud.useList;
export const useCreateUser = crud.useCreate;
export const useUpdateUser = crud.useUpdate;
export const useDeleteUser = crud.useDelete;
