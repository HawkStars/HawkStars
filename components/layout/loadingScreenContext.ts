'use client';

import { createContext, type ReactNode, useContext, useLayoutEffect } from 'react';

type LoadingScreenValue = {
  /** The site's artwork, filling its positioned parent. */
  art: ReactNode;
  /** Reports a loading state on screen; call the returned function when it goes away. */
  hold: () => () => void;
};

/** Links a `PageLoading` to the `LoadingScreen` it is mounted in. */
export const LoadingScreenContext = createContext<LoadingScreenValue>({
  art: null,
  hold: () => () => {},
});

/** Keeps the loading screen up while the calling component is mounted; returns its artwork. */
export const useLoadingScreen = (): ReactNode => {
  const { art, hold } = useContext(LoadingScreenContext);
  useLayoutEffect(() => hold(), [hold]);
  return art;
};
