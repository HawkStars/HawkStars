import { describe, expect, it } from 'vitest';
import transformSlug from '../utilities/transformSlug';
import { formatSlug } from './formatSlug';

type Args = Parameters<ReturnType<typeof formatSlug>>[0];
const run = (args: { value?: unknown; data?: object; originalDoc?: object }) =>
  formatSlug('heading')(args as unknown as Args);

describe('transformSlug', () => {
  it.each([
    ['Aniversário', 'aniversario'],
    ['4º-laboratório-de-capacitação-e-incubação', '4o-laboratorio-de-capacitacao-e-incubacao'],
    ['5 de Maio - Biografia Visual', '5-de-maio-biografia-visual'],
    ['Galeria — Côa', 'galeria-coa'],
    ['Wrocław & Kraków', 'wroclaw-krakow'],
    ['already-clean', 'already-clean'],
    ['???', ''],
    ['', ''],
  ])('%s → %s', (input, slug) => expect(transformSlug(input)).toBe(slug));

  it('gives the same result for composed and decomposed accents', () => {
    expect(transformSlug('ação'.normalize('NFD'))).toBe(transformSlug('ação'.normalize('NFC')));
  });
});

describe('formatSlug', () => {
  it('strips accents from what the editor types', () => {
    expect(run({ value: 'Ação Cultural' })).toBe('acao-cultural');
  });

  it('generates an empty slug from the title', () => {
    expect(run({ value: '', data: { heading: 'Feira das Tradições' } })).toBe(
      'feira-das-tradicoes'
    );
  });

  it('keeps the slug when only the title changes', () => {
    expect(
      run({
        value: 'feira-2026',
        data: { heading: 'A new title' },
        originalDoc: { slug: 'feira-2026', heading: 'Feira' },
      })
    ).toBe('feira-2026');
  });

  it('keeps the slug on a partial update that does not send it', () => {
    expect(run({ data: { heading: 'New' }, originalDoc: { slug: 'old' } })).toBe('old');
  });

  it('leaves a saved URL-safe slug alone, capitals included', () => {
    const slug = 'assentamentosIII';
    expect(run({ value: slug, originalDoc: { slug } })).toBe(slug);
  });

  it('cleans a saved slug that still has accents', () => {
    const slug = '4º-laboratório';
    expect(run({ value: slug, originalDoc: { slug } })).toBe('4o-laboratorio');
  });

  it('never stores a value with nothing usable in it', () => {
    expect(run({ value: '???', data: { heading: 'Feira' } })).toBe('feira');
    expect(run({ value: '???', data: { heading: '!!!' } })).toBe('');
    expect(run({ value: '???', data: {} })).toBe('');
    expect(run({ value: '', data: {} })).toBe('');
    expect(run({ data: {} })).toBeUndefined();
  });
});
