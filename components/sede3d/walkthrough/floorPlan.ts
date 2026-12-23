import * as THREE from 'three';
import { extraOf, groupOf } from './walker';

/** Plan of one floor for the minimap, in SVG units (metres, y down). */
export type FloorPlan = {
  floor: string;
  rooms: { id: string | null; name: string; d: string }[];
  /** Walls and glass cut 1.2 m above the floor of the room beside them, as one stroked path. */
  walls: string;
};
export type WalkMap = { floors: FloorPlan[]; viewBox: [number, number, number, number] };

type Point = [number, number];
type Triangle = [Point, Point, Point];

const CUT = 1.2;
/** Walls this close to a room (metres) are drawn as cut at that room's height. */
const BESIDE = 0.7;
const PAD = 1.5;
const WALL_MATERIALS = ['parede', 'parede_estudio', 'madeira', 'vidro'];
const r2 = (n: number) => Math.round(n * 100) / 100;

const materialName = (mesh: THREE.Mesh) =>
  ([] as THREE.Material[]).concat(mesh.material)[0]?.name ?? '';

const distanceToSegment = ([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) => {
  const [dx, dy] = [bx - ax, by - ay];
  const f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - f * dx, y - ay - f * dy);
};
const isBeside = (p: Point, [a, b, c]: Triangle) => {
  const side = (u: Point, v: Point) =>
    (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]);
  const sides = [side(a, b), side(b, c), side(c, a)];
  if (sides.every((x) => x >= 0) || sides.every((x) => x <= 0)) return true;
  return [
    [a, b],
    [b, c],
    [c, a],
  ].some(([u, v]) => distanceToSegment(p, u, v) < BESIDE);
};

const eachTriangle = (
  mesh: THREE.Mesh,
  each: (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => void
) => {
  const { position } = mesh.geometry.attributes;
  const { index } = mesh.geometry;
  const count = index ? index.count : position.count;
  const corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;
  for (let i = 0; i < count; i += 3) {
    corners.forEach((v, k) =>
      v
        .fromBufferAttribute(position, index ? index.getX(i + k) : i + k)
        .applyMatrix4(mesh.matrixWorld)
    );
    each(...corners);
  }
};

/**
 * Plans of every floor: room floors (their upward faces) and a horizontal cut of the walls. The
 * rooms of one floor are not level (the old building is a metre lower than the new one), so each
 * wall is cut at the height of the room it stands beside. `include` are places outside the rooms
 * that the map must reach (the entrance).
 */
export const buildMap = (
  root: THREE.Object3D,
  axisX: THREE.Vector3,
  axisY: THREE.Vector3,
  roomId: (name: string) => string | null,
  include: THREE.Vector3[] = []
): WalkMap => {
  const plan = (p: THREE.Vector3): Point => [r2(p.dot(axisX)), r2(-p.dot(axisY))];
  const bounds = new THREE.Box2();
  include.forEach((p) => bounds.expandByPoint(new THREE.Vector2(...plan(p))));

  const walls: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  const byFloor = new Map<string, { rooms: FloorPlan['rooms']; levels: Map<number, Triangle[]> }>();
  const n = new THREE.Vector3();
  const edge = new THREE.Vector3();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const name = extraOf(mesh, 'sala') as string | undefined;
    if (!name) {
      if (groupOf(mesh) === 'edificio' && WALL_MATERIALS.includes(materialName(mesh))) {
        eachTriangle(mesh, (a, b, c) => walls.push([a.clone(), b.clone(), c.clone()]));
      }
      return;
    }
    const floor = (extraOf(mesh, 'piso') as string | undefined) ?? '?';
    const { max } = new THREE.Box3().setFromObject(mesh);
    const faces: Triangle[] = [];
    eachTriangle(mesh, (p, q, r) => {
      n.subVectors(q, p).cross(edge.subVectors(r, p));
      if (n.y <= 0 || n.y < 0.9 * n.length() || p.y < max.y - 0.05) return;
      const pts: Triangle = [plan(p), plan(q), plan(r)];
      pts.forEach((pt) => bounds.expandByPoint(new THREE.Vector2(...pt)));
      faces.push(pts);
    });
    // a slab's second material (its sides) has no top face: nothing to draw
    if (!faces.length) return;
    const entry = byFloor.get(floor) ?? { rooms: [], levels: new Map<number, Triangle[]>() };
    entry.rooms.push({
      id: roomId(name),
      name,
      d: faces.map(([a, b, c]) => `M${a}L${b}L${c}Z`).join(''),
    });
    const level = r2(max.y);
    entry.levels.set(level, [...(entry.levels.get(level) ?? []), ...faces]);
    byFloor.set(floor, entry);
  });

  /** The walls crossing height h, as lines on the plan. */
  const cutAt = (h: number) => {
    const lines: [Point, Point][] = [];
    for (const [p, q, r] of walls) {
      const cut: Point[] = [];
      for (const [u, v] of [
        [p, q],
        [q, r],
        [r, p],
      ]) {
        if (u.y < h !== v.y < h) cut.push(plan(u.clone().lerp(v, (h - u.y) / (v.y - u.y))));
      }
      if (cut.length === 2) lines.push([cut[0], cut[1]]);
    }
    return lines;
  };

  const floors = [...byFloor.entries()]
    .sort(([x], [y]) => x.localeCompare(y))
    .map(([floor, { rooms, levels }]) => {
      const drawn = new Set<string>();
      for (const [level, faces] of levels) {
        for (const [a, b] of cutAt(level + CUT)) {
          const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          if (faces.some((face) => isBeside(middle, face))) drawn.add(`M${a}L${b}`);
        }
      }
      return { floor, rooms, walls: [...drawn].join('') };
    });

  return {
    floors,
    viewBox: [
      r2(bounds.min.x - PAD),
      r2(bounds.min.y - PAD),
      r2(bounds.max.x - bounds.min.x + 2 * PAD),
      r2(bounds.max.y - bounds.min.y + 2 * PAD),
    ],
  };
};
