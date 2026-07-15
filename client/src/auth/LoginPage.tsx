import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { loginSchema } from '@/shared';
import type { LoginInput } from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { ApiClientError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

function GradientPanel() {
    return (
        <div className="relative hidden overflow-hidden lg:block">
            {}
            <style>{`
                @keyframes openaiDrift {
                    0%   { transform: translate3d(-4%, -2%, 0) scale(1.1) rotate(0deg); }
                    50%  { transform: translate3d(4%, 3%, 0) scale(1.2) rotate(8deg); }
                    100% { transform: translate3d(-4%, -2%, 0) scale(1.1) rotate(0deg); }
                }
            `}</style>

            {}
            <div className="absolute inset-0 bg-[#f6f7f9]" />

            {}
            <div
                aria-hidden
                className="absolute inset-[-20%] blur-[40px]"
                style={{
                    animation: 'openaiDrift 26s ease-in-out infinite',
                    background:
                        'radial-gradient(35% 35% at 25% 30%, rgba(16,163,127,0.55), transparent 60%),' +
                        'radial-gradient(40% 40% at 75% 25%, rgba(99,102,241,0.45), transparent 60%),' +
                        'radial-gradient(45% 45% at 70% 75%, rgba(236,72,153,0.40), transparent 60%),' +
                        'radial-gradient(40% 40% at 25% 80%, rgba(56,189,248,0.45), transparent 60%),' +
                        'radial-gradient(30% 30% at 50% 50%, rgba(253,224,71,0.35), transparent 60%)',
                }}
            />
            {}
            <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_50%,transparent_30%,rgba(255,255,255,0.35))]"
            />

            {}
            <div className="absolute left-12 top-12 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white/60 text-sm font-semibold text-black/80 backdrop-blur">
                    M
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-black/55">
                    Mailu
                </span>
            </div>
        </div>
    );
}

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = React.useState(false);

    const form = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    const onSubmit = async (values: LoginInput) => {
        try {
            await login(values.email, values.password);
            navigate('/', { replace: true });
        } catch (error) {
            if (error instanceof ApiClientError) {
                if (error.fields) {
                    for (const [field, message] of Object.entries(error.fields)) {
                        form.setError(field as keyof LoginInput, { message });
                    }
                }
                toast.error(error.message);
                return;
            }
            toast.error('No se pudo iniciar sesión. Inténtalo de nuevo.');
        }
    };

    const submitting = form.formState.isSubmitting;

    return (
        <main className="grid min-h-screen w-full bg-background lg:grid-cols-[1.05fr_1fr]">
            <GradientPanel />

            {}
            <div className="relative flex flex-col justify-center px-6 py-12 sm:px-12">
                <div className="mx-auto w-full max-w-sm animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700">
                    <div className="mb-8">
                        <h1 className="text-3xl font-semibold tracking-tight">
                            Inicia sesión
                        </h1>
                    </div>

                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="space-y-5"
                            noValidate
                        >
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem className="space-y-1.5">
                                        <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                            Email
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                autoComplete="username"
                                                autoFocus
                                                placeholder="tu@dominio.com"
                                                className="h-12 rounded-lg border-input/70 bg-transparent text-base shadow-none transition-colors focus-visible:border-foreground focus-visible:ring-0"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem className="space-y-1.5">
                                        <FormLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                            Contraseña
                                        </FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    type={showPassword ? 'text' : 'password'}
                                                    autoComplete="current-password"
                                                    placeholder="••••••••"
                                                    className="h-12 rounded-lg border-input/70 bg-transparent pr-11 text-base shadow-none transition-colors focus-visible:border-foreground focus-visible:ring-0"
                                                    {...field}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((v) => !v)}
                                                    tabIndex={-1}
                                                    aria-label={
                                                        showPassword
                                                            ? 'Ocultar contraseña'
                                                            : 'Mostrar contraseña'
                                                    }
                                                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                disabled={submitting}
                                className={cn(
                                    'group h-12 w-full rounded-lg text-sm font-medium',
                                    'transition-all duration-200 active:scale-[0.99]',
                                )}
                            >
                                {submitting ? (
                                    <Spinner />
                                ) : (
                                    <>
                                        Entrar
                                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </Form>
                </div>
            </div>
        </main>
    );
}
