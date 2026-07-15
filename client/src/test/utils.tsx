import * as React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

function makeQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });
}

interface ProvidersProps {
    children: React.ReactNode;
    route?: string;
}

function Providers({ children, route = '/' }: ProvidersProps) {
    const client = makeQueryClient();
    return (
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </QueryClientProvider>
    );
}

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
    route?: string;
}

export function renderWithProviders(
    ui: React.ReactElement,
    { route, ...options }: RenderWithProvidersOptions = {},
) {
    return render(ui, {
        wrapper: ({ children }) => <Providers route={route}>{children}</Providers>,
        ...options,
    });
}

export * from '@testing-library/react';
