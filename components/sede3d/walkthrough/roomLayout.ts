import * as THREE from 'three';
import { extraOf } from './walker';

/**
 * The rooms of the headquarters as the model viewer has them (/sede-3d, ../data.ts), laid over the
 * architect's Revit model. The Revit export has one big training room on floor 1 and calls the
 * whole top floor of the new building "Sala de formação B"; the plans in use divide them:
 *   - floor 1: training rooms A (30 seats) and B (35 seats), with a wall between them; the landing
 *     in front of them belongs to the entrance hall;
 *   - floor 2: the multipurpose room, a meeting room and the terrace; in the old building, the
 *     attic with the pantry.
 *
 * `applyRoomLayout` edits the loaded scene before anything reads it: it splits the room floors,
 * builds the wall, sets out the chairs and moves the `info`, `sign` and `plaque` markers. A model
 * that already comes divided (no single big room A) is left as it is.
 *
 * Positions are in the new building's own axes, in metres: `s` along it (away from the hall) and
 * `t` across it (towards the back). Measured on public/models/sede-revit.glb.
 */
const ALONG = new THREE.Vector3(0.3817, 0, 0.9243).normalize();
const ACROSS = new THREE.Vector3(ALONG.z, 0, -ALONG.x);
const at = (s: number, t: number, y: number) =>
  new THREE.Vector3().addScaledVector(ALONG, s).addScaledVector(ACROSS, t).setY(y);

const FLOOR_1 = 4.03;
const FLOOR_2 = 7.08;
/** Markers of the room info points float this far above the floor. */
const INFO_HEIGHT = 1.5;
const PLAQUE_HEIGHT = 1.5;

/** The wall between rooms A and B: on the piers between the windows, with a doorway at the back. */
const WALL = { s: 25.85, from: -12.72, to: -5.3, thickness: 0.12, height: 2.65 };
const DOORWAY = { from: -6.55, to: -5.6, height: 2.1 };
/** Room side of the wall between the landing and room A, left of its doors. */
const LANDING_WALL = 19.31;
/** Top floor: inner face lines of the glass front, the glass side and the meeting-room wall. */
const TOP = { front: 19.5, side: -10.35, meeting: 27.9 };

type Row = { s: number; first: number; seats: number };
const CHAIR_GAP = 0.64;
const SEATS: Row[] = [
  // room A: 30
  { s: 21.2, first: -7.4, seats: 8 },
  { s: 22.1, first: -7.4, seats: 8 },
  { s: 23.0, first: -7.72, seats: 7 },
  { s: 23.9, first: -7.72, seats: 7 },
  // room B: 35
  { s: 26.75, first: -6.6, seats: 9 },
  { s: 27.6, first: -6.6, seats: 9 },
  { s: 28.45, first: -6.6, seats: 9 },
  { s: 29.3, first: -6.92, seats: 8 },
];

export const ROOM_NAMES = {
  hall: 'Átrio de entrada',
  a: 'Sala de formação A',
  b: 'Sala de formação B',
  multipurpose: 'Sala polivalente',
  meeting: 'Sala de reuniões',
  terrace: 'Terraço',
  attic: 'Sótão e copa',
} as const;
/** Names in the Revit export that the layout replaces. */
const REVIT = { trainingRoom: ROOM_NAMES.a, topFloor: ROOM_NAMES.b, attic: 'Escritório' } as const;
/** Floor area of the attic with room to stand (1.75 m); the rest is under the eaves. */
const ATTIC_AREA = 30;

// ---------- splitting floors ----------

