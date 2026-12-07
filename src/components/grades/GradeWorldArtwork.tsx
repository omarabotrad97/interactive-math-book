import { Mountain } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GradeWorldArtworkKey, GradeWorldThemeKey } from '../../data/gradeWorldsData';
import { GRADE_WORLD_ARTWORKS } from './worldArtworks';

export interface GradeWorldArtworkProps {
  artworkKey: GradeWorldArtworkKey;
  themeKey: GradeWorldThemeKey;
  alt: string;
  priority?: boolean;
  className?: string;
}

const FALLBACK_GRADIENT: Record<GradeWorldThemeKey, string> = {
  emerald: 'from-[#d9f3e2] to-[#9cd2b0]',
  jerash: 'from-[#fdf2d4] to-[#eab86c]',
  amman: 'from-[#e5f1fb] to-[#9dc7ea]',
  karak: 'from-[#eceff5] to-[#b5bfd1]',
  petra: 'from-[#fde8dc] to-[#e9a480]',
  rum: 'from-[#fcead6] to-[#e59d65]',
};

/**
 * Large stylized 2D game banner artwork rendered inside each Grade World Card
 * with explicit `576x300` dimensions (preventing CLS), lazy loading on secondary
 * banners, and gentle hover scale.
 */
export function GradeWorldArtwork({
  artworkKey,
  themeKey,
  alt,
  priority = false,
  className,
}: GradeWorldArtworkProps) {
  const src = GRADE_WORLD_ARTWORKS[artworkKey];

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-[18px] bg-gradient-to-br',
        FALLBACK_GRADIENT[themeKey],
        className,
      )}
      style={{ aspectRatio: '576 / 300' }}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          width={576}
          height={300}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'block h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]',
            artworkKey === 'wadi-rum' && 'object-[50%_12%]',
          )}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center text-[var(--jw-emerald-dark)]/45"
        >
          <Mountain className="h-14 w-14" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
