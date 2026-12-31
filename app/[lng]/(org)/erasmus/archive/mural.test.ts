import { describe, expect, it, vi } from 'vitest';
import {
  getFillerCount,
  getSizeFromDimensions,
  getTileSpan,
  MURAL_COLUMNS,
  type MuralBreakpoint,
  type TileSize,
} from './mural';
import { archivePhotos } from './config';
import en from '@/i18n/locales/en/erasmus-archive.json';
import pt from '@/i18n/locales/pt/erasmus-archive.json';

vi.mock('next/image', () => ({}));

const breakpoints = Object.keys(MURAL_COLUMNS) as MuralBreakpoint[];

/** Same placement as `grid-auto-flow: dense`; returns how many rows the tiles take. */
const packRows = (sizes: TileSize[], breakpoint: MuralBreakpoint): number => {
  const columns = MURAL_COLUMNS[breakpoint];
  const taken = new Set<string>();
  let rowCount = 0;

  for (const size of sizes) {
    const { cols, rows } = getTileSpan(size, breakpoint);
    const cellsAt = (row: number, col: number) =>
      Array.from(
        { length: rows * cols },
        (_, i) => `${row + Math.floor(i / cols)}:${col + (i % cols)}`
      );

    let position = 0;
    for (; ; position++) {
      const col = position % columns;
      if (col + cols > columns) continue;
      const cells = cellsAt(Math.floor(position / columns), col);
      if (cells.some((cell) => taken.has(cell))) continue;
      cells.forEach((cell) => taken.add(cell));
      break;
    }
    rowCount = Math.max(rowCount, Math.floor(position / columns) + rows);
  }

  expect(taken.size).toBe(rowCount * columns);
  return rowCount;
};

describe('Erasmus+ mural', () => {
  it.each(breakpoints)('packs the shipped photos into a full rectangle (%s)', (breakpoint) => {
    const sizes = archivePhotos.map((photo) => photo.size);
    const fillers = Array<TileSize>(getFillerCount(sizes, breakpoint)).fill('portrait');
    expect(packRows([...sizes, ...fillers], breakpoint)).toBeGreaterThan(0);
  });

  it('has a caption in both languages for every photo', () => {
    for (const { captionKey } of archivePhotos) {
      expect(en).toHaveProperty(captionKey);
      expect(pt).toHaveProperty(captionKey);
    }
  });

  it('picks the tile shape from the photo dimensions', () => {
    expect(getSizeFromDimensions(1500, 2000)).toBe('portrait');
    expect(getSizeFromDimensions(2000, 1500)).toBe('landscape');
    expect(getSizeFromDimensions(null, null)).toBe('landscape');
  });
});
