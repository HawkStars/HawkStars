import type { WallSupporter } from './types';

export type WallFilter = 'all' | 'entity' | 'person';

export const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

/** Lower-case, accent-free form so "joao" finds "João". */
export const normalise = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/** Stable small hash so a name always gets the same initials tint, server and client. */
export const hashName = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(hash);
};

export const filterSupporters = (list: WallSupporter[], filter: WallFilter, query: string) => {
  const q = normalise(query);
  return list.filter(
    (supporter) =>
      (filter === 'all' || supporter.type === filter) &&
      (!q || normalise(supporter.name).includes(q))
  );
};

/** Fisher–Yates on a copy. Only ever called from a click, so hydration stays deterministic. */
export const shuffle = <T>(list: T[]) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Empty "your name here" slots that round the wall up to a full row on every
 * breakpoint (2, 3 and 6 columns all divide 6), plus one spare row as an invitation.
 */
export const ghostSlotCount = (count: number) => ((6 - (count % 6)) % 6) + 6;

export const fill = (template: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`%${key}%`, String(value)),
    template
  );
