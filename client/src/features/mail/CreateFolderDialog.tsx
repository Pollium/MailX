import * as React from 'react';
import { toast } from 'sonner';
import type { MailFolder } from '@/shared';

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
import { useCreateFolder } from '@/features/mail/api';

interface CreateFolderDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    folders: MailFolder[] | undefined;
}

export function CreateFolderDialog({
    open,
    onOpenChange,
    folders,
}: CreateFolderDialogProps) {
    const [name, setName] = React.useState('');
    const [parent, setParent] = React.useState('');
    const createFolder = useCreateFolder();

    React.useEffect(() => {
        if (open) {
            setName('');
            setParent('');
        }
    }, [open]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error('Escribe un nombre de carpeta.');
            return;
        }
        try {
            await createFolder.mutateAsync({
                name: name.trim(),
                parent: parent || null,
            });
            toast.success('Carpeta creada.');
            onOpenChange(false);
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo crear.'));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Nueva carpeta</DialogTitle>
                    <DialogDescription>
                        Crea una carpeta para organizar tu correo.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="folder-name">Nombre</Label>
                        <Input
                            id="folder-name"
                            autoFocus
                            placeholder="p. ej. Proyectos"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="folder-parent">Carpeta padre (opcional)</Label>
                        <select
                            id="folder-parent"
                            value={parent}
                            onChange={(e) => setParent(e.target.value)}
                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                            <option value="">Sin carpeta padre</option>
                            {folders
                                ?.filter((f) => f.specialUse !== 'trash')
                                .map((f) => (
                                    <option key={f.path} value={f.path}>
                                        {' '.repeat(f.level * 2)}
                                        {f.name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={createFolder.isPending}>
                            {createFolder.isPending && (
                                <Spinner />
                            )}
                            Crear
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
