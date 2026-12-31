import type { FieldHook } from 'payload';
import transformSlug from '../utilities/transformSlug';

const URL_SAFE_SLUG = /^[A-Za-z0-9]+(?:-+[A-Za-z0-9]+)*$/;

/** True when a slug can stay in a URL as it is: only unaccented letters, digits and hyphens. */
export const isUrlSafeSlug = (slug: string) => URL_SAFE_SLUG.test(slug);

/**
 * `beforeValidate` hook for every public `slug` field, so all collections follow one rule:
 *
 * - whatever the editor types is stored without accents (see `transformSlug`);
 * - an empty slug is generated from `sourceField`;
 * - a saved slug never changes on its own. Renaming the document keeps its URL, and a
 *   saved slug that is already URL-safe is left untouched (some artworks have capitals).
 */
export const formatSlug =
  (sourceField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    const saved: unknown = originalDoc?.slug;

    // Not part of this save (a partial update): keep the current URL.
    if ((value === undefined || value === null) && saved) return saved;
    if (typeof value === 'string' && value === saved && isUrlSafeSlug(value)) return value;

    const typed = typeof value === 'string' ? transformSlug(value) : '';
    if (typed) return typed;

    const source: unknown = data?.[sourceField] ?? originalDoc?.[sourceField];
    const generated = typeof source === 'string' ? transformSlug(source) : '';
    if (generated) return generated;

    // Nothing usable: never store the raw text. An unset slug stays unset, because the
    // unique index would treat two empty strings as duplicates.
    return typeof value === 'string' ? '' : value;
  };
