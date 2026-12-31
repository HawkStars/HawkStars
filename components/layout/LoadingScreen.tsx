'use client';

import {
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { claimLoading, type LoadingFrequency, loadingScript } from '@/lib/loadingFrequency';
import { LoadingScreenContext } from './loadingScreenContext';
import { PageLoading } from './PageLoading';

/** Length of `animate-loading-screen-out`. */
const FADE_MS = 400;

/**
 * - `opening`: first load of the document. Timed by CSS alone, because the page usually
 *   streams in and replaces its fallback before React is running.
 * - `loading`: a `PageLoading` is mounted, or was until `playMs` is over.
 * - `leaving`: fading out.
 */
type Phase = 'opening' | 'loading' | 'leaving' | 'hidden';

type LoadingScreenProps = {
  art: ReactNode;
  /** How long the artwork plays, fade-out included — one full run, or less if that is too long. */
  playMs: number;
  /** How often a visitor sees the animation — see `LOADING_FREQUENCY`. */
  frequency: LoadingFrequency;
  children: ReactNode;
};

/**
 * `data-loading-seen` on <html> means the visitor has had their showing. CSS hides the
 * artwork by it, here and in `PageLoading`. It's on the document and not in React state
 * because the inline script sets it before React is running.
 */
const isSeen = () => 'loadingSeen' in document.documentElement.dataset;
const setSeen = (seen: boolean) =>
  document.documentElement.toggleAttribute('data-loading-seen', seen);

/** When the animation started playing. Set by the inline script on the first load. */
const getStart = () => Number(document.documentElement.dataset.loadingSince ?? performance.now());
const setStart = () => {
  document.documentElement.dataset.loadingSince = String(performance.now());
};

/** Whether the inline script has had its turn; it only runs on the first load of the document. */
let documentOpened = false;

/**
 * Keeps the loading animation up for the artwork's `playMs`. A `PageLoading` fallback
 * disappears the moment its content is ready, often after a few milliseconds; this layer
 * sits over the page and outlives it. The page renders underneath as usual, so crawlers
 * and screen readers don't wait. With reduced motion there is nothing to watch, so the
 * layer isn't shown and loading takes only as long as it takes.
 *
 * Each visitor sees it once per `frequency`; in between, `PageLoading` shows a small spinner.
 *
 * Not used by layouts directly: each site has its own component that passes its artwork
 * (`HawkStarsLoading`, `GamingLoading`, `GlobalVillageLoading`, `GalleryLoading`). The root
 * layout mounts that one inside `AppProvider`, around everything that may be loading.
 */
export const LoadingScreen = ({ art, playMs, frequency, children }: LoadingScreenProps) => {
  const [phase, setPhase] = useState<Phase>('opening');
  const layer = useRef<HTMLDivElement>(null);
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(false);
  const { storageKey, everyMs } = frequency;
  const visibleMs = playMs - FADE_MS;

  const hide = useCallback(() => {
    setSeen(true);
    setPhase('hidden');
  }, []);

  const hold = useCallback(() => {
    if (isSeen()) {
      if (!claimLoading(storageKey, everyMs)) return () => {};
      // A tab left open past the interval: due again.
      setSeen(false);
      setStart();
    }
    pending.current += 1;
    clearTimeout(timer.current);
    setPhase('loading');

    return () => {
      pending.current -= 1;
      if (pending.current > 0) return;
      const elapsed = performance.now() - getStart();
      timer.current = setTimeout(() => setPhase('leaving'), Math.max(0, visibleMs - elapsed));
    };
  }, [storageKey, everyMs, visibleMs]);

  // Switching language mounts a new <html>, without the mark and without running the script.
  useLayoutEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    if (documentOpened) {
      setSeen(!claimLoading(storageKey, everyMs));
      setStart();
    }
    documentOpened = true;
  }, [storageKey, everyMs]);

  useEffect(() => {
    // On a slow device the opening can finish before React attaches `onAnimationEnd`.
    const finished = layer.current && getComputedStyle(layer.current).visibility === 'hidden';
    if (finished && pending.current === 0) hide();
    return () => clearTimeout(timer.current);
  }, [hide]);

  const context = useMemo(() => ({ art, hold }), [art, hold]);
  const isTimed = phase === 'opening' || phase === 'leaving';

  return (
    <LoadingScreenContext.Provider value={context}>
      {/* Before anything it hides. The type stops React warning about a script it won't run. */}
      <script
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: loadingScript(frequency) }}
      />
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
      {phase !== 'hidden' && (
        <div
          ref={layer}
          aria-hidden='true'
          data-loading-layer
          className={`in-data-loading-wait:paused fixed inset-0 z-100 in-data-loading-seen:hidden motion-reduce:hidden ${isTimed ? 'animate-loading-screen-out' : ''}`}
          style={phase === 'opening' ? { animationDelay: `${visibleMs}ms` } : undefined}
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
