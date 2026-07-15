// Divide una entrada separada por comas en una lista sin vacíos ni espacios sobrantes.
export const parseCommaList = (value: string): string[] =>
    value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
