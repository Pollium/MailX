import { createCrudApi } from '@/shared/services/crud';
import type {
    User,
    CreateUserInput,
    UpdateUserInput,
} from '@/modules/users/contracts/user';

// Los usuarios se identifican por su email (id = email).
export const userApi = createCrudApi<User, CreateUserInput, UpdateUserInput, string>('/users');
