/* =========================================================
   A GUITARRA — modelo 3D em código (Three.js).
   Cada parte é um grupo separado para poder ser montada,
   desmontada e recombinada pela coreografia.
   Medidas em centímetros (escala de 63 cm, 24 trastes).
   ========================================================= */
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OUTLINES, NECK_HALF, sampleOutline, clipHalfPlane } from './shapes.js';
import { woodTexture, WOODS } from './textures.js';

// junta geometrias com e sem índice (RoundedBox não tem índice)
const mergeGeometries = list => mergeRaw(list.map(g => (g.index ? g.toNonIndexed() : g)));

const SCALE = 63;          // escala (pestana → ponte)
const NUT_X = 47;          // posição da pestana
const BRIDGE_X = NUT_X - SCALE;
const BODY_TOP = 2.2;      // tampo do corpo (z)
const BOARD_TOP = 2.8;     // topo da escala
const HEAD_TILT = 0.14;    // inclinação do headstock (rad)

const fretX = n => NUT_X - (SCALE - SCALE / 2 ** (n / 12));
const boardHalf = x => 2.15 + (NUT_X - x) / (NUT_X + 1.2) * 0.68; // 4,3 cm na pestana → ~5,7 no fim

/* ---------- materiais ---------- */
export function createMaterials() {
  const tex = k => {
    const t = woodTexture(WOODS[k]);
    t.repeat.set(1 / 34, 1 / 34);
    return t;
  };
  const finishable = map => new THREE.MeshPhysicalMaterial({
    map, color: 0xffffff, roughness: 0.75, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.14,
  });
  return {
    maple: finishable(tex('maple')),
    alder: finishable(tex('alder')),
    ebony: new THREE.MeshStandardMaterial({ map: tex('ebony'), roughness: 0.5 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.16 }),
    nickel: new THREE.MeshStandardMaterial({ color: 0xc9c9c4, metalness: 1, roughness: 0.28 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.38 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.22, iridescence: 0.7, iridescenceIOR: 1.6 }),
    string: new THREE.MeshStandardMaterial({ color: 0xd2d5da, metalness: 1, roughness: 0.3 }),
  };
}

/** Cor do acabamento (multiplica os veios: vermelho translúcido). */
const PAINT = new THREE.Color('#a10d18');
const NATURAL = new THREE.Color('#ffffff');

/** finish 1 = pintada e envernizada; 0 = madeira crua. */
export function setFinish(m, t) {
  for (const k of ['maple', 'alder', 'block']) {
    if (!m[k]) continue;
    m[k].color.copy(NATURAL).lerp(PAINT, t);
    m[k].roughness = 0.75 - 0.42 * t;
    m[k].clearcoat = t;
  }
}

/* ---------- geometria ---------- */
function extrude(poly, depth, bevel = 0, seg = 1, z0 = 0) {
  const shape = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: seg, curveSegments: 6,
  });
  g.translate(0, 0, z0 + bevel); // a base fica em z0
  g.computeVertexNormals();
  return g;
}

function rod(a, b, r, segs = 6) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, dir.length(), segs, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

/** Converte um ponto do headstock (coordenadas antes da inclinação) para o espaço da guitarra. */
function headToGuitar(x, y, z) {
  const lx = x - NUT_X, lz = z - BODY_TOP;
  const c = Math.cos(HEAD_TILT), s = Math.sin(HEAD_TILT);
  return new THREE.Vector3(NUT_X + lx * c + lz * s, y, BODY_TOP - lx * s + lz * c);
}

/* ---------- partes ---------- */
function buildBody(outline, m) {
  const poly = sampleOutline(outline);
  const T = 4.4, BV = 0.9;
  const z0 = -T / 2;
  const depth = T - 2 * BV;
  const g = new THREE.Group();
  g.name = 'body';

  const whole = new THREE.Mesh(extrude(poly, depth, BV, 1, z0), m.alder);
  whole.name = 'whole';

  const upperPoly = clipHalfPlane(poly, 0, 1, -NECK_HALF);
  const lowerPoly = clipHalfPlane(poly, 0, -1, -NECK_HALF);
  const centerPoly = clipHalfPlane(clipHalfPlane(poly, 0, 1, NECK_HALF), 0, -1, NECK_HALF);
  const upper = new THREE.Mesh(extrude(upperPoly, depth, BV, 1, z0), m.alder);
  const lower = new THREE.Mesh(extrude(lowerPoly, depth, BV, 1, z0), m.alder);
  const center = new THREE.Mesh(extrude(centerPoly, depth, BV, 1, z0), m.maple);
  upper.name = 'upper'; lower.name = 'lower'; center.name = 'center';
  for (const p of [upper, lower, center]) p.visible = false;

  g.add(whole, upper, lower, center);
  return { group: g, whole, upper, lower, center };
}

