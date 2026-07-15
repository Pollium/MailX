import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createTokenSchema } from '@/shared';
import type { CreateTokenInput, CreatedToken, Token } from '@/shared';

import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { parseCommaList, useResetOnOpen } from '@/lib/form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    FormControl,
    FormDescription,
    FormItem,
    FormLabel,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { CommentField, FormTextField } from '@/components/ui/form-fields';
import { useCreateToken, useUpdateToken } from '@/features/tokens/api';

interface TokenFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    token?: Token | null;
}

const EMPTY_VALUES: CreateTokenInput = {
    email: '',
    comment: '',
    authorizedIps: [],
};

export function TokenFormDialog({
    open,
    onOpenChange,
    token,
}: TokenFormDialogProps) {
    const isEdit = Boolean(token);
    const createMutation = useCreateToken();
    const updateMutation = useUpdateToken();

    const [createdToken, setCreatedToken] = React.useState<CreatedToken | null>(
        null,
    );
    const [copied, setCopied] = React.useState(false);

    const [ipsText, setIpsText] = React.useState('');

    const form = useForm<CreateTokenInput>({
        resolver: zodResolver(createTokenSchema),
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [token], () => {
        setCreatedToken(null);
        setCopied(false);
        if (token) {
            form.reset({
                email: token.email,
                comment: token.comment ?? '',
                authorizedIps: token.authorizedIps,
            });
            setIpsText(token.authorizedIps.join(', '));
        } else {
            form.reset(EMPTY_VALUES);
            setIpsText('');
        }
    });

    const copyToken = async () => {
        if (!createdToken) return;
        try {
            await navigator.clipboard.writeText(createdToken.token);
            setCopied(true);
            toast.success('Token copiado al portapapeles.');
        } catch {
            toast.error('No se pudo copiar; cópialo manualmente.');
        }
    };

    if (createdToken) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Token creado</DialogTitle>
                        <DialogDescription>
                            Cópialo ahora: no se volverá a mostrar.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 rounded-md border bg-muted p-3">
                            <code className="flex-1 break-all font-mono text-sm">
                                {createdToken.token}
                            </code>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Copiar token"
                                onClick={() => void copyToken()}
                            >
                                {copied ? (
                                    <Check className="h-4 w-4" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Guárdalo en un lugar seguro. Por seguridad, Mailu no almacena el
                            valor en claro.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button type="button" onClick={() => onOpenChange(false)}>
                            Hecho
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <CrudFormDialog
            open={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            isPending={createMutation.isPending || updateMutation.isPending}
            title={{ create: 'Nuevo token', edit: 'Editar token' }}
            description={{
                create: 'Crea una contraseña de aplicación para un usuario.',
                edit: 'Modifica el comentario y las IPs autorizadas del token.',
            }}
            onSubmit={async (values) => {
                const payload: CreateTokenInput = {
                    ...values,
                    authorizedIps: parseCommaList(ipsText),
                };
                if (token) {
                    await updateMutation.mutateAsync({
                        id: token.id,
                        input: {
                            comment: payload.comment,
                            authorizedIps: payload.authorizedIps,
                        },
                    });
                    toast.success('Token actualizado.');
                } else {
                    const created = await createMutation.mutateAsync(payload);
                    toast.success('Token creado.');
                    setCreatedToken(created);
                    return 'keep-open';
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="email"
                label="Usuario (email)"
                placeholder="usuario@example.com"
                disabled={isEdit}
                description="Dueño del token de aplicación."
            />
            <CommentField control={form.control} />
            {}
            <FormItem>
                <FormLabel>IPs autorizadas</FormLabel>
                <FormControl>
                    <Input
                        placeholder="10.0.0.1, 192.168.1.0/24"
                        value={ipsText}
                        onChange={(e) => setIpsText(e.target.value)}
                    />
                </FormControl>
                <FormDescription>
                    Lista separada por comas. Vacío = cualquier origen.
                </FormDescription>
            </FormItem>
        </CrudFormDialog>
    );
}
