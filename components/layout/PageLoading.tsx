'use client';

import { useLoadingScreen } from './loadingScreenContext';

/**
 * Shared loading state — `loading.tsx` and page-level `<Suspense>` fallbacks. Centred on
 * the screen, whatever part of the page is loading. The artwork comes from the site's own
 * `LoadingScreen`, which also keeps it up for a couple of seconds.
 */
export const PageLoading = () => {
  const art = useLoadingScreen();

  return (
    <div role='status' aria-busy='true' className='min-h-screen w-full'>
      <div className='fixed inset-0 z-90'>{art}</div>
    </div>
  );
};
