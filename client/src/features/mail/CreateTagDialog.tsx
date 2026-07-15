import * as React from 'react';
import { toast } from 'sonner';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { useCreateTag } from '@/features/mail/api';
import { TAG_COLORS } from '@/features/mail/utils';

export function CreateTagDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [name, setName] = React.useState('');
    const [color, setColor] = React.useState<string>(TAG_COLORS[0].value);
    const createTag = useCreateTag();

    React.useEffect(() => {
        if (open) {
            setName('');
            setColor(TAG_COLORS[0].value);
        }
    }, [open]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error('Escribe un nombre de etiqueta.');
            return;
        }
        try {
            await createTag.mutateAsync({ name: name.trim(), color });
            toast.success('Etiqueta creada.');
            onOpenChange(false);
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo crear.'));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Nueva etiqueta</DialogTitle>
                    <DialogDescription>
                        Crea una etiqueta de color para clasificar tus mensajes.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="tag-name">Nombre</Label>
                        <Input
                            id="tag-name"
                            autoFocus
                            placeholder="p. ej. Importante"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Color</Label>
                        <div className="flex flex-wrap gap-2">
                            {TAG_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    aria-label={c.name}
                                    onClick={() => setColor(c.value)}
                                    className={cn(
                                        'flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110',
                                        color === c.value &&
                                            'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                                    )}
                                    style={{ backgroundColor: c.value }}
                                />
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={createTag.isPending}>
                            {createTag.isPending && (
                                <Spinner />
                            )}
                            Crear etiqueta
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
