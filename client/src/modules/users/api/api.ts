import { createCrudApi } from '@/shared/services/crud';
import type {
    User,
    CreateUserPayload,
    UpdateUserInput,
} from '@/modules/users/contracts/user';

// Los usuarios se identifican por su email (id = email).
export const userApi = createCrudApi<User, CreateUserPayload, UpdateUserInput, string>('/users');
