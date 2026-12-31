/**
 * Mural geometry. One grid cell is 2:3, so a single cell fits a portrait photo and two
 * side by side come out at 4:3 — phone photos keep almost their whole frame.
 */
export type TileSize = 'portrait' | 'landscape' | 'tall' | 'feature';

export const MURAL_COLUMNS = { base: 2, md: 4, lg: 6 } as const;
export type MuralBreakpoint = keyof typeof MURAL_COLUMNS;

type Span = { cols: number; rows: number };

/** Must match TILE_CLASS in GroupMural.tsx. */
export const getTileSpan = (size: TileSize, breakpoint: MuralBreakpoint): Span => {
  switch (size) {
    case 'portrait':
      return { cols: 1, rows: 1 };
    case 'landscape':
      return { cols: 2, rows: 1 };
    case 'tall':
      return { cols: 2, rows: 2 };
    case 'feature':
      return breakpoint === 'base' ? { cols: 2, rows: 1 } : { cols: 4, rows: 2 };
  }
};

/** How many painted single-cell tiles complete the last row at a breakpoint. */
export const getFillerCount = (sizes: TileSize[], breakpoint: MuralBreakpoint): number => {
  const columns = MURAL_COLUMNS[breakpoint];
  const cells = sizes.reduce((total, size) => {
    const { cols, rows } = getTileSpan(size, breakpoint);
    return total + cols * rows;
  }, 0);
  return (columns - (cells % columns)) % columns;
};

export const getSizeFromDimensions = (width?: number | null, height?: number | null): TileSize =>
  width && height && height > width ? 'portrait' : 'landscape';
