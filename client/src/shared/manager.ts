import { z } from 'zod';

export const managerSchema = z.object({
    email: z.string(),
});
export type Manager = z.infer<typeof managerSchema>;

export const createManagerSchema = z.object({
    email: z.string().email('Email del manager requerido'),
});
export type CreateManagerInput = z.infer<typeof createManagerSchema>;