function buildSpine(m) {
  const g = new THREE.Group();
  g.name = 'spine';
  // braço: trapézio afinando até a pestana, costas arredondadas pelo bisel
  const h0 = 2.5, h1 = 1.85;
  const neckPoly = [[1.2, -h0], [NUT_X + 0.4, -h1], [NUT_X + 0.4, h1], [1.2, h0]];
  const neck = new THREE.Mesh(extrude(neckPoly, 1.4, 0.3, 3, 0.2), m.maple);
  g.add(neck);

  // headstock pontudo (desenho original), inclinado para trás
  const head = new THREE.Group();
  head.position.set(NUT_X, 0, BODY_TOP);
  head.rotation.y = HEAD_TILT;
  const headPoly = [
    [-0.2, 2.15], [3, 3.0], [16, 4.6], [19.5, 3.7], [24.5, -2.6],
    [18, -2.7], [13, -2.2], [7, -2.05], [2.5, -2.25], [-0.2, -2.15],
  ];
  const plate = new THREE.Mesh(extrude(headPoly, 1.1, 0.15, 2, -1.4), m.maple);
  head.add(plate);

  // tarraxas: 6 em linha, na borda dos graves
  const posts = [], keys = [];
  for (let i = 0; i < 6; i++) {
    const x = 3.5 + i * 2.35;
    const edge = 3.0 + (x - 3) * (1.6 / 13);
    const y = edge - 1.0;
    posts.push(new THREE.CylinderGeometry(0.33, 0.38, 1.3, 10).rotateX(Math.PI / 2).translate(x, y, 0.65));
    posts.push(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 12).rotateX(Math.PI / 2).translate(x, y, 0.09));
    keys.push(new RoundedBoxGeometry(1.1, 1.6, 0.35, 2, 0.15).translate(x, edge + 1.25, -0.75));
    keys.push(new THREE.CylinderGeometry(0.18, 0.18, 1.2, 6).translate(x, edge + 0.2, -0.75));
  }
  head.add(new THREE.Mesh(mergeGeometries(posts), m.chrome));
  head.add(new THREE.Mesh(mergeGeometries(keys), m.chrome));
  g.add(head);
  return { group: g, neck, head };
}

function buildBoard(m) {
  const g = new THREE.Group();
  g.name = 'board';
  const x0 = -1.2;
  const poly = [[x0, -boardHalf(x0)], [NUT_X, -boardHalf(NUT_X)], [NUT_X, boardHalf(NUT_X)], [x0, boardHalf(x0)]];
  const board = new THREE.Mesh(extrude(poly, 0.5, 0.05, 1, BODY_TOP), m.ebony);
  g.add(board);

  const frets = [];
  for (let n = 1; n <= 24; n++) {
    const x = fretX(n);
    frets.push(new RoundedBoxGeometry(0.2, boardHalf(x) * 2 - 0.1, 0.24, 1, 0.08).translate(x, 0, BOARD_TOP + 0.04));
  }
  const fretMesh = new THREE.Mesh(mergeGeometries(frets), m.nickel);
  g.add(fretMesh);

  // inlays em barbatana (desenho próprio)
  const fins = [];
  for (const n of [1, 3, 5, 7, 9, 12, 15, 17, 19, 21]) {
    const xa = fretX(n - 1) - 0.45, xb = fretX(n) + 0.45;
    const h = boardHalf(xb) * 2 - 1.1;
    const s = new THREE.Shape([
      new THREE.Vector2(xa, -h / 2), new THREE.Vector2(xb, -h / 2), new THREE.Vector2(xb, h / 2),
    ]);
    fins.push(new THREE.ShapeGeometry(s).translate(0, 0, BOARD_TOP + 0.006));
  }
  const inlays = new THREE.Mesh(mergeGeometries(fins), m.pearl);
  g.add(inlays);

  // trava da pestana (locking nut)
  const nut = new THREE.Mesh(new RoundedBoxGeometry(0.9, 4.6, 0.75, 2, 0.12).translate(NUT_X + 0.1, 0, BOARD_TOP + 0.3), m.chrome);
  g.add(nut);
  return { group: g, board, frets: fretMesh, inlays, nut };
}

function humbucker(m, x) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(3.8, 7.0, 0.95, 3, 0.25).translate(x, 0, BODY_TOP + 0.45), m.black));
  const poles = [];
  for (const dx of [-0.9, 0.9]) for (let i = 0; i < 6; i++) {
    poles.push(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10).rotateX(Math.PI / 2).translate(x + dx, -2.6 + i * 1.04, BODY_TOP + 0.95));
  }
  g.add(new THREE.Mesh(mergeGeometries(poles), m.nickel));
  return g;
}

