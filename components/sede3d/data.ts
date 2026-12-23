/**
 * Room data for the 3D model of the HawkStars headquarters (`/sede-3d`).
 *
 * The model (public/models/sede.glb, also used by the walkthrough) is built in Blender by
 * sede_modelo.py from the architect's Revit file. Each room here has a matching info point in the
 * GLB (glTF extras `visita: 'info'`, `id`), and each volume a `visita: 'volume'` one, where the
 * viewer puts the label and points the camera.
 *
 * Areas are those of the licensing project (September 2026), rounded; the training room (78 m²) is
 * shared between A and B by the position of the movable partition.
 *
 * Names and descriptions are in i18n/locales/{pt,en}/sede-3d.json, under `rooms.<id>`.
 */

export const MODEL_URL = '/models/sede.glb';
export const DECODER_PATH = '/models/draco/';

export type FloorView = 'ext' | '0' | '1' | '2';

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
  /** Floor area in m²; the volumes of the exterior view have none. */
  area?: number;
};

export const ROOMS: Room[] = [
  { id: 'restaurante', floor: '0', color: C.terra, area: 52 },
  { id: 'cozinha', floor: '0', color: C.dark, area: 9 },
  { id: 'wc-restaurante', floor: '0', color: C.blue, area: 5 },
  { id: 'vestiario', floor: '0', color: C.gold, area: 3 },
  { id: 'gaming', floor: '0', color: C.ink, area: 52 },
  { id: 'gravacao', floor: '0', color: C.dark, area: 38 },
  { id: 'cowork', floor: '1', color: C.blue, area: 61 },
  { id: 'reunioes1', floor: '1', color: C.gold, area: 9 },
  { id: 'gabinete', floor: '1', color: C.green, area: 8 },
  { id: 'atrio', floor: '1', color: C.gold, area: 50 },
  { id: 'wc', floor: '1', color: C.blue, area: 15 },
  { id: 'convivio', floor: '1', color: C.green, area: 19 },
  { id: 'formacao-a', floor: '1', color: C.terra, area: 46 },
  { id: 'formacao-b', floor: '1', color: C.ink, area: 32 },
  { id: 'sotao', floor: '2', color: C.gold, area: 23 },
  { id: 'auditorio', floor: '2', color: C.blue, area: 33 },
  { id: 'reunioes2', floor: '2', color: C.ink, area: 14 },
  { id: 'distribuicao', floor: '2', color: C.dark, area: 5 },
  { id: 'terraco', floor: '2', color: C.green, area: 131 },
  { id: 'edificio-antigo', floor: 'ext', color: C.terra },
  { id: 'atrio-ext', floor: 'ext', color: C.gold },
  { id: 'edificio-novo', floor: 'ext', color: C.ink },
];

export const FLOORS: FloorView[] = ['ext', '0', '1', '2'];
