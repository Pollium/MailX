import { z } from 'zod';

export const MIN_PASSWORD_LEN = 8;

export const dateString = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado YYYY-MM-DD');
