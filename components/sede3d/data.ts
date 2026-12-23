/**
 * Room data for the 3D model of the HawkStars headquarters (`/sede-3d`).
 *
 * The model itself is built in Blender (sede_hawkstars.py, exported to public/models/sede-blender.glb)
 * from the architect's floor plans, calibrated against the topographic survey. Each room here has a
 * matching anchor node in the GLB (glTF extras `sala: <id>`), where the viewer puts the room's label
 * and points the camera.
 *
 * Room outlines are traced in plan pixels from the architect's plans; the survey puts the plan scale
 * at 11.2 / 461 × 0.9172 m per pixel (old building ≈ 10.3 × 10.2 m, whole complex ≈ 33 m long).
 * Areas are therefore estimates.
 *
 * Names and descriptions are in i18n/locales/{pt,en}/sede-3d.json, under `rooms.<id>`.
 */

export type Pt = [number, number];
export type FloorView = 'ext' | '0' | '1' | '2';

/** Plan pixel → metres, with the scale fitted to the plot limits of the survey. */
const K = (11.2 / 461) * 0.9172;
const X = (px: number) => (px - 78) * K;
const Z = (py: number) => (py - 42) * K;
const P = (pts: Pt[]): Pt[] => pts.map(([px, py]) => [X(px), Z(py)]);
const R = (px0: number, py0: number, px1: number, py1: number): Pt[] => [
  [X(px0), Z(py0)],
  [X(px1), Z(py0)],
  [X(px1), Z(py1)],
  [X(px0), Z(py1)],
];

const polygonArea = (pts: Pt[]) => {
  let a = 0;
  pts.forEach(([x1, z1], i) => {
    const [x2, z2] = pts[(i + 1) % pts.length];
    a += x1 * z2 - x2 * z1;
  });
  return Math.abs(a / 2);
};

/** Room swatches reuse the site's colour tokens (rendered as CSS, never as 3D materials). */
const C = {
  blue: 'var(--color-ink-light)',
  gold: 'var(--color-gold)',
  green: 'var(--color-green)',
  ink: 'var(--color-ink)',
  terra: 'var(--color-terracotta)',
  dark: 'var(--color-disabled)',
};

export type Room = {
  id: string;
  floor: FloorView;
  color: string;
  /** Floor area in m² (estimate). */
  area: number;
};

const room = ({ poly, ...r }: Omit<Room, 'area'> & { poly: Pt[] }): Room => ({
  ...r,
  area: Math.round(polygonArea(poly)),
});

export const ROOMS: Room[] = [
  room({
    id: 'restaurante',
    floor: '0',
    color: C.terra,
    poly: R(104, 78, 375, 470),
  }),
  room({
    id: 'cozinha',
    floor: '0',
    color: C.dark,
    poly: R(380, 78, 510, 240),
  }),
  room({
    id: 'wc',
    floor: '0',
    color: C.blue,
    poly: R(380, 310, 510, 470),
  }),
  room({
    id: 'gaming',
    floor: '0',
    color: C.ink,
    poly: P([
      [868, 278],
      [950, 268],
      [930, 100],
      [1262, 78],
      [1300, 215],
      [1270, 345],
      [1040, 468],
      [868, 474],
    ]),
  }),
  room({
    id: 'gravacao',
    floor: '0',
    color: C.dark,
    poly: P([
      [1262, 78],
      [1535, 45],
      [1545, 372],
      [1270, 420],
      [1270, 345],
      [1300, 215],
    ]),
  }),
  room({
    id: 'cowork',
    floor: '1',
    color: C.blue,
    poly: R(104, 195, 512, 470),
  }),
  room({
    id: 'reunioes1',
    floor: '1',
    color: C.gold,
    poly: R(104, 78, 268, 190),
  }),
  room({
    id: 'gabinete',
    floor: '1',
    color: C.green,
    poly: R(372, 78, 510, 190),
  }),
  room({
    id: 'atrio',
    floor: '1',
    color: C.gold,
    poly: P([
      [540, 55],
      [852, 52],
      [858, 95],
      [930, 100],
      [950, 268],
      [866, 278],
      [866, 472],
      [540, 472],
    ]),
  }),
  room({
    id: 'formacao-a',
    floor: '1',
    color: C.terra,
    poly: P([
      [1010, 210],
      [1268, 165],
      [1310, 395],
      [1052, 440],
    ]),
  }),
  room({
    id: 'formacao-b',
    floor: '1',
    color: C.ink,
    poly: P([
      [1262, 75],
      [1530, 48],
      [1538, 372],
      [1310, 395],
    ]),
  }),
  room({
    id: 'sotao',
    floor: '2',
    color: C.gold,
    poly: R(190, 78, 440, 238),
  }),
  room({
    id: 'auditorio',
    floor: '2',
    color: C.blue,
    poly: P([
      [1000, 150],
      [1400, 115],
      [1405, 312],
      [1220, 345],
      [1044, 378],
      [1018, 260],
    ]),
  }),
  room({
    id: 'reunioes2',
    floor: '2',
    color: C.ink,
    poly: P([
      [1410, 60],
      [1535, 48],
      [1545, 290],
      [1412, 312],
    ]),
  }),
  room({
    id: 'terraco',
    floor: '2',
    color: C.green,
    poly: P([
      [1044, 378],
      [1220, 347],
      [1548, 292],
      [1554, 380],
      [1050, 468],
    ]),
  }),
  room({
    id: 'edificio-antigo',
    floor: 'ext',
    color: C.terra,
    poly: R(78, 42, 540, 498),
  }),
  room({
    id: 'atrio-ext',
    floor: 'ext',
    color: C.gold,
    poly: P([
      [540, 42],
      [856, 42],
      [862, 90],
      [985, 78],
      [1048, 474],
      [1010, 490],
      [540, 498],
    ]),
  }),
  room({
    id: 'edificio-novo',
    floor: 'ext',
    color: C.ink,
    poly: P([
      [990, 82],
      [1542, 36],
      [1554, 380],
      [1050, 468],
    ]),
  }),
];

export const FLOORS: FloorView[] = ['ext', '0', '1', '2'];
