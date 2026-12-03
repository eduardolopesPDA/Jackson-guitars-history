/* =========================================================
   PALCO 3D — um canvas fixo, uma câmera, uma guitarra.
   Renderiza só quando algo mudou (ou durante animação),
   pausa com a aba oculta e limita o DPR.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildGuitar } from './model.js';

export function createStage(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null; // sem WebGL: o site segue só com o texto
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xfff1e0, 1.05);
  key.position.set(-60, 90, 140);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 1.1);
  rim.position.set(120, -60, -40);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 2000);
  const guitar = buildGuitar('rhoads');
  // pose: a guitarra fica de frente para a câmera
  const pose = new THREE.Group();
  pose.add(guitar.root);
  scene.add(pose);

  const view = { portrait: false };
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    view.portrait = w / h < 0.85;
    // enquadra ~120 cm de guitarra: na horizontal pela largura, no celular pela altura
    const span = view.portrait ? 178 : 152;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fitH = (span / 2) / Math.tan(fov / 2);
    const fitW = fitH / camera.aspect;
    camera.position.set(0, 0, view.portrait ? fitH * 0.95 : Math.max(fitW * 1.02, fitH * 0.62));
    camera.updateProjectionMatrix();
    pose.rotation.z = view.portrait ? Math.PI / 2 - 0.22 : 0.22;
    dirty = true;
  }

  let dirty = true, running = true;
  const render = () => {
    if (!running || !dirty) return;
    renderer.render(scene, camera);
    dirty = false;
  };
  document.addEventListener('visibilitychange', () => { running = !document.hidden; dirty = true; });
  window.addEventListener('resize', resize);
  resize();

  return {
    renderer, scene, camera, guitar, pose, view,
    invalidate() { dirty = true; },
    render,
  };
}
