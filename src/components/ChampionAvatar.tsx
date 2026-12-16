'use client';

import { useEffect, useRef, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { getChampionIconUrl } from '../data/champions';
import type { Champion } from '../lib/draft/types';

export interface ChampionAvatarProps {
  champion: Pick<Champion, 'name' | 'ddragonKey'>;
  size?: 'sm' | 'md' | 'lg';
  dimmed?: boolean;
  locked?: boolean;
  className?: string;
}

const sizes = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
};

function ChampionPortrait({ name, src }: { name: string; src: string }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const imageRef = useRef<HTMLImageElement>(null);
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? [];
  const initials = (words.length > 1
    ? words.slice(0, 2).map((word) => Array.from(word)[0]).join('')
    : Array.from(words[0] ?? '?').slice(0, 2).join('')).toUpperCase();

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, []);

  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute inset-0 h-full w-full">
        <rect width="64" height="64" fill="var(--c9-elevated)" />
        <path d="M0 48 48 0h16v16L16 64H0Z" fill="var(--c9-border)" />
        <text x="32" y="33" textAnchor="middle" dominantBaseline="central" fill="var(--c9-text)" fontSize="20" fontWeight="700">
          {initials}
        </text>
      </svg>
      {status !== 'error' && (
        <img
          ref={imageRef}
          src={src}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}
    </>
  );
}

export function ChampionAvatar({ champion, size = 'md', dimmed = false, locked = false, className = '' }: ChampionAvatarProps) {
  const src = getChampionIconUrl(champion.ddragonKey);

  return (
    <span
      role="img"
      aria-label={`${champion.name}${locked ? ', locked' : ''}`}
      className={`relative inline-block shrink-0 overflow-hidden rounded-md border border-[var(--c9-border)] ${sizes[size]} ${className}`}
    >
      <ChampionPortrait key={src} name={champion.name} src={src} />
      {(dimmed || locked) && <span aria-hidden="true" className="absolute inset-0 bg-black/60" />}
      {locked && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[var(--c9-gold)]">
          <LockKeyhole className="h-1/2 w-1/2" />
        </span>
      )}
    </span>
  );
}

export default ChampionAvatar;