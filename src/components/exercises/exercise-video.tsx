'use client';

import { memo, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * A rendered 3D exercise clip (see scripts/render-exercises). Muted, looping,
 * inline; only downloads and plays while on screen, and stays still for
 * reduced-motion users.
 */
export const ExerciseVideo = memo(function ExerciseVideo({
  name,
  webm,
  title,
  paused = false,
  className,
}: {
  name: string;
  webm: boolean;
  title?: string;
  paused?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || paused) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [paused, name]);

  const base = `/videos/exercises/${name}`;
  return (
    <video
      ref={ref}
      className={cn('h-full w-full object-cover', className)}
      muted
      loop
      playsInline
      preload="none"
      aria-label={title}
      disablePictureInPicture
    >
      {webm ? <source src={`${base}.webm`} type="video/webm" /> : null}
      <source src={`${base}.mp4`} type="video/mp4" />
    </video>
  );
});
