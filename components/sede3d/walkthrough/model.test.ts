import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { compileFunction } from 'node:vm';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import en from '@/i18n/locales/en/sede-walkthrough.json';
import pt from '@/i18n/locales/pt/sede-walkthrough.json';
import { DECODER_PATH, MODEL_URL, ROOMS } from '../data';
import { buildMap, type WalkMap } from './floorPlan';
import { MOCK_TRAINING_ROOM_SIGNS } from './trainingRoomSigns';
import { buildCollision, createWalker, extraOf, type Walker } from './walker';

/** The published model's geometry, extras and material names (no textures: there is no DOM here). */
const loadModel = async () => {
  const decoderFile = (name: string) =>
    readFileSync(path.join(path.resolve('public'), DECODER_PATH, name));
  const wrapper = compileFunction(
    `${decoderFile('draco_wasm_wrapper.js')}; return DracoDecoderModule;`,
    ['require', '__dirname']
  );
  const draco = await wrapper(
    createRequire(import.meta.url),
    ''
  )({ wasmBinary: decoderFile('draco_decoder.wasm') });
  const decoder = new draco.Decoder();

  const file = readFileSync(path.join(path.resolve('public'), MODEL_URL));
  const jsonLength = file.readUInt32LE(12);
  const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
  const bin = file.subarray(28 + jsonLength);

  const decode = ({
    bufferView,
    attributes,
  }: {
    bufferView: number;
    attributes: { POSITION: number };
  }) => {
    const { byteOffset = 0, byteLength } = gltf.bufferViews[bufferView];
    const mesh = new draco.Mesh();
    const data = new Int8Array(bin.subarray(byteOffset, byteOffset + byteLength));
    decoder.DecodeArrayToMesh(data, byteLength, mesh);
    const attribute = decoder.GetAttributeByUniqueId(mesh, attributes.POSITION);
    const values = new draco.DracoFloat32Array();
    decoder.GetAttributeFloatForAllPoints(mesh, attribute, values);
    const position = Float32Array.from({ length: values.size() }, (_, i) => values.GetValue(i));
    const face = new draco.DracoInt32Array();
    const index: number[] = [];
    for (let i = 0; i < mesh.num_faces(); i++) {
      decoder.GetFaceFromMesh(mesh, i, face);
      index.push(face.GetValue(0), face.GetValue(1), face.GetValue(2));
    }
    [face, values, mesh].forEach((o) => draco.destroy(o));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setIndex(index);
    return geometry;
  };

  const model = new THREE.Group();
  for (const node of gltf.nodes) {
    const o = new THREE.Group();
    o.name = node.name;
    Object.assign(o.userData, node.extras);
    if (node.translation) o.position.fromArray(node.translation);
    if (node.rotation) o.quaternion.fromArray(node.rotation);
    if (node.scale) o.scale.fromArray(node.scale);
    // furniture does not stop the walker: its place is enough
    const primitives = o.userData.grupo === 'mobiliario' ? [] : gltf.meshes[node.mesh]?.primitives;
    for (const p of primitives ?? []) {
      const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      material.name = gltf.materials[p.material].name;
      const mesh = new THREE.Mesh(decode(p.extensions.KHR_draco_mesh_compression), material);
      mesh.name = node.name;
      o.add(mesh);
    }
    model.add(o);
  }
  model.updateMatrixWorld(true);
  return model;
};

let root: THREE.Object3D;
let walker: Walker;
let map: WalkMap;
/** A point of the building in the architect's own axes: along it, across it and up, in metres. */
let at: (x: number, y: number, z?: number) => THREE.Vector3;

const marks = (kind: string) => {
  const found: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (o.userData.visita === kind) found.push(o);
  });
  return found;
};
const world = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
const ray = new THREE.Raycaster(undefined, new THREE.Vector3(0, -1, 0), 0, 1);
const floors: THREE.Object3D[] = [];
const roomAt = (p: THREE.Vector3) => {
  ray.ray.origin.copy(p).y += 0.5;
  const hit = ray.intersectObjects(floors, false)[0];
  return hit ? extraOf(hit.object, 'sala') : null;
};

beforeAll(async () => {
  root = await loadModel();
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && extraOf(o, 'sala')) floors.push(o);
  });
  walker = createWalker(buildCollision(root));
  const axes = marks('mapa')[0];
  const x = new THREE.Vector3(...axes.userData.x);
  const y = new THREE.Vector3(...axes.userData.y);
  const origin = world(axes);
  at = (u, v, z = 0) =>
    origin
      .clone()
      .addScaledVector(x, u)
      .addScaledVector(y, v)
      .setY(origin.y + z);
  const entrance = marks('spot').find((o) => o.userData.id === 'entrada')!;
  map = buildMap(root, x, y, (name) => name, [world(entrance)]);
}, 60_000);

/** Walk in straight lines through the given points; returns how far the last one was missed by. */
const walk = (start: THREE.Vector3, ...stops: [number, number][]) => {
  walker.place(start);
  let miss = 0;
  for (const [x, y] of stops) {
    const to = at(x, y);
    const left = () => Math.hypot(to.x - walker.feet.x, to.z - walker.feet.z);
    for (let i = 0; i < 400 && left() > 0.15; i++) {
      const yaw = Math.atan2(walker.feet.x - to.x, walker.feet.z - to.z);
      walker.advance(0.05, yaw, { forward: 1, right: 0, run: false });
    }
    miss = left();
  }
  return miss;
};

