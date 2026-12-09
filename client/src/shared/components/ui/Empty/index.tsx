import { ReactNode } from 'react';

const Empty = ({ children }: { children: ReactNode }) => <div className='px-4 py-10 text-center text-sm text-muted'>{children}</div>;

export default Empty;
