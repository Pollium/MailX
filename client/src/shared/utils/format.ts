// Formatea un tamaño en bytes a una cadena legible (usado por users, dashboard, mail).
export function formatBytes(bytes: number, opts?: { zeroAs?: string }): string {
    if (bytes <= 0) return opts?.zeroAs ?? '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / 1024 ** i;
    return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}
