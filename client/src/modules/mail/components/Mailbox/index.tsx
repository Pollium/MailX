import Composer from '@/modules/mail/components/Composer';
import Reader from '@/modules/mail/components/Reader';
import ThreadList from '@/modules/mail/components/ThreadList';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { useComposer } from '@/modules/mail/store/composer';
import { useHotkeys } from '@/shared/hooks/useHotkeys';

const Mailbox = () => {
    const { view } = useMailbox();
    const compose = useComposer((state) => state.open);

    useHotkeys({ c: () => compose() });

    return (
        <>
            {view.open === null ? <ThreadList key={view.folder} /> : <Reader key={view.open} uid={view.open} />}
            <Composer />
        </>
    );
};

export default Mailbox;
