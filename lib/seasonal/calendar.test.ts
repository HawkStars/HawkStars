import { describe, expect, it } from 'vitest';
import { easterSunday, getSeasonKey } from './calendar';

const on = (day: string) => getSeasonKey(new Date(`${day}T12:00:00Z`));

describe('easterSunday', () => {
  it.each([
    [2024, 3, 31],
    [2025, 4, 20],
    [2026, 4, 5],
    [2027, 3, 28],
    [2038, 4, 25],
  ])('%i', (year, month, day) => {
    expect(easterSunday(year)).toEqual({ year, month, day });
  });
});

describe('getSeasonKey', () => {
  it.each([
    ['2026-01-01', 'ano-novo'],
    ['2026-01-06', 'reis'],
    ['2026-02-14', 'dia-dos-namorados'],
    ['2026-02-17', 'carnaval'],
    ['2026-03-08', 'dia-da-mulher'],
    ['2026-03-20', 'primavera'],
    ['2026-04-05', 'pascoa'],
    ['2026-04-22', 'dia-da-terra'],
    ['2026-04-25', '25-de-abril'],
    ['2026-05-09', 'dia-da-europa'],
    ['2026-06-01', 'dia-da-crianca'],
    ['2026-06-05', 'dia-do-ambiente'],
    ['2026-06-10', 'dia-de-portugal'],
    ['2026-06-13', 'santos-populares'],
    ['2026-06-24', 'santos-populares'],
    ['2026-06-29', 'santos-populares'],
    ['2026-06-18', 'mes-do-orgulho'],
    ['2026-06-21', 'verao'],
    ['2026-08-08', 'aniversario'],
    ['2026-08-12', 'dia-da-juventude'],
    ['2026-08-25', 'feriado-de-pinhel'],
    ['2026-09-21', 'dia-da-paz'],
    ['2026-09-22', 'outono'],
    ['2026-10-05', 'implantacao-da-republica'],
    ['2026-10-31', 'halloween'],
    ['2026-11-11', 'sao-martinho'],
    ['2026-12-05', 'dia-do-voluntariado'],
    ['2026-12-10', 'dia-dos-direitos-humanos'],
    ['2026-12-25', 'natal'],
    ['2026-12-21', 'inverno'],
  ])('%s is %s', (day, key) => {
    expect(on(day)).toBe(key);
  });

  it('keeps the regular logo on ordinary days', () => {
    expect(on('2026-01-20')).toBeNull();
    expect(on('2026-05-20')).toBeNull();
    expect(on('2026-07-20')).toBeNull();
    expect(on('2026-11-20')).toBeNull();
  });

  it('carries New Year across the year boundary', () => {
    expect(on('2026-12-29')).toBeNull();
    expect(on('2026-12-30')).toBe('ano-novo');
    expect(on('2027-01-02')).toBe('ano-novo');
    expect(on('2027-01-03')).toBeNull();
  });

  it('moves Carnival and Easter with the year', () => {
    expect(on('2027-02-05')).toBeNull();
    expect(on('2027-02-06')).toBe('carnaval');
    expect(on('2027-02-09')).toBe('carnaval');
    expect(on('2027-02-10')).toBeNull();
    expect(on('2027-03-26')).toBe('pascoa');
    expect(on('2027-03-29')).toBe('pascoa');
    expect(on('2027-03-30')).toBeNull();
  });

  it('shows spring, summer and winter only on the day they begin', () => {
    const daysOf = (year: number, key: string) =>
      Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(year, 0, 1 + i, 12)))
        .filter((date) => date.getUTCFullYear() === year && getSeasonKey(date) === key)
        .map((date) => date.toISOString().slice(5, 10));

    // Published equinox and solstice dates, in Portuguese time.
    expect([2026, 2027, 2028].map((year) => daysOf(year, 'primavera'))).toEqual([
      ['03-20'],
      ['03-20'],
      ['03-20'],
    ]);
    expect([2026, 2027, 2028].map((year) => daysOf(year, 'verao'))).toEqual([
      ['06-21'],
      ['06-21'],
      ['06-20'],
    ]);
    expect([2026, 2027, 2028].map((year) => daysOf(year, 'inverno'))).toEqual([
      ['12-21'],
      ['12-22'],
      ['12-21'],
    ]);
  });

  it('follows the official ErasmusDays weeks', () => {
    // 13–18 October 2025 and 12–17 October 2026.
    expect(on('2025-10-12')).toBeNull();
    expect(on('2025-10-13')).toBe('erasmusdays');
    expect(on('2025-10-18')).toBe('erasmusdays');
    expect(on('2026-10-11')).toBeNull();
    expect(on('2026-10-12')).toBe('erasmusdays');
    expect(on('2026-10-17')).toBe('erasmusdays');
    expect(on('2026-10-18')).toBeNull();
  });

  it('lets a single day win over the festivity around it', () => {
    expect(on('2026-12-09')).toBe('natal');
    expect(on('2026-12-10')).toBe('dia-dos-direitos-humanos');
    expect(on('2038-04-25')).toBe('25-de-abril'); // also Easter Sunday
  });

  it('changes at midnight in Portugal, not UTC', () => {
    // 23:30 UTC on 31 May is already 1 June in Lisbon (UTC+1 in summer).
    expect(getSeasonKey(new Date('2026-05-31T22:30:00Z'))).toBeNull();
    expect(getSeasonKey(new Date('2026-05-31T23:30:00Z'))).toBe('dia-da-crianca');
  });
});