/** The part of a triangle mesh on the side of a vertical plane where along·p ≥ offset (null: none). */
const clip = (
  geometry: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
  normal: THREE.Vector3,
  offset: number
): THREE.BufferGeometry | null => {
  const names = Object.keys(geometry.attributes);
  const { index } = geometry;
  const count = index ? index.count : geometry.attributes.position.count;
  const out: Record<string, number[]> = Object.fromEntries(names.map((n) => [n, []]));
  const p = new THREE.Vector3();
  const read = (i: number) => {
    const vertex = names.map((n) => {
      const a = geometry.attributes[n];
      return Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k));
    });
    p.fromBufferAttribute(geometry.attributes.position, i).applyMatrix4(matrix);
    return { vertex, d: p.dot(normal) - offset };
  };
  for (let i = 0; i < count; i += 3) {
    const corners = [i, i + 1, i + 2].map((k) => read(index ? index.getX(k) : k));
    const kept: number[][][] = [];
    corners.forEach((u, k) => {
      const v = corners[(k + 1) % 3];
      if (u.d >= 0) kept.push(u.vertex);
      if (u.d >= 0 !== v.d >= 0) {
        const f = u.d / (u.d - v.d);
        kept.push(u.vertex.map((values, a) => values.map((x, c) => x + (v.vertex[a][c] - x) * f)));
      }
    });
    for (let k = 1; k + 1 < kept.length; k++) {
      for (const vertex of [kept[0], kept[k], kept[k + 1]]) {
        vertex.forEach((values, a) => out[names[a]].push(...values));
      }
    }
  }
  if (!out.position.length) return null;
  const result = new THREE.BufferGeometry();
  names.forEach((n) =>
    result.setAttribute(
      n,
      new THREE.Float32BufferAttribute(out[n], geometry.attributes[n].itemSize)
    )
  );
  return result;
};

/** Cut floor meshes along a line; what lies beyond it becomes new meshes of the room `beyond`. */
const splitFloor = (
  meshes: THREE.Mesh[],
  normal: THREE.Vector3,
  offset: number,
  beyond: string
): THREE.Mesh[] => {
  const back = normal.clone().negate();
  const cut: THREE.Mesh[] = [];
  for (const mesh of meshes) {
    const far = clip(mesh.geometry, mesh.matrixWorld, normal, offset);
    if (!far) continue;
    const near = clip(mesh.geometry, mesh.matrixWorld, back, -offset);
    if (!near) {
      mesh.userData.sala = beyond;
      cut.push(mesh);
      continue;
    }
    const other = mesh.clone();
    other.geometry = far;
    other.userData = { ...mesh.userData, sala: beyond };
    mesh.geometry = near;
    mesh.parent?.add(other);
    cut.push(other);
  }
  return cut;
};

/** Area of the upward faces at the top of some floor meshes. */
const topArea = (meshes: THREE.Mesh[]) => {
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let area = 0;
  for (const mesh of meshes) {
    const top = new THREE.Box3().setFromObject(mesh).max.y;
    const { position } = mesh.geometry.attributes;
    const { index } = mesh.geometry;
    const count = index ? index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      [a, b, c].forEach((v, k) =>
        v
          .fromBufferAttribute(position, index ? index.getX(i + k) : i + k)
          .applyMatrix4(mesh.matrixWorld)
      );
      const n = b.sub(a).cross(c.sub(a));
      if (n.y > 0.9 * n.length() && a.y > top - 0.05) area += n.length() / 2;
    }
  }
  return Math.round(area);
};

// ---------- the wall ----------

const materialNamed = (root: THREE.Object3D, name: string) => {
  let found: THREE.Material | null = null;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (found || !mesh.isMesh) return;
    found = ([] as THREE.Material[]).concat(mesh.material).find((m) => m.name === name) ?? null;
  });
  return found ?? new THREE.MeshStandardMaterial({ name, color: 0xf2eee6 });
};

/** A box standing across the building; texture coordinates in metres, like the model's walls. */
const slab = (
  s: number,
  t: [number, number],
  y: [number, number],
  thickness: number,
  material: THREE.Material
) => {
  const size = [t[1] - t[0], y[1] - y[0], thickness];
  const geometry = new THREE.BoxGeometry(...(size as [number, number, number]));
  const { uv, normal } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const side = Math.abs(normal.getX(i)) > 0.5;
    const flat = Math.abs(normal.getY(i)) > 0.5;
    uv.setXY(
      i,
      uv.getX(i) * (side ? thickness : size[0]),
      uv.getY(i) * (flat ? thickness : size[1])
    );
  }
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(at(s, (t[0] + t[1]) / 2, (y[0] + y[1]) / 2));
  mesh.rotation.y = Math.atan2(ALONG.x, ALONG.z);
  return mesh;
};

