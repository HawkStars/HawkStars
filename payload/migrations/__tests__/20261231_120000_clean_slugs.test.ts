import { describe, expect, it } from 'vitest';
import { RENAMED_SLUGS, cleanSlug } from '../20261231_120000_clean_slugs';

describe('cleanSlug', () => {
  it('removes accents', () => {
    expect(cleanSlug('4º-laboratório-de-capacitação')).toBe('4o-laboratorio-de-capacitacao');
  });

  it('applies the listed renames', () => {
    expect(cleanSlug('test', RENAMED_SLUGS.events)).toBe('5-de-maio-biografia-visual');
    expect(cleanSlug('test', RENAMED_SLUGS.news)).toBe('test');
    expect(cleanSlug('4º-laboratório-de-capacitação-e-incubação', RENAMED_SLUGS.events)).toBe(
      '4th-training-and-incubation-lab'
    );
  });

  it('leaves safe slugs alone and is idempotent', () => {
    expect(cleanSlug('assentamentosIII')).toBe('assentamentosIII');
    expect(cleanSlug(cleanSlug('ação-social'))).toBe('acao-social');
  });

  it('never keeps a slug with nothing usable in it', () => {
    expect(cleanSlug('???')).toBe('');
  });
});
