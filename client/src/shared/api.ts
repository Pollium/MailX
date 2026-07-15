import { z } from 'zod';

export const apiErrorCodeSchema = z.enum([
    'VALIDATION',
    'UNAUTHORIZED',
    'FORBIDDEN',
    'NOT_FOUND',
    'CONFLICT',
    'RATE_LIMIT',
    'UPSTREAM',
]);
export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;

export const apiErrorSchema = z.object({
    error: z.object({
        code: apiErrorCodeSchema,
        message: z.string(),
        fields: z.record(z.string(), z.string()).optional(),
    }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
