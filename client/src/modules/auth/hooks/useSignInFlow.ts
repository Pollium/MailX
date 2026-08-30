import { useRequest } from 'alova/client';
import { useNavigate } from 'react-router-dom';
import { useForm } from '@/shared/hooks/forms/useForm';
import { useAuthStore } from '@/modules/auth/store/auth';
import { authApi } from '@/modules/auth/api/api';
import { SignInSchema } from '@/modules/auth/contracts/auth';

export const useSignInFlow = () => {
    const navigate = useNavigate();
    const setSession = useAuthStore((state) => state.setSession);
    const login = useRequest(authApi.login, { immediate: false });

    const form = useForm({
        schema: SignInSchema,
        initialValues: { email: '', password: '' },
        onSubmit: async (values) => {
            const user = await login.send(values);
            setSession(user);
            navigate('/', { replace: true });
        },
    });

    return { form };
};
