import { toast } from '@heroui/react';

// Notificaciones sobre el sistema de toasts de HeroUI (requiere <Toast.Provider/> montado).
export const notify = {
    success: (message: string) => toast.success(message),
    error: (message: string) => toast.danger(message),
};
