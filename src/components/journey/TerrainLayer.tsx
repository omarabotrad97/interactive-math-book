import { cn } from '@/lib/utils';

export interface TerrainLayerProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  fadeBottomSeam?: boolean;
  className?: string;
}

/**
 * Layer 1 & 2: Full-bleed illustrated 2D terrain artwork layer with strict natural
 * aspect-ratio preservation (`w-full h-auto`), explicit dimensions to prevent CLS,
 * and subtle bottom-edge atmospheric seam blending across connected world segments.
 */
export function TerrainLayer({
  src,
  alt,
  width,
  height,
  fadeBottomSeam = false,
  className,
}: TerrainLayerProps) {
  return (
    <div className={cn('relative w-full select-none pointer-events-none', className)}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className={cn(
          'block w-full h-auto',
          fadeBottomSeam && 'jw-segment-seam-bottom',
        )}
      />
      {/* Soft top sky-wash strip ensuring HUD contrast near upper edges without dark bars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[rgba(12,48,66,0.22)] to-transparent"
      />
    </div>
  );
}
