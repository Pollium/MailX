import Face from '@/shared/components/ui/Face';

interface FacesProps{
    names: string[];
    size?: number;
    max?: number;
}

const Faces = ({ names, size = 20, max = 4 }: FacesProps) => (
    <span className='flex -space-x-1.5'>
        {names.slice(0, max).map((name) => (
            <span key={name} className='rounded-full ring-2 ring-panel'>
                <Face name={name} size={size} />
            </span>
        ))}
    </span>
);

export default Faces;
