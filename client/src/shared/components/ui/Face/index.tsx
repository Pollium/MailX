import { AvatarFallback, AvatarRoot } from '@heroui/react';

interface FaceProps{
    name: string;
    size?: number;
}

const HUE_STEP = 7;
const DEGREES = 360;
const LETTER_SCALE = 0.4;
const MIN_LETTER = 8;

const hueOf = (name: string): number => [...name].reduce((sum, char) => sum + char.charCodeAt(0) * HUE_STEP, 0) % DEGREES;

const initialsOf = (name: string): string => name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();

const Face = ({ name, size = 20 }: FaceProps) => (
    <AvatarRoot className='shrink-0' style={{ width: size, height: size, minWidth: size }}>
        <AvatarFallback className='font-medium text-white' style={{ background: `oklch(0.6 0.1 ${hueOf(name)})`, fontSize: Math.max(MIN_LETTER, size * LETTER_SCALE) }}>
            {initialsOf(name)}
        </AvatarFallback>
    </AvatarRoot>
);

export default Face;
