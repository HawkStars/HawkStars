/** Letters that carry no combining mark, so Unicode decomposition leaves them as they are. */
const SPECIAL_LETTERS: Record<string, string> = {
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  ø: 'o',
  đ: 'd',
  ð: 'd',
  ł: 'l',
  þ: 'th',
  ı: 'i',
};

/**
 * Turns any text into a URL slug: lower case, no accents, words joined by single hyphens.
 *
 * Accented letters are converted, not dropped: "Aniversário" → "aniversario" (they used to be
 * deleted, which published "aniversrio"), and "4º" → "4o".
 */
const transformSlug = (slug: string): string => {
  if (!slug) return '';

  return slug
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[ßæœøđðłþı]/g, (letter) => SPECIAL_LETTERS[letter] ?? '')
    .replace(/[\s_\u2010-\u2015-]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
};

export default transformSlug;
