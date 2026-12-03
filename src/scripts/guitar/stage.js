/* =========================================================
   PALCO 3D — um canvas fixo, uma câmera, uma guitarra.
   Renderiza só quando algo mudou, pausa com a aba oculta
   e limita o DPR. Também guarda as luzes do palco
   (foco e feixes do capítulo 5).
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
  // foco de palco (capítulo 5), apagado no resto do site
  const spot = new THREE.SpotLight(0xffffff, 0, 420, 0.32, 0.6, 0);
  spot.position.set(0, 160, 120);
  spot.target.position.set(0, 0, 0);
  scene.add(key, rim, spot, spot.target);

  // feixes de luz: cones abertos, aditivos, atrás da guitarra
  const beams = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffa340, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide,
  });
  for (let i = 0; i < 5; i++) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 11, 260, 24, 1, true).translate(0, -130, 0), beamMat);
    cone.position.set(-120 + i * 60, 150, -90);
    cone.userData.base = (i - 2) * 0.22;
    beams.add(cone);
  }
  beams.visible = false;
  scene.add(beams);

  const camera = new THREE.PerspectiveCamera(28, 1, 1, 2000);
  const guitar = buildGuitar('rhoads');
  const pose = new THREE.Group();
  pose.add(guitar.root);
  scene.add(pose);

  let dirty = true, running = true;
  const view = { portrait: false };
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    view.portrait = w / h < 0.85;
    // enquadra a guitarra: na horizontal pela largura, no celular pela altura
    const span = view.portrait ? 178 : 152;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fitH = (span / 2) / Math.tan(fov / 2);
    const fitW = fitH / camera.aspect;
    camera.position.set(0, 0, view.portrait ? fitH * 0.95 : Math.max(fitW * 1.02, fitH * 0.62));
    camera.updateProjectionMatrix();
    pose.rotation.z = view.portrait ? Math.PI / 2 - 0.22 : 0.22;
    dirty = true;
  }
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
    lights: { key, rim, spot, beams, beamMat },
    invalidate() { dirty = true; },
    render,
  };
}
