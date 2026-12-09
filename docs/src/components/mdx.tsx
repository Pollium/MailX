import Shot from '@/components/Shot';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';

export const getMDXComponents = (components?: MDXComponents) => ({
    ...defaultMdxComponents,
    Shot,
    Step,
    Steps,
    Tab,
    Tabs,
    ...components
}) satisfies MDXComponents;

export const useMDXComponents = getMDXComponents;

declare global{
    type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
