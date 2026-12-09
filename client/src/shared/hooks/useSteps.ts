import { FormEvent, useState } from 'react';

export const useSteps = <K extends string>(fields: readonly (readonly K[])[], validate: (names: readonly K[]) => boolean, submit: (event: FormEvent) => void) => {
    const [step, setStep] = useState(0);
    const isLast = step === fields.length - 1;

    const onSubmit = (event: FormEvent) => {
        if(!isLast){
            event.preventDefault();
            if(validate(fields[step] ?? [])) setStep(step + 1);
            return;
        }
        const broken = fields.findIndex((names) => !validate(names));
        if(broken === -1 || broken === step) return submit(event);
        event.preventDefault();
        setStep(broken);
    };

    return {
        step,
        onSubmit,
        previous: () => setStep(Math.max(0, step - 1)),
        showField: (field: K) => {
            const index = fields.findIndex((names) => names.includes(field));
            if(index !== -1) setStep(index);
        }
    };
};
