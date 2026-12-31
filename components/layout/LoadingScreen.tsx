'use client';

import { type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LoadingScreenContext } from './loadingScreenContext';
import { PageLoading } from './PageLoading';

/** How long the loading animation stays up, even when the page is ready sooner. */
const MIN_VISIBLE_MS = 2000;

/**
 * - `opening`: first load of the document. Timed by CSS alone, because the page usually
 *   streams in and replaces its fallback before React is running.
 * - `loading`: a `PageLoading` is mounted, or was less than MIN_VISIBLE_MS ago.
 * - `leaving`: fading out.
 */
type Phase = 'opening' | 'loading' | 'leaving' | 'hidden';

/**
 * Keeps the loading animation up for a couple of seconds. A `PageLoading` fallback
 * disappears the moment its content is ready, often after a few milliseconds; this layer
 * sits over the page and outlives it. The page renders underneath as usual, so crawlers
 * and screen readers don't wait. With reduced motion there is nothing to watch, so the
 * layer isn't shown and loading takes only as long as it takes.
 *
 * Not used by layouts directly: each site has its own component that passes its artwork
 * (`HawkStarsLoading`, `GamingLoading`, `GlobalVillageLoading`, `GalleryLoading`). The root
 * layout mounts that one inside `AppProvider`, around everything that may be loading.
 */
export const LoadingScreen = ({ art, children }: { art: ReactNode; children: ReactNode }) => {
  const [phase, setPhase] = useState<Phase>('opening');
  const layer = useRef<HTMLDivElement>(null);
  const pending = useRef(0);
  // `performance.now()` counts from navigation, so 0 is right for the opening.
  const shownAt = useRef<number | null>(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hide = useCallback(() => {
    shownAt.current = null;
    setPhase('hidden');
  }, []);

  const hold = useCallback(() => {
    pending.current += 1;
    clearTimeout(timer.current);
    shownAt.current ??= performance.now();
    setPhase('loading');

    return () => {
      pending.current -= 1;
      if (pending.current > 0) return;
      const elapsed = performance.now() - (shownAt.current ?? 0);
      timer.current = setTimeout(() => setPhase('leaving'), Math.max(0, MIN_VISIBLE_MS - elapsed));
    };
  }, []);

  useEffect(() => {
    // On a slow device the opening can finish before React attaches `onAnimationEnd`.
    if (layer.current && getComputedStyle(layer.current).visibility === 'hidden') hide();
    return () => clearTimeout(timer.current);
  }, [hide]);

  const context = useMemo(() => ({ art, hold }), [art, hold]);
  const isTimed = phase === 'opening' || phase === 'leaving';

  return (
    <LoadingScreenContext.Provider value={context}>
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
      {phase !== 'hidden' && (
        <div
          ref={layer}
          aria-hidden='true'
          className={`fixed inset-0 z-100 motion-reduce:hidden ${isTimed ? 'animate-loading-screen-out' : ''}`}
          style={phase === 'opening' ? { animationDelay: `${MIN_VISIBLE_MS}ms` } : undefined}
          onAnimationEnd={(event) => {
            // The artwork's own animations bubble up here too.
            if (event.target === event.currentTarget) hide();
          }}
        >
          {art}
        </div>
      )}
    </LoadingScreenContext.Provider>
  );
};
