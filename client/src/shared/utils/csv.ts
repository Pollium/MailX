export const parseCommaList = (value: string): string[] => value.split(',').map((part) => part.trim()).filter(Boolean);
