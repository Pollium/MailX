import * as React from 'react';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

interface BaseFieldProps<T extends FieldValues> {
    control: Control<T>;
    name: FieldPath<T>;
    label: React.ReactNode;
    description?: React.ReactNode;
}

interface TextFieldProps<T extends FieldValues> extends BaseFieldProps<T> {
    placeholder?: string;
    type?: 'text' | 'email' | 'password';
    disabled?: boolean;
}

export function FormTextField<T extends FieldValues>({
    control,
    name,
    label,
    description,
    placeholder,
    type = 'text',
    disabled,
}: TextFieldProps<T>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Input
                            type={type}
                            placeholder={placeholder}
                            disabled={disabled}
                            {...field}
                            value={field.value ?? ''}
                        />
                    </FormControl>
                    {description && <FormDescription>{description}</FormDescription>}
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}

interface NumberFieldProps<T extends FieldValues> extends BaseFieldProps<T> {
    placeholder?: string;
    disabled?: boolean;
}

export function FormNumberField<T extends FieldValues>({
    control,
    name,
    label,
    description,
    placeholder,
    disabled,
}: NumberFieldProps<T>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Input
                            type="number"
                            placeholder={placeholder}
                            disabled={disabled}
                            value={field.value ?? ''}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            onChange={(e) => {
                                const v = e.target.value;
                                field.onChange(v === '' ? undefined : Number(v));
                            }}
                        />
                    </FormControl>
                    {description && <FormDescription>{description}</FormDescription>}
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}

export function FormSwitchField<T extends FieldValues>({
    control,
    name,
    label,
    description,
}: BaseFieldProps<T>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border p-3">
                    <div className="space-y-0.5">
                        <FormLabel>{label}</FormLabel>
                        {description && <FormDescription>{description}</FormDescription>}
                    </div>
                    <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                </FormItem>
            )}
        />
    );
}

export function CommentField<T extends FieldValues>({
    control,
}: {
    control: Control<T>;
}) {
    return (
        <FormTextField
            control={control}
            name={'comment' as FieldPath<T>}
            label="Comentario"
            placeholder="Opcional"
        />
    );
}
