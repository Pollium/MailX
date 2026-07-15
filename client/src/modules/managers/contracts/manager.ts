import { object, string, pipe, email } from 'valibot';
import type { InferOutput } from 'valibot';

export const ManagerSchema = object({ email: string() });
export type Manager = InferOutput<typeof ManagerSchema>;

export const CreateManagerSchema = object({
    email: pipe(string(), email('Email del manager requerido')),
});
export type CreateManagerInput = InferOutput<typeof CreateManagerSchema>;
