import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claimLoading, LOADING_FREQUENCY, loadingScript } from './loadingFrequency';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const { seasonal, gallery, globalVillage } = LOADING_FREQUENCY;

const claim = ({ storageKey, everyMs }: { storageKey: string; everyMs: number }) =>
  claimLoading(storageKey, everyMs);

describe('claimLoading', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    vi.useFakeTimers({ now: new Date('2026-12-31T12:00:00Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the seasonal animation once a day', () => {
    expect(claim(seasonal)).toBe(true);
    vi.advanceTimersByTime(DAY_MS - 1);
    expect(claim(seasonal)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(claim(seasonal)).toBe(true);
  });

  it.each([gallery, globalVillage])('shows $storageKey once a week', (frequency) => {
    expect(claim(frequency)).toBe(true);
    vi.advanceTimersByTime(7 * DAY_MS - 1);
    expect(claim(frequency)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(claim(frequency)).toBe(true);
  });

  it('counts each animation separately', () => {
    expect(claim(gallery)).toBe(true);
    expect(claim(globalVillage)).toBe(true);
    expect(claim(seasonal)).toBe(true);
  });

  it('applies a changed interval to an existing note', () => {
    claimLoading('key', 7 * DAY_MS);
    vi.advanceTimersByTime(2 * HOUR_MS);
    expect(claimLoading('key', HOUR_MS)).toBe(true);
  });

  it('ignores an unreadable note and one from the future', () => {
    localStorage.setItem('key', 'nonsense');
    expect(claimLoading('key', DAY_MS)).toBe(true);
    localStorage.setItem('key', String(Date.now() + DAY_MS));
    expect(claimLoading('key', DAY_MS)).toBe(true);
  });

  it('shows the animation when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError');
      },
    });
    expect(claim(seasonal)).toBe(true);
  });

  it.each([
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)',
    'facebookexternalhit/1.1',
  ])('never shows the animation to a bot: %s', (userAgent) => {
    vi.stubGlobal('navigator', { userAgent });
    expect(claim(seasonal)).toBe(false);

    const dataset: Record<string, string> = {};
    vi.stubGlobal('document', { documentElement: { dataset }, addEventListener: vi.fn() });
    new Function(loadingScript(seasonal))();
    expect(dataset).toEqual({ loadingSeen: '' });
  });

  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 13; CUBOT P80) AppleWebKit/537.36 Chrome/140.0 Mobile',
  ])('shows the animation to a person: %s', (userAgent) => {
    vi.stubGlobal('navigator', { userAgent });
    expect(claim(seasonal)).toBe(true);
  });

  it('runs as an inline script', () => {
    const dataset: Record<string, string> = {};
    vi.stubGlobal('document', { documentElement: { dataset }, addEventListener: vi.fn() });
    const run = new Function(loadingScript(seasonal));
    run();
    expect(dataset).toEqual({ loadingWait: '' });
    // The artwork never loads: the countdown starts anyway.
    vi.advanceTimersByTime(3000);
    expect(dataset).toEqual({ loadingSince: expect.any(String) });
    delete dataset.loadingSince;
    run();
    expect(dataset).toEqual({ loadingSeen: '' });
  });
});
