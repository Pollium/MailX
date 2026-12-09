import Empty from '@/shared/components/ui/Empty';
import Failure from '@/shared/components/ui/Failure';
import RowsLoading from '@/shared/components/ui/RowsLoading';
import { search } from '@/shared/utils/search';
import { ErrorCopy } from '@pollium/readable-react/errors/copy';
import { Query } from '@pollium/readable-react/query/useQuery';
import { QueryState } from '@pollium/readable-react/states/QueryState';
import { ReactNode } from 'react';

interface ListStateProps<T>{
    query: Pick<Query<T[]>, 'data' | 'loading' | 'error' | 'reload'>;
    empty: string;
    text?: string;
    fieldsOf?: (item: T) => readonly (string | null)[];
    copy?: ErrorCopy;
    children: (items: T[]) => ReactNode;
}

const ListState = <T,>({ query, empty, text = '', fieldsOf = () => [], copy, children }: ListStateProps<T>) => (
    <QueryState
        query={query}
        loading={<RowsLoading />}
        failed={(error, retry) => <Failure error={error} onRetry={retry} copy={copy} />}
        empty={<Empty>{empty}</Empty>}
    >
        {(items) => {
            const found = search(items, text, fieldsOf);

            return found.length === 0 ? <Empty>Nada coincide con «{text.trim()}»</Empty> : children(found);
        }}
    </QueryState>
);

export default ListState;