function buildBridge(m) {
  const g = new THREE.Group();
  g.name = 'bridge';
  const bx = BRIDGE_X;
  const parts = [new RoundedBoxGeometry(5.4, 8.2, 0.4, 2, 0.12).translate(bx - 1.2, 0, BODY_TOP + 0.55)];
  for (let i = 0; i < 6; i++) {
    const y = -2.6 + i * 1.04;
    parts.push(new RoundedBoxGeometry(2.6, 0.95, 0.75, 2, 0.12).translate(bx - 0.6, y, BODY_TOP + 1.1));
    parts.push(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 10).rotateX(Math.PI / 2).translate(bx - 3.3, y, BODY_TOP + 1.2)); // afinadores finos
  }
  const arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(bx - 2.4, -3.9, BODY_TOP + 0.9),
    new THREE.Vector3(bx - 2.4, -4.6, BODY_TOP + 3.0),
    new THREE.Vector3(bx + 1.5, -7.5, BODY_TOP + 4.0),
    new THREE.Vector3(bx + 9, -12.5, BODY_TOP + 4.4),
  ]), 24, 0.22, 6);
  g.add(new THREE.Mesh(mergeGeometries(parts), m.chrome), new THREE.Mesh(arm, m.chrome));
  return g;
}

function buildStrings(m) {
  const g = new THREE.Group();
  g.name = 'strings';
  const geos = [];
  for (let i = 0; i < 6; i++) {
    const r = 0.055 - i * 0.006;
    const yb = 2.6 - i * 1.04;          // na ponte (i = 0 é a mais grave, lado +y)
    const yn = 1.75 - i * 0.7;          // na pestana
    const a = new THREE.Vector3(BRIDGE_X - 0.2, yb, BODY_TOP + 1.5);
    const b = new THREE.Vector3(NUT_X + 0.1, yn, BOARD_TOP + 0.7);
    geos.push(rod(a, b, r));
    // da pestana até a tarraxa correspondente
    const x = 3.5 + i * 2.35;
    const post = headToGuitar(NUT_X + x, 3.0 + (x - 3) * (1.6 / 13) - 1.0, BODY_TOP + 0.9);
    geos.push(rod(b, post, r));
  }
  g.add(new THREE.Mesh(mergeGeometries(geos), m.string));
  return g;
}

function buildControls(m) {
  const g = new THREE.Group();
  g.name = 'controls';
  const knobs = [];
  for (const [x, y] of [[-29, -8], [-25, -10.5], [-33, -11.5]]) {
    knobs.push(new THREE.CylinderGeometry(0.95, 1.05, 1.4, 20).rotateX(Math.PI / 2).translate(x, y, BODY_TOP + 0.7));
  }
  const toggle = [
    new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16).rotateX(Math.PI / 2).translate(-3, 8.5, BODY_TOP + 0.15),
    new THREE.CylinderGeometry(0.12, 0.14, 2.0, 8).rotateX(Math.PI / 2 - 0.3).translate(-3, 8.8, BODY_TOP + 1.1),
  ];
  g.add(new THREE.Mesh(mergeGeometries(knobs), m.black), new THREE.Mesh(mergeGeometries(toggle), m.chrome));
  return g;
}

/* ---------- montagem ---------- */
export function buildGuitar(shape = 'rhoads', materials = createMaterials()) {
  const m = materials;
  const root = new THREE.Group();
  root.name = 'guitar';
  const inner = new THREE.Group(); // centraliza o pivô no meio da guitarra
  inner.position.x = -12;
  root.add(inner);

  const body = buildBody(OUTLINES[shape], m);
  const spine = buildSpine(m);
  const board = buildBoard(m);
  const pickups = new THREE.Group();
  pickups.name = 'pickups';
  pickups.add(humbucker(m, -4.6), humbucker(m, BRIDGE_X + 3.1));
  const bridge = buildBridge(m);
  const strings = buildStrings(m);
  const controls = buildControls(m);

  // bloco cru de bordo: o estado final da abertura e o começo do capítulo 1
  // a caixa tem UV de 0 a 1 por face: textura própria, esticada no comprimento
  const blockMat = m.maple.clone();
  blockMat.map = m.maple.map.clone();
  blockMat.map.repeat.set(2.6, 0.3);
  blockMat.map.needsUpdate = true;
  m.block = blockMat;
  const block = new THREE.Mesh(new RoundedBoxGeometry(100, 7.2, 5, 2, 0.3), blockMat);
  block.position.set(12, 0, 0);
  block.scale.setScalar(0.001);
  block.name = 'block';

  inner.add(body.group, spine.group, board.group, pickups, bridge, strings, controls, block);

  const parts = { body, spine, board, pickups, bridge, strings, controls, block };
  return { root, inner, parts, materials: m };
}
