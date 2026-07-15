import { z } from 'zod';

export const aliasSchema = z.object({
    email: z.string(),
    destination: z.array(z.string()),
    comment: z.string().nullable(),
    wildcard: z.boolean(),
});
export type Alias = z.infer<typeof aliasSchema>;

export const createAliasSchema = z.object({
    email: z.string().min(1, 'Email del alias requerido'),
    destination: z
        .array(z.string().email('Destino inválido'))
        .min(1, 'Al menos un destino'),
    comment: z.string().optional(),
    wildcard: z.boolean().default(false),
});
export type CreateAliasInput = z.infer<typeof createAliasSchema>;

export const updateAliasSchema = createAliasSchema.partial().omit({ email: true });
export type UpdateAliasInput = z.infer<typeof updateAliasSchema>;
