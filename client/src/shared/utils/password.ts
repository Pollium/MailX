const LENGTHS = [8, 12, 16];
const MAX_SCORE = 4;

const isSequential = (value: string): boolean => {
    if(value.length < 3) return false;
    const steps = [...value].slice(1).map((char, index) => char.charCodeAt(0) - value.charCodeAt(index));
    return steps.every((step) => step === 1) || steps.every((step) => step === -1);
};

export const passwordScore = (password: string): number => {
    if(password === '') return 0;

    const score = LENGTHS.filter((length) => password.length >= length).length
        + Number(/[a-z]/.test(password) && /[A-Z]/.test(password))
        + Number(/\d/.test(password))
        + Number(/[^A-Za-z0-9]/.test(password));
    const isWeak = /^(.)\1*$/.test(password) || isSequential(password);

    return Math.min(isWeak ? Math.min(score, 1) : score, MAX_SCORE);
};
