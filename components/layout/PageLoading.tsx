'use client';

import { useLoadingScreen } from './loadingScreenContext';

/**
 * Shared loading state — `loading.tsx` and page-level `<Suspense>` fallbacks. Centred on
 * the screen, whatever part of the page is loading. The artwork comes from the site's own
 * `LoadingScreen`, which also keeps it up for the artwork's `playMs`. Visitors who have
 * already seen it get a spinner, and only if loading takes long enough to notice.
 */
export const PageLoading = () => {
  const art = useLoadingScreen();

  return (
    <div role='status' aria-busy='true' className='min-h-screen w-full'>
      <div className='fixed inset-0 z-90 in-data-loading-seen:hidden'>{art}</div>
      <div className='animate-rise animation-delay-400 fixed inset-0 hidden items-center justify-center in-data-loading-seen:flex'>
        <span className='size-8 animate-spin rounded-full border-2 border-neutral-400 border-t-transparent' />
      </div>
    </div>
  );
};
