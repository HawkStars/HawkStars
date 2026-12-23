import { readFileSync } from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { MOCK_TRAINING_ROOM_SIGNS } from './trainingRoomSigns';
import { buildMap, type WalkMap } from './floorPlan';
import { applyRoomLayout } from './roomLayout';
import { buildCollision, createWalker, extraOf, type Walker } from './walker';

/** The published model's geometry, extras and material names (no textures: there is no DOM here). */
const loadModel = () => {
  const file = readFileSync(path.resolve('public/models/sede-revit.glb'));
  const jsonLength = file.readUInt32LE(12);
  const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
  const bin = file.subarray(28 + jsonLength);
  const accessor = (i: number) => {
    const a = gltf.accessors[i];
    const view = gltf.bufferViews[a.bufferView];
    const items = a.type === 'VEC3' ? 3 : 1;
    const size = a.componentType === 5123 ? 2 : 4;
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const stride = view.byteStride ?? size * items;
    return Array.from({ length: a.count * items }, (_, k) => {
      const at = start + Math.floor(k / items) * stride + (k % items) * size;
      if (a.componentType === 5126) return bin.readFloatLE(at);
      return size === 2 ? bin.readUInt16LE(at) : bin.readUInt32LE(at);
    });
  };
  const root = new THREE.Group();
  for (const node of gltf.nodes) {
    const o = new THREE.Group();
    o.name = node.name;
    Object.assign(o.userData, node.extras);
    if (node.translation) o.position.fromArray(node.translation);
    if (node.rotation) o.quaternion.fromArray(node.rotation);
    if (node.scale) o.scale.fromArray(node.scale);
    for (const p of gltf.meshes[node.mesh]?.primitives ?? []) {
      const geometry = new THREE.BufferGeometry();
      const position = new THREE.Float32BufferAttribute(accessor(p.attributes.POSITION), 3);
      geometry.setAttribute('position', position);
      geometry.setIndex(accessor(p.indices));
      const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      material.name = gltf.materials[p.material].name;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = node.name;
      o.add(mesh);
    }
    root.add(o);
  }
  root.updateMatrixWorld(true);
  return root;
};

let root: THREE.Object3D;
let walker: Walker;
let map: WalkMap;
const marks = (kind: string) => {
  const found: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (o.userData.visita === kind) found.push(o);
  });
  return found;
};
const world = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
const ray = new THREE.Raycaster(undefined, new THREE.Vector3(0, -1, 0), 0, 2);
const roomAt = (p: THREE.Vector3) => {
  const floors: THREE.Object3D[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && extraOf(o, 'sala')) floors.push(o);
  });
  ray.ray.origin.copy(p).y += 0.5;
  const hit = ray.intersectObjects(floors, false)[0];
  return hit ? extraOf(hit.object, 'sala') : null;
};

beforeAll(() => {
  root = loadModel();
  applyRoomLayout(root);
  walker = createWalker(buildCollision(root));
  const { x, y } = marks('mapa')[0].userData;
  const entrance = marks('spot').find((o) => o.userData.id === 'entrada')!;
  map = buildMap(root, new THREE.Vector3(...x), new THREE.Vector3(...y), (name) => name, [
    world(entrance),
  ]);
}, 60_000);

