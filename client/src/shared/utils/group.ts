export const groupBy = <T>(items: readonly T[], keyOf: (item: T) => string): [string, T[]][] => {
    const groups = new Map<string, T[]>();
    for(const item of [...items].sort((a, b) => keyOf(a).localeCompare(keyOf(b)))){
        groups.set(keyOf(item), [...groups.get(keyOf(item)) ?? [], item]);
    }

    return [...groups];
};
