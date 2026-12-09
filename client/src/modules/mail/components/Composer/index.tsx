import ComposerPanel from '@/modules/mail/components/ComposerPanel';
import { useComposer } from '@/modules/mail/store/composer';

const Composer = () => {
    const isOpen = useComposer((state) => state.isOpen);
    const context = useComposer((state) => state.context);
    const session = useComposer((state) => state.session);
    const close = useComposer((state) => state.close);

    return isOpen ? <ComposerPanel key={session} context={context} onClose={close} /> : null;
};

export default Composer;