const buildWall = (root: THREE.Object3D) => {
  const plaster = materialNamed(root, 'parede');
  const top = FLOOR_1 + WALL.height;
  const head = FLOOR_1 + DOORWAY.height;
  const wall = new THREE.Group();
  wall.userData = { grupo: 'edificio', piso: 'P1' };
  wall.add(
    slab(WALL.s, [WALL.from, DOORWAY.from], [FLOOR_1, top], WALL.thickness, plaster),
    slab(WALL.s, [DOORWAY.from, DOORWAY.to], [head, top], WALL.thickness, plaster),
    slab(WALL.s, [DOORWAY.to, WALL.to], [FLOOR_1, top], WALL.thickness, plaster)
  );
  const door = new THREE.Group();
  door.userData = { grupo: 'porta', piso: 'P1' };
  door.add(
    slab(
      WALL.s,
      [DOORWAY.from, DOORWAY.to],
      [FLOOR_1, head],
      0.05,
      materialNamed(root, 'madeira_veio')
    )
  );
  root.add(wall, door);
};

// ---------- furniture and markers ----------

const setOutChairs = (root: THREE.Object3D) => {
  const chairs: THREE.Object3D[] = [];
  const p = new THREE.Vector3();
  root.traverse((o) => {
    if (o.userData.grupo !== 'mobiliario' || !o.name.startsWith('cadeira')) return;
    o.getWorldPosition(p);
    if (Math.abs(p.y - FLOOR_1) < 0.1 && p.dot(ALONG) > LANDING_WALL) chairs.push(o);
  });
  const places = SEATS.flatMap((row) =>
    Array.from({ length: row.seats }, (_, i) => at(row.s, row.first - i * CHAIR_GAP, FLOOR_1))
  );
  // the two chairs turned to the audience are not part of the rows
  const facing = (o: THREE.Object3D) =>
    new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld).dot(ALONG);
  chairs.sort((a, b) => Math.sign(facing(b)) - Math.sign(facing(a)));
  chairs.forEach((chair, i) => {
    const place = places[i];
    if (place) chair.position.copy(chair.parent ? chair.parent.worldToLocal(place) : place);
    else chair.removeFromParent();
  });
};

type Marker = {
  visita: 'info' | 'sign' | 'plaque';
  id: string;
  sala: string;
  position: THREE.Vector3;
  extras: Record<string, unknown>;
};

const markersFor = (area: (room: string) => number): Marker[] => {
  const toTable = ALONG.clone().multiplyScalar(0.4).add(ACROSS).normalize();
  const info = (
    id: string,
    sala: string,
    piso: string,
    position: THREE.Vector3,
    dir: THREE.Vector3,
    m2 = area(sala)
  ): Marker => ({
    visita: 'info',
    id,
    sala,
    position: position.setY(position.y + INFO_HEIGHT),
    extras: { piso, area: m2, dir: dir.toArray() },
  });
  const towardsHall = ALONG.clone().negate().toArray();
  return [
    info('sala-de-formacao-a', ROOM_NAMES.a, 'P1', at(20.3, -9.6, FLOOR_1), ALONG),
    info('sala-de-formacao-b', ROOM_NAMES.b, 'P1', at(26.25, -9.6, FLOOR_1), ALONG),
    info('sala-polivalente', ROOM_NAMES.multipurpose, 'P2', at(22, -8.6, FLOOR_2), ALONG),
    info('sala-de-reunioes', ROOM_NAMES.meeting, 'P2', at(28.5, -9.6, FLOOR_2), toTable),
    info('terraco', ROOM_NAMES.terrace, 'P2', at(22, -11.5, FLOOR_2), ALONG),
    {
      visita: 'sign',
      id: 'formacao-a',
      sala: ROOM_NAMES.a,
      position: at(WALL.s - WALL.thickness / 2 - 0.01, -9.6, FLOOR_1 + 1.7),
      extras: { normal: towardsHall, width: 2.6 },
    },
    {
      visita: 'plaque',
      id: 'formacao-a',
      sala: ROOM_NAMES.a,
      position: at(LANDING_WALL - 0.01, -8.75, FLOOR_1 + PLAQUE_HEIGHT),
      extras: { normal: towardsHall },
    },
    {
      visita: 'plaque',
      id: 'formacao-b',
      sala: ROOM_NAMES.b,
      position: at(WALL.s - WALL.thickness / 2 - 0.01, -6.95, FLOOR_1 + PLAQUE_HEIGHT),
      extras: { normal: towardsHall },
    },
  ];
};