describe('rooms of the walkthrough', () => {
  it('has the training rooms on floor 1 and the multipurpose room upstairs, as /sede-3d', () => {
    const floors = Object.fromEntries(marks('info').map((o) => [o.userData.sala, o.userData.piso]));
    expect(floors).toMatchObject({
      'Sala de formação A': 'P1',
      'Sala de formação B': 'P1',
      'Sala polivalente': 'P2',
      'Sala de reuniões': 'P2',
      'Sótão e copa': 'P2',
      Terraço: 'P2',
    });
    expect(floors).not.toHaveProperty('Escritório');
  });

  it('puts the visitor inside the room they pick', () => {
    for (const info of marks('info')) {
      walker.place(world(info));
      for (let i = 0; i < 20; i++) {
        walker.advance(0.05, 0, { forward: 0, right: 0, run: false });
      }
      expect(roomAt(walker.feet)).toBe(info.userData.sala);
    }
  });

  it('has as many seats in each training room as its sign says', () => {
    const seats: Record<string, number> = {};
    root.traverse((o) => {
      if (o.userData.grupo !== 'mobiliario' || !o.name.startsWith('cadeira')) return;
      const room = String(roomAt(world(o)));
      seats[room] = (seats[room] ?? 0) + 1;
    });
    const rooms = { 'formacao-a': 'Sala de formação A', 'formacao-b': 'Sala de formação B' };
    for (const sign of MOCK_TRAINING_ROOM_SIGNS) {
      expect(sign.text).toContain(`${seats[rooms[sign.roomId]]} lugares`);
    }
  });

  it('hangs each door plaque outside its room', () => {
    for (const plaque of marks('plaque')) {
      const { normal, sala } = plaque.userData;
      const reader = world(plaque).addScaledVector(new THREE.Vector3(...normal), 0.8);
      walker.place(reader.setY(reader.y - 1.4));
      expect(roomAt(walker.feet)).not.toBe(sala);
    }
  });
});

describe('walking', () => {
  const walk = (from: [number, number, number], to: [number, number], seconds: number) => {
    walker.place(new THREE.Vector3(...from));
    const yaw = Math.atan2(from[0] - to[0], from[2] - to[1]);
    for (let i = 0; i < seconds * 10; i++) {
      walker.advance(0.1, yaw, { forward: 1, right: 0, run: false });
    }
    return walker.feet;
  };

  it('does not climb the skylights over the terrace railing', () => {
    expect(walk([-3.34, 7.08, 13.88], [-3.6, 11], 4).z).toBeGreaterThan(12.5);
    expect(walk([-3.96, 7.08, 14.46], [-6, 13.9], 4).x).toBeGreaterThan(-5.1);
  });
});

describe('floors', () => {
  it('lets the visitor out of the recording studio (the model has no floor under its doors)', () => {
    const seen = new Set<unknown>();
    for (let turn = 0; turn < 16; turn++) {
      walker.place(world(marks('info').find((o) => o.userData.id === 'estudio-de-gravacao')!));
      const door = new THREE.Vector3(-0.05, 0.98, 27.8);
      for (let i = 0; i < 120; i++) {
        const { feet } = walker;
        const near = Math.hypot(feet.x - door.x, feet.z - door.z) < 0.4;
        const yaw =
          near || i > 60 ? (turn * Math.PI) / 8 : Math.atan2(feet.x - door.x, feet.z - door.z);
        walker.advance(0.1, yaw, { forward: 1, right: 0, run: false });
      }
      seen.add(roomAt(walker.feet));
    }
    expect(seen).toContain('Sala de gaming e criação');
  });

  it('has no hole to fall through beside the stairs to the restaurant', () => {
    walker.place(new THREE.Vector3(-4.12, 0.4, 11.77));
    for (let i = 0; i < 40; i++) {
      walker.advance(0.1, (i * Math.PI) / 7, { forward: 1, right: 0, run: false });
      expect(walker.feet.y).toBeGreaterThan(-0.3);
    }
  });
});

describe('minimap', () => {
  it('reaches the entrance', () => {
    const { x, y } = marks('mapa')[0].userData;
    const p = world(marks('spot').find((o) => o.userData.id === 'entrada')!);
    const [left, top, width, height] = map.viewBox;
    const [px, py] = [p.dot(new THREE.Vector3(...x)), -p.dot(new THREE.Vector3(...y))];
    expect(px > left && px < left + width).toBe(true);
    expect(py > top && py < top + height).toBe(true);
  });

  it('draws the walls around the attic, a metre below the rest of floor 2', () => {
    const { walls } = map.floors.find((f) => f.floor === 'P2')!;
    // the old building is the part of the plan left of 11 m; its outline is about 40 m of wall
    const length = [...walls.matchAll(/M([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)/g)]
      .map((m) => m.slice(1).map(Number))
      .filter(([x]) => x < 11)
      .reduce((sum, [x1, y1, x2, y2]) => sum + Math.hypot(x2 - x1, y2 - y1), 0);
    expect(length).toBeGreaterThan(30);
  });
});
