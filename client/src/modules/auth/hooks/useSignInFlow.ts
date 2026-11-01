import { useNavigate } from 'react-router-dom';
import { useForm } from '@/shared/hooks/forms/useForm';
import { signIn } from '@/modules/auth/services/session';
import { SignInSchema } from '@/modules/auth/contracts/auth';

export const useSignInFlow = () => {
    const navigate = useNavigate();

    const form = useForm({
        schema: SignInSchema,
        initialValues: { email: '', password: '' },
        onSubmit: async (values) => {
            await signIn(values);
            navigate('/', { replace: true });
        },
    });

    return { form };
};