export const applyRoomLayout = (root: THREE.Object3D) => {
  root.updateMatrixWorld(true);
  const floors: THREE.Mesh[] = [];
  const markers: THREE.Object3D[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && extraOf(o, 'sala')) floors.push(o as THREE.Mesh);
    if (o.userData.visita) markers.push(o);
  });
  const named = (name: string) => floors.filter((m) => extraOf(m, 'sala') === name);
  const centre = (m: THREE.Mesh) =>
    new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());

  const training = named(REVIT.trainingRoom);
  const landing = training.filter((m) => centre(m).dot(ALONG) < LANDING_WALL);
  const big = training.filter((m) => !landing.includes(m));
  const reach = Math.max(
    ...big.map((m) => new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).z)
  );
  if (!(reach > 10)) return; // already divided, or another model

  // floor 2 first: its Revit name is the one training room B takes on floor 1
  const top = named(REVIT.topFloor);
  top.forEach((m) => (m.userData.sala = ROOM_NAMES.terrace));
  const inside = splitFloor(top, ACROSS, TOP.side, ROOM_NAMES.multipurpose);
  floors.push(...inside.filter((m) => !floors.includes(m)));
  const strip = splitFloor(
    inside,
    ALONG.clone().negate(),
    -TOP.front,
    ROOM_NAMES.terrace // the strip of floor outside the glass front
  );
  const meeting = splitFloor(
    inside.filter((m) => !strip.includes(m)),
    ALONG,
    TOP.meeting,
    ROOM_NAMES.meeting
  );
  named(REVIT.attic).forEach((m) => (m.userData.sala = ROOM_NAMES.attic));
  landing.forEach((m) => (m.userData.sala = ROOM_NAMES.hall));
  const roomB = splitFloor(big, ALONG, WALL.s, ROOM_NAMES.b);
  for (const m of [...strip, ...meeting, ...roomB]) if (!floors.includes(m)) floors.push(m);

  buildWall(root);
  setOutChairs(root);

  const area = (room: string) => topArea(named(room));
  const replaced: string[] = [REVIT.trainingRoom, REVIT.topFloor];
  for (const marker of markers) {
    const { visita, id, sala } = marker.userData;
    if (visita === 'info' && sala === ROOM_NAMES.hall) marker.userData.area = area(sala);
    if (visita === 'info' && sala === REVIT.attic) {
      Object.assign(marker.userData, { id: 'sotao', sala: ROOM_NAMES.attic, area: ATTIC_AREA });
    }
    if (visita === 'info' && replaced.includes(sala)) marker.removeFromParent();
    if (visita === 'plaque') marker.removeFromParent();
    // the sign on the far wall of the big room is in room B now; the one upstairs goes
    if (visita === 'sign' && id === 'formacao-b') marker.removeFromParent();
    if (visita === 'sign' && id === 'formacao-a') {
      Object.assign(marker.userData, { id: 'formacao-b', sala: ROOM_NAMES.b });
    }
  }
  for (const { visita, id, sala, position, extras } of markersFor(area)) {
    const marker = new THREE.Object3D();
    marker.name = `${visita}:${id}`;
    marker.position.copy(position);
    marker.userData = { visita, id, sala, ...extras };
    root.add(marker);
  }
  root.updateMatrixWorld(true);
};
