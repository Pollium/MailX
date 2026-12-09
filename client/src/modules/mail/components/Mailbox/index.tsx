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
        <div className='flex min-h-0 flex-1'>
            <section aria-label='Conversaciones' className={view.open === null ? 'flex min-w-0 flex-1 flex-col' : 'hidden min-w-0 flex-col border-e border-line lg:flex lg:w-[22rem] lg:shrink-0 xl:w-[27rem]'}>
                <ThreadList key={view.folder} />
            </section>
            {view.open === null ? null : (
                <section aria-label='Conversación abierta' className='flex min-w-0 flex-1 flex-col motion-safe:animate-panel-in'>
                    <Reader key={view.open} uid={view.open} />
                </section>
            )}
            <Composer />
        </div>
    );
};

export default Mailbox;
