import * as React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
    route?: string;
}

export function renderWithProviders(
    ui: React.ReactElement,
    { route = '/', ...options }: RenderWithProvidersOptions = {},
) {
    return render(ui, {
        wrapper: ({ children }) => <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>,
        ...options,
    });
}

export * from '@testing-library/react';
