import { ImageZoom } from 'fumadocs-ui/components/image-zoom';

interface ShotProps{
    name: string;
    alt: string;
}

const WIDTH = 2880;
const HEIGHT = 1800;

const Shot = ({ name, alt }: ShotProps) => (
    <span className='not-prose my-4 block overflow-hidden rounded-xl border'>
        {['light', 'dark'].map((theme) => (
            <span key={theme} className={theme === 'light' ? 'block dark:hidden' : 'hidden dark:block'}>
                <ImageZoom src={`/shots/${name}-${theme}.webp`} alt={alt} width={WIDTH} height={HEIGHT} className='block h-auto w-full' />
            </span>
        ))}
    </span>
);

export default Shot;
