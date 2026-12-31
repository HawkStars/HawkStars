import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';

/**
 * What the two 3D pages (/sede-3d and /sede-walkthrough) share: the renderer, the soft
 * environment light, ambient occlusion (the contact shading in corners and under furniture)
 * and a quality level that drops by itself on slow devices.
 *
 * Both scenes are static, so nothing is drawn unless something changed: call `invalidate()`
 * after a change, `invalidate(true)` when it also moves shadows, and `draw()` on every
 * animation frame. The shadow map is only redrawn on `invalidate(true)`.
 *
 * Import dynamically: three.js must never run on the server.
 */

/**
 * Layer for see-through meshes (glass, decals). They are left out of the ambient occlusion,
 * which would otherwise shade the window panes instead of what is behind them.
 */
const SEE_THROUGH = 1;
export const markSeeThrough = (o: THREE.Object3D) => o.layers.set(SEE_THROUGH);

/** Frames slower than this on average (under 25 fps) lower the quality. */
const SLOW_FRAME_MS = 40;
const SAMPLE_FRAMES = 30;
/** Longer gaps are a pause (hidden tab, idle scene), not a slow frame. */
const PAUSE_MS = 250;

type StageOptions = {
  container: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  environmentIntensity: number;
  /** Reach of the ambient occlusion, in metres. */
  aoRadius: number;
};

export type Stage = ReturnType<typeof createStage>;

export const createStage = ({
  container,
  scene,
  camera,
  environmentIntensity,
  aoRadius,
}: StageOptions) => {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  // the composer has its own antialiased buffers, but the lower levels draw straight to the canvas
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  // Neutral keeps colours as they were chosen (logos, signs, brand green); ACES greys them.
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  container.appendChild(canvas);
  camera.layers.enable(SEE_THROUGH);

  // ---------- environment light ----------
  let envTarget: THREE.WebGLRenderTarget | null = null;
  const lightEnvironment = () => {
    envTarget?.dispose();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envTarget = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    scene.environment = envTarget.texture;
  };
  lightEnvironment();
  scene.environmentIntensity = environmentIntensity;

  // ---------- quality ----------
  const device = window.devicePixelRatio;
  // phones have 3× screens and weak GPUs: 1.5 is sharp enough and far cheaper
  const levels = [
    { ao: true, ratio: Math.min(device, 2) },
    { ao: false, ratio: Math.min(device, coarse ? 1.5 : 2) },
    { ao: false, ratio: Math.min(device, 1.25) },
    { ao: false, ratio: Math.min(device, 1) },
  ];
  let level = coarse ? 1 : 0;
  let composer: EffectComposer | null = null;
  let passes: { dispose: () => void }[] = [];
  let size = { w: 1, h: 1 };

  const disposeComposer = () => {
    passes.forEach((p) => p.dispose());
    passes = [];
    composer?.dispose();
    composer = null;
  };

  const buildComposer = () => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    const ao = new GTAOPass(scene, camera);
    ao.updateGtaoMaterial({ radius: aoRadius, distanceExponent: 1.5, thickness: 1, scale: 1 });
    ao.updatePdMaterial({ radius: 6, samples: 12 });
    const render = ao.render.bind(ao);
    ao.render = (...args) => {
      camera.layers.disable(SEE_THROUGH);
      render(...args);
      camera.layers.enable(SEE_THROUGH);
    };
    const output = new OutputPass();
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(ao);
    composer.addPass(output);
    passes = [ao, output];
  };

  // ---------- drawing on demand ----------
  let dirty = true;
  const invalidate = (shadows = false) => {
    dirty = true;
    if (shadows) renderer.shadowMap.needsUpdate = true;
  };

  const applyLevel = () => {
    const { ao, ratio } = levels[level];
    renderer.setPixelRatio(ratio);
    renderer.setSize(size.w, size.h);
    if (ao && !composer) buildComposer();
    if (!ao) disposeComposer();
    composer?.setPixelRatio(ratio);
    composer?.setSize(size.w, size.h);
    invalidate();
  };
  applyLevel();

  let lastDraw = 0;
  let sampled = 0;
  let sampledMs = 0;
  /** Lower the quality when continuous movement is slow. It never goes back up, so it settles. */
  const watchSpeed = (now: number) => {
    const gap = now - lastDraw;
    lastDraw = now;
    if (gap > PAUSE_MS || level === levels.length - 1) {
      sampled = sampledMs = 0;
      return;
    }
    sampledMs += gap;
    if (++sampled < SAMPLE_FRAMES) return;
    const slow = sampledMs / sampled > SLOW_FRAME_MS;
    sampled = sampledMs = 0;
    if (!slow) return;
    level += 1;
    applyLevel();
  };

  /** Draw the scene if something changed. Returns whether it did. */
  const draw = (now: number) => {
    if (!dirty) return false;
    watchSpeed(now);
    dirty = false;
    if (composer) composer.render();
    else renderer.render(scene, camera);
    return true;
  };

  // a lost context (phone in the background, GPU reset) comes back with empty render targets
  const onRestored = () => {
    lightEnvironment();
    invalidate(true);
  };
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    renderer,
    canvas,
    maxAnisotropy: Math.min(coarse ? 4 : 8, renderer.capabilities.getMaxAnisotropy()),
    invalidate,
    draw,
    setSize: (w: number, h: number) => {
      size = { w, h };
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      invalidate();
    },
    /** Free the scene's GPU memory (geometry, materials, textures, shadow maps) and the canvas. */
    dispose: () => {
      canvas.removeEventListener('webglcontextrestored', onRestored);
      renderer.setAnimationLoop(null);
      scene.traverse((o) => {
        if (o instanceof THREE.DirectionalLight) o.dispose();
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        ([] as THREE.Material[]).concat(mesh.material).forEach((m) => {
          texturesOf(m).forEach((t) => t.dispose());
          m.dispose();
        });
      });
      disposeComposer();
      envTarget?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
};

/** Every texture a material uses (colour, normal, roughness…). */
export const texturesOf = (m: THREE.Material) =>
  Object.values(m).filter(
    (v): v is THREE.Texture => (v as THREE.Texture | null)?.isTexture === true
  );
