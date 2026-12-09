import Tool from '@/shared/components/ui/Tool';
import { useComposer } from '@/modules/mail/store/composer';
import { SquarePen } from 'lucide-react';

const ComposeTool = () => {
    const open = useComposer((state) => state.open);

    return <Tool icon={SquarePen} hint='Redactar · C' onPress={() => open()} />;
};

export default ComposeTool;