describe('rooms of the model', () => {
  it('has every room of /sede-3d, on the same floor and with the same area', () => {
    const inModel = marks('info').map(({ userData: { id, piso, area } }) => ({ id, piso, area }));
    const listed = ROOMS.filter((r) => r.floor !== 'ext').map((r) => ({
      id: r.id,
      piso: `P${r.floor}`,
      area: r.area,
    }));
    const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
    expect(inModel.sort(byId)).toEqual(listed.sort(byId));
    const volumes = ROOMS.filter((r) => r.floor === 'ext').map((r) => r.id);
    expect(marks('volume').map((o) => o.userData.id)).toEqual(expect.arrayContaining(volumes));
  });

  it('has a translated name for every floor', () => {
    const names = [...new Set(floors.map((o) => String(extraOf(o, 'sala'))))].sort();
    expect(Object.keys(pt.rooms).sort()).toEqual(names);
    expect(Object.keys(en.rooms).sort()).toEqual(names);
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
  type Route = [string, [number, number, number], [number, number][], string, number];
  const ROUTES: Route[] = [
    ['from the street into the hall', [-17.5, -4, 2.6], [[-17.5, 0.5]], 'Átrio de entrada', 2.5],
    ['from the square into the restaurant', [-34, 3.1, 0.5], [[-30.5, 3.1]], 'Restaurante', -0.2],
    [
      'into the kitchen',
      [-27, 5, -0.2],
      [
        [-27, 5.1],
        [-25, 5.2],
      ],
      'Cozinha',
      -0.2,
    ],
    [
      'from the restaurant up to the hall',
      [-27, 1.1, -0.2],
      [
        [-22.3, 1.05],
        [-20.8, 1],
        [-20.8, 4.3],
      ],
      'Átrio de entrada',
      2.5,
    ],
    [
      'from the hall down to the restaurant',
      [-20.8, 4.3, 2.5],
      [
        [-20.8, 1],
        [-22.3, 1.05],
        [-27, 1.1],
      ],
      'Restaurante',
      -0.2,
    ],
    [
      'from the gaming corridor up to the hall',
      [-12.4, -0.5, 0.98],
      [[-17, -0.5]],
      'Átrio de entrada',
      2.5,
    ],
    [
      'from the hall down to the gaming room',
      [-17, -0.5, 2.5],
      [
        [-11.95, -0.5],
        [-11.9, 1.5],
      ],
      'Sala de gaming e criação',
      0.98,
    ],
    [
      'from the gaming corridor into the studio',
      [-11.9, -0.4, 0.98],
      [
        [-7.5, 0.4],
        [-5.8, 0.75],
        [-5.5, 2.3],
        [-4.5, 4],
      ],
      'Estúdio de gravação',
      0.98,
    ],
    ['up to the training rooms', [-18.6, 3.95, 2.5], [[-14.6, 3.95]], 'Zona de convívio', 4.03],
    ['into training room A', [-14.2, 3.8, 4.03], [[-10.8, 4]], 'Sala de formação A', 4.03],
    [
      'from training room A into B',
      [-8.2, 5.6, 4.03],
      [
        [-7.2, 6.5],
        [-5, 6.88],
        [-4.2, 5.6],
      ],
      'Sala de formação B',
      4.03,
    ],
    [
      'up to the top floor',
      [-13.6, 6.3, 4.03],
      [
        [-12.4, 6.45],
        [-7.4, 7.1],
      ],
      'Distribuição',
      7.08,
    ],
    [
      'down from the top floor',
      [-7.4, 7.1, 7.08],
      [
        [-12.4, 6.45],
        [-13.8, 6.1],
      ],
      'Zona de convívio',
      4.03,
    ],
    ['into the multipurpose room', [-7.3, 7, 7.08], [[-7.3, 4.8]], 'Sala polivalente', 7.08],
    [
      'through the meeting room to the terrace',
      [-5.6, 7.1, 7.08],
      [
        [-3.2, 7.3],
        [-3, 4],
        [-2.7, 1.8],
      ],
      'Terraço',
      7.08,
    ],
    [
      'from the coworking space to the hall',
      [-24, -0.3, 3.1],
      [[-21, -0.3]],
      'Átrio de entrada',
      2.5,
    ],
    [
      'up to the attic',
      [-26.8, 4.2, 3.1],
      [
        [-26.8, 6.8],
        [-28.8, 7],
      ],
      'Sótão',
      6.1,
    ],
    [
      'down from the attic',
      [-28.8, 6.9, 6.1],
      [
        [-26.8, 7],
        [-26.8, 4.2],
      ],
      'Cowork',
      3.1,
    ],
    ['into the office', [-24.3, 4, 3.1], [[-24.3, 5.8]], 'Gabinete', 3.1],
  ];

  it.each(ROUTES)('goes %s', (_, start, stops, room, level) => {
    const miss = walk(at(...start), ...stops);
    expect({ room: roomAt(walker.feet), miss: miss < 0.3 }).toEqual({ room, miss: true });
    expect(walker.feet.y - at(0, 0).y).toBeCloseTo(level, 1);
  });

  // One test per target: none can be reached, so each walk uses up all its steps, and together
  // they ran into the time limit of a single test on the CI runners.
  it.each([
    [-23, 1],
    [-23, 5.5],
    [-19, -4],
    [-14.7, -4],
    [-6, -4],
    [-17, 9],
  ])('does not climb the skylights or the railing out of the terrace towards %d, %d', (x, y) => {
    walk(at(-14.5, 3, 7.08), [x, y]);
    expect(roomAt(walker.feet)).toBe('Terraço');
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

  it('draws the walls around the rooms of every floor', () => {
    for (const { walls } of map.floors) {
      const length = [...walls.matchAll(/M([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)/g)]
        .map((m) => m.slice(1).map(Number))
        .reduce((sum, [x1, y1, x2, y2]) => sum + Math.hypot(x2 - x1, y2 - y1), 0);
      expect(length).toBeGreaterThan(60);
    }
  });
});
