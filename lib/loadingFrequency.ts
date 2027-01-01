const DAY_MS = 24 * 60 * 60 * 1000;

export type LoadingFrequency = {
  /** localStorage key. Sites that share a key share the count. */
  storageKey: string;
  /** How long after a showing the animation stays away. */
  everyMs: number;
};

/** How often a visitor sees each loading animation. Change the interval here. */
export const LOADING_FREQUENCY = {
  /** The scene that rotates with the season — main site and gaming. */
  seasonal: { storageKey: 'hawkstars:loading:seasonal', everyMs: DAY_MS },
  globalVillage: { storageKey: 'hawkstars:loading:global-village', everyMs: 7 * DAY_MS },
  gallery: { storageKey: 'hawkstars:loading:gallery', everyMs: 7 * DAY_MS },
} satisfies Record<string, LoadingFrequency>;

/**
 * Whether the animation is due; if so, notes this showing in localStorage.
 *
 * The note holds the time of the showing rather than an expiry date, so changing
 * `everyMs` also applies to visitors who already have one. Without storage (blocked by
 * the browser) the animation is always due.
 *
 * Never due for bots: they keep no storage, so every page they render would be covered by
 * the animation. The pattern skips "Cubot", a phone brand.
 *
 * Must stay self-contained: `loadingScript` sends its source to the browser.
 */
export function claimLoading(storageKey: string, everyMs: number): boolean {
  if (
    /(^|[^u])bot|crawl|spider|slurp|facebookexternalhit|Google-InspectionTool/i.test(
      navigator.userAgent
    )
  ) {
    return false;
  }
  try {
    const now = Date.now();
    const age = now - Number(localStorage.getItem(storageKey) ?? NaN);
    // A negative age means the device clock was moved back.
    if (age >= 0 && age < everyMs) return false;
    localStorage.setItem(storageKey, String(now));
  } catch {
    // Storage unavailable.
  }
  return true;
}

/** Starts the countdown anyway if the artwork hasn't loaded by then. */
const ARTWORK_TIMEOUT_MS = 3000;

/**
 * Holds the countdown (`data-loading-wait` on <html>) until the artwork has loaded, since
 * an SVG only starts playing then. Notes when that was in `data-loading-since`.
 *
 * Must stay self-contained, like `claimLoading`.
 */
function waitForArtwork(timeoutMs: number) {
  const { dataset } = document.documentElement;
  const start = () => {
    if (!('loadingWait' in dataset)) return;
    delete dataset.loadingWait;
    dataset.loadingSince = String(performance.now());
  };
  const onSettled = ({ target }: Event) => {
    // Only a visible image counts: the reduced-motion logo sits hidden next to the scene.
    if (target instanceof HTMLImageElement && target.offsetWidth) {
      if (target.closest('[data-loading-layer]')) start();
    }
  };
  dataset.loadingWait = '';
  // Neither event bubbles, so listen while capturing.
  document.addEventListener('load', onSettled, true);
  document.addEventListener('error', onSettled, true);
  setTimeout(start, timeoutMs);
}

/**
 * Inline script for the first load of a document; runs before the first paint. When the
 * animation isn't due it marks <html> with `data-loading-seen`, so it never flashes.
 */
export const loadingScript = ({ storageKey, everyMs }: LoadingFrequency) =>
  `if((${claimLoading.toString()})(${JSON.stringify(storageKey)},${everyMs}))` +
  `(${waitForArtwork.toString()})(${ARTWORK_TIMEOUT_MS});` +
  `else document.documentElement.dataset.loadingSeen='';`;
