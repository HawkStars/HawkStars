import { SITE_TIME_ZONE } from '@/utils/date';

export type SeasonKey =
  | 'ano-novo'
  | 'reis'
  | 'dia-dos-namorados'
  | 'carnaval'
  | 'dia-da-mulher'
  | 'primavera'
  | 'pascoa'
  | 'dia-da-terra'
  | '25-de-abril'
  | 'dia-da-europa'
  | 'dia-da-crianca'
  | 'mes-do-orgulho'
  | 'dia-do-ambiente'
  | 'dia-de-portugal'
  | 'santos-populares'
  | 'verao'
  | 'aniversario'
  | 'dia-da-juventude'
  | 'feriado-de-pinhel'
  | 'dia-da-paz'
  | 'outono'
  | 'implantacao-da-republica'
  | 'erasmusdays'
  | 'halloween'
  | 'sao-martinho'
  | 'dia-do-voluntariado'
  | 'natal'
  | 'dia-dos-direitos-humanos'
  | 'inverno';

/** A calendar day in the site's time zone. `month` is 1–12. */
type CalendarDay = { year: number; month: number; day: number };
type MonthDay = `${number}-${number}`;
type SeasonRule = { key: SeasonKey; matches: (today: CalendarDay) => boolean };

const DAY_MS = 86_400_000;

const dayNumber = ({ year, month, day }: CalendarDay) => Date.UTC(year, month - 1, day) / DAY_MS;

const toOrdinal = (monthDay: MonthDay) => {
  const [month, day] = monthDay.split('-').map(Number);
  return month * 100 + day;
};

/** Same dates every year, both ends included. A range may cross New Year ('12-30' → '01-02'). */
const yearly = (from: MonthDay, to: MonthDay = from) => {
  const start = toOrdinal(from);
  const end = toOrdinal(to);
  return ({ month, day }: CalendarDay) => {
    const today = month * 100 + day;
    return start <= end ? today >= start && today <= end : today >= start || today <= end;
  };
};

/** Easter Sunday in the Gregorian calendar (Meeus/Jones/Butcher algorithm). */
export const easterSunday = (year: number): CalendarDay => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return { year, month: Math.floor(n / 31), day: (n % 31) + 1 };
};

/** Days counted from Easter Sunday, both ends included (negative = before). */
const aroundEaster = (from: number, to: number) => (today: CalendarDay) => {
  const offset = dayNumber(today) - dayNumber(easterSunday(today.year));
  return offset >= from && offset <= to;
};

/** ErasmusDays run Monday to Saturday, starting on the second Monday of October. */
const erasmusDays = (today: CalendarDay) => {
  const firstWeekday = new Date(Date.UTC(today.year, 9, 1)).getUTCDay();
  const secondMonday = 1 + ((8 - firstWeekday) % 7) + 7;
  return today.month === 10 && today.day >= secondMonday && today.day <= secondMonday + 5;
};

/**
 * When each season is on. The first match wins, so the order is the priority:
 * single days, then multi-day festivities, then Pride month, then the four seasons.
 * Any day that matches nothing shows the regular logo.
 */
const SEASON_RULES: SeasonRule[] = [
  // Single days
  { key: 'dia-dos-namorados', matches: yearly('2-14') },
  { key: 'dia-da-mulher', matches: yearly('3-8') },
  { key: 'dia-da-terra', matches: yearly('4-22') },
  { key: '25-de-abril', matches: yearly('4-25') },
  { key: 'dia-da-europa', matches: yearly('5-9') },
  { key: 'dia-da-crianca', matches: yearly('6-1') },
  { key: 'dia-do-ambiente', matches: yearly('6-5') },
  { key: 'dia-de-portugal', matches: yearly('6-10') },
  // Official constitution date (8 August 2023), as published on the press page.
  { key: 'aniversario', matches: yearly('8-8') },
  { key: 'dia-da-juventude', matches: yearly('8-12') },
  { key: 'feriado-de-pinhel', matches: yearly('8-25') },
  { key: 'dia-da-paz', matches: yearly('9-21') },
  { key: 'implantacao-da-republica', matches: yearly('10-5') },
  { key: 'sao-martinho', matches: yearly('11-11') },
  { key: 'dia-do-voluntariado', matches: yearly('12-5') },
  { key: 'dia-dos-direitos-humanos', matches: yearly('12-10') },

  // Festivities
  { key: 'ano-novo', matches: yearly('12-30', '1-2') },
  { key: 'reis', matches: yearly('1-5', '1-6') },
  { key: 'carnaval', matches: aroundEaster(-50, -47) }, // Saturday to Shrove Tuesday
  { key: 'pascoa', matches: aroundEaster(-2, 1) }, // Good Friday to Easter Monday
  { key: 'santos-populares', matches: yearly('6-12', '6-13') }, // Santo António
  { key: 'santos-populares', matches: yearly('6-23', '6-24') }, // São João
  { key: 'santos-populares', matches: yearly('6-28', '6-29') }, // São Pedro
  { key: 'erasmusdays', matches: erasmusDays },
  { key: 'halloween', matches: yearly('10-29', '10-31') },
  { key: 'natal', matches: yearly('12-8', '12-26') },

  { key: 'mes-do-orgulho', matches: yearly('6-1', '6-30') },

  // The first two weeks of each season
  { key: 'primavera', matches: yearly('3-20', '4-2') },
  { key: 'verao', matches: yearly('6-21', '7-4') },
  { key: 'outono', matches: yearly('9-22', '10-5') },
  { key: 'inverno', matches: yearly('12-21', '1-3') },
];

const siteDay = new Intl.DateTimeFormat('en-US', {
  timeZone: SITE_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

const toCalendarDay = (date: Date): CalendarDay => {
  const parts = Object.fromEntries(
    siteDay.formatToParts(date).map(({ type, value }) => [type, Number(value)])
  );
  return { year: parts.year, month: parts.month, day: parts.day };
};

/** The season on at that moment in Portugal, or `null` on an ordinary day. */
export const getSeasonKey = (date: Date): SeasonKey | null => {
  const today = toCalendarDay(date);
  return SEASON_RULES.find(({ matches }) => matches(today))?.key ?? null;
};
