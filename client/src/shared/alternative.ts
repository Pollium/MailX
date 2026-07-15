import { z } from 'zod';

export const alternativeSchema = z.object({
    name: z.string(),
    domain: z.string(),
});
export type Alternative = z.infer<typeof alternativeSchema>;

export const createAlternativeSchema = z.object({
    name: z.string().min(1, 'FQDN del alternativo requerido'),
    domain: z.string().min(1, 'Dominio primario requerido'),
});
export type CreateAlternativeInput = z.infer<typeof createAlternativeSchema>;

