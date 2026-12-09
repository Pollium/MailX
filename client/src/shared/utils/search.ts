export const search = <T>(items: readonly T[], text: string, fieldsOf: (item: T) => readonly (string | null)[]): T[] => {
    const needle = text.trim().toLowerCase();
    if(needle === '') return [...items];

    return items.filter((item) => fieldsOf(item).some((field) => field?.toLowerCase().includes(needle) === true));
};
