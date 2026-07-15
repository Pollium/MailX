import { toast } from 'sonner';

// Costura de notificaciones. Durante la coexistencia usa sonner (ya montado en
// providers). En la fase 05 se cambia la implementación por el toast de HeroUI
// sin tocar a los consumidores.
export const notify = {
    success: (message: string) => toast.success(message),
    error: (message: string) => toast.error(message),
};
