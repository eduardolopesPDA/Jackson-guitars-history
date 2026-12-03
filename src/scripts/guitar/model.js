/* =========================================================
   A GUITARRA — modelo 3D em código (Three.js).
   Cada parte é um objeto separado para poder ser montada,
   desmontada e recombinada pela coreografia dos capítulos.
   Medidas em centímetros (escala de 63 cm, 24 trastes).
   ========================================================= */
import * as THREE from 'three';
import { mergeGeometries as mergeRaw } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  OUTLINES, KNOBS, NECK_HALF, SHAPE_ORDER, PLATE_X, PLATE_Y,
  sampleOutline, clipHalfPlane, clipRect, area,
} from './shapes.js';
import { woodTexture, WOODS } from './textures.js';

// junta geometrias com e sem índice (RoundedBox não tem índice)
const mergeGeometries = list => mergeRaw(list.map(g => (g.index ? g.toNonIndexed() : g)));

export const SCALE = 63;          // escala (pestana → ponte)
export const NUT_X = 47;          // posição da pestana
export const BRIDGE_X = NUT_X - SCALE;
const BODY_T = 4.4;               // espessura do corpo
const BODY_TOP = BODY_T / 2;      // tampo do corpo (z)
const BOARD_TOP = BODY_TOP + 0.6; // topo da escala
const HEAD_TILT = 0.14;           // inclinação do headstock (rad)
const HEAD_END = NUT_X + 26;      // fim do bloco de bordo (além do headstock)

export const fretX = n => NUT_X - (SCALE - SCALE / 2 ** (n / 12));
const boardHalf = x => 2.15 + (NUT_X - x) / (NUT_X + 1.2) * 0.68; // 4,3 cm na pestana → ~5,7 no fim

/* ---------- materiais ---------- */
export function createMaterials() {
  const tex = (k, rx = 1 / 34, ry = 1 / 34) => {
    const t = woodTexture(WOODS[k]);
    t.repeat.set(rx, ry);
    return t;
  };
  const wood = map => new THREE.MeshPhysicalMaterial({
    map, color: 0xffffff, roughness: 0.75, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.14,
    emissive: 0x000000,
  });
  return {
    maple: wood(tex('maple')),
    alder: wood(tex('alder')),
    // caixas têm UV de 0 a 1 por face: textura esticada no comprimento
    mapleBox: wood(tex('maple', 2.8, 0.3)),
    alderBox: wood(tex('alder', 1.6, 0.6)),
    ebony: new THREE.MeshStandardMaterial({ map: tex('ebony'), roughness: 0.5 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.16 }),
    nickel: new THREE.MeshStandardMaterial({ color: 0xc9c9c4, metalness: 1, roughness: 0.28 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.38 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.22, iridescence: 0.7, iridescenceIOR: 1.6, transparent: true }),
    string: new THREE.MeshStandardMaterial({ color: 0xd2d5da, metalness: 1, roughness: 0.3 }),
    graphite: new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.6, emissive: 0x2b6cff, emissiveIntensity: 0.35 }),
    laser: new THREE.LineBasicMaterial({ color: 0xff2a2a, transparent: true }),
    laserDot: new THREE.MeshBasicMaterial({ color: 0xff3b3b }),
    scan: new THREE.MeshBasicMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  };
}

const PAINT = new THREE.Color('#7c0812');
const NATURAL = new THREE.Color('#ffffff');
const WOOD_KEYS = ['maple', 'alder', 'mapleBox', 'alderBox'];

/** finish 1 = pintada e envernizada; 0 = madeira crua. rough: 1 = recém-cortada, 0 = lixada. */
export function setFinish(m, t, rough = 0) {
  for (const k of WOOD_KEYS) {
    m[k].color.copy(NATURAL).lerp(PAINT, t);
    m[k].roughness = 0.75 - 0.42 * t + 0.2 * rough * (1 - t);
    m[k].clearcoat = t;
  }
}

/** Opacidade de um material (raio X). Só troca o modo transparente quando precisa. */
export function setOpacity(mat, o) {
  const tr = o < 0.999;
  if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; }
  mat.opacity = o;
  mat.depthWrite = !tr;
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

const BV = 0.9;
const bodyExtrude = poly => extrude(poly, BODY_T - 2 * BV, BV, 1, -BODY_T / 2);

function rod(a, b, r, segs = 6) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, dir.length(), segs, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

function box(x0, x1, y0, y1, z0, z1, mat, r = 0.25) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 2, r), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return m;
}

/** Converte um ponto do headstock (coordenadas antes da inclinação) para o espaço da guitarra. */
function headToGuitar(x, y, z) {
  const lx = x - NUT_X, lz = z - BODY_TOP;
  const c = Math.cos(HEAD_TILT), s = Math.sin(HEAD_TILT);
  return new THREE.Vector3(NUT_X + lx * c + lz * s, y, BODY_TOP - lx * s + lz * c);
}

/* ---------- corpo ---------- */
function buildBody(outline, m) {
  const poly = sampleOutline(outline);
  const g = new THREE.Group();
  g.name = 'body';
  const whole = new THREE.Mesh(bodyExtrude(poly), m.alder);
  const upper = new THREE.Mesh(bodyExtrude(clipHalfPlane(poly, 0, 1, -NECK_HALF)), m.alder);
  const lower = new THREE.Mesh(bodyExtrude(clipHalfPlane(poly, 0, -1, -NECK_HALF)), m.alder);
  const center = new THREE.Mesh(bodyExtrude(clipHalfPlane(clipHalfPlane(poly, 0, 1, NECK_HALF), 0, -1, NECK_HALF)), m.maple);
  g.add(whole, upper, lower, center);
  return { group: g, whole, upper, lower, center, poly };
}

/**
 * Placas da transformação: cada formato cortado pela mesma grade.
 * A placa i de um formato é "irmã" da placa i de todos os outros.
 * Cada geometria fica centrada no próprio centro, para girar no lugar.
 */
function buildPlates() {
  const shapes = {};
  for (const key of SHAPE_ORDER) {
    const poly = sampleOutline(OUTLINES[key]);
    const cells = [];
    for (let xi = 0; xi < PLATE_X.length - 1; xi++) {
      for (const [y0, y1] of PLATE_Y) {
        const p = clipRect(poly, PLATE_X[xi], PLATE_X[xi + 1], y0, y1);
        if (p.length < 3 || Math.abs(area(p)) < 2) { cells.push(null); continue; }
        let cx = 0, cy = 0;
        for (const [x, y] of p) { cx += x; cy += y; }
        cx /= p.length; cy /= p.length;
        const geo = bodyExtrude(p.map(([x, y]) => [x - cx, y - cy]));
        cells.push({ geo, c: new THREE.Vector3(cx, cy, 0), maple: y0 === -NECK_HALF });
      }
    }
    shapes[key] = { cells, whole: bodyExtrude(poly) };
  }
  return shapes;
}

/* ---------- braço ---------- */
function buildSpine(m) {
  const g = new THREE.Group();
  g.name = 'spine';
  // braço: trapézio afinando até a pestana, costas arredondadas pelo bisel
  const h0 = 2.5, h1 = 1.85;
  const neckPoly = [[-6, -h0], [NUT_X + 0.4, -h1], [NUT_X + 0.4, h1], [-6, h0]];
  const neck = new THREE.Mesh(extrude(neckPoly, 1.4, 0.3, 3, 0.2), m.maple);
  g.add(neck);

  // barras de grafite e tensor, dentro do braço (visíveis no raio X)
  const rods = new THREE.Group();
  rods.add(box(-12, 44, 0.75, 1.15, 1.0, 1.5, m.graphite, 0.08), box(-12, 44, -1.15, -0.75, 1.0, 1.5, m.graphite, 0.08));
  rods.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 58, 8).rotateZ(Math.PI / 2).translate(16, 0, 1.25), m.chrome));
  rods.visible = false;
  g.add(rods);

  // headstock pontudo (desenho original), inclinado para trás
  const head = new THREE.Group();
  head.position.set(NUT_X, 0, BODY_TOP);
  head.rotation.y = HEAD_TILT;
  const headPoly = [
    [-0.2, 2.15], [3, 3.0], [16, 4.6], [19.5, 3.7], [24.5, -2.6],
    [18, -2.7], [13, -2.2], [7, -2.05], [2.5, -2.25], [-0.2, -2.15],
  ];
  head.add(new THREE.Mesh(extrude(headPoly, 1.1, 0.15, 2, -1.4), m.maple));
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
  const tuners = new THREE.Group();
  tuners.add(new THREE.Mesh(mergeGeometries(posts), m.chrome), new THREE.Mesh(mergeGeometries(keys), m.chrome));
  head.add(tuners);
  g.add(head);
  return { group: g, neck, head, rods, tuners };
}

/* ---------- escala ---------- */
function buildBoard(m) {
  const g = new THREE.Group();
  g.name = 'board';
  const x0 = -1.2;
  const poly = [[x0, -boardHalf(x0)], [NUT_X, -boardHalf(NUT_X)], [NUT_X, boardHalf(NUT_X)], [x0, boardHalf(x0)]];
  const board = new THREE.Mesh(extrude(poly, 0.5, 0.05, 1, BODY_TOP), m.ebony);
  g.add(board);

  // 24 trastes individuais (instâncias), para entrarem um a um
  const fretGeo = new RoundedBoxGeometry(0.2, 1, 0.24, 1, 0.08);
  const frets = new THREE.InstancedMesh(fretGeo, m.nickel, 24);
  const mat4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const pos = new THREE.Vector3(), scl = new THREE.Vector3();
  /** count: quantos trastes já entraram (fracionário: o último está chegando de cima). */
  frets.setCount = count => {
    for (let n = 1; n <= 24; n++) {
      const k = Math.min(1, Math.max(0, count - (n - 1)));
      pos.set(fretX(n), 0, BOARD_TOP + 0.04 + (1 - k) * 3);
      scl.set(1, (boardHalf(fretX(n)) * 2 - 0.1) * Math.max(0.001, k), Math.max(0.001, k));
      frets.setMatrixAt(n - 1, mat4.compose(pos, q, scl));
    }
    frets.instanceMatrix.needsUpdate = true;
  };
  frets.setCount(24);
  g.add(frets);

  // inlays em barbatana (desenho próprio)
  const fins = [];
  for (const n of [1, 3, 5, 7, 9, 12, 15, 17, 19, 21]) {
    const xa = fretX(n - 1) - 0.45, xb = fretX(n) + 0.45;
    const h = boardHalf(xb) * 2 - 1.1;
    const s = new THREE.Shape([new THREE.Vector2(xa, -h / 2), new THREE.Vector2(xb, -h / 2), new THREE.Vector2(xb, h / 2)]);
    fins.push(new THREE.ShapeGeometry(s).translate(0, 0, BOARD_TOP + 0.006));
  }
  const inlays = new THREE.Mesh(mergeGeometries(fins), m.pearl);
  g.add(inlays);

  const nut = new THREE.Mesh(new RoundedBoxGeometry(0.9, 4.6, 0.75, 2, 0.12).translate(NUT_X + 0.1, 0, BOARD_TOP + 0.3), m.chrome);
  g.add(nut);
  return { group: g, board, frets, inlays, nut };
}

/* ---------- ferragens ---------- */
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
    parts.push(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 10).rotateX(Math.PI / 2).translate(bx - 3.3, y, BODY_TOP + 1.2));
  }
  g.add(new THREE.Mesh(mergeGeometries(parts), m.chrome));
  // alavanca num pivô próprio, para girar ao encaixar
  const arm = new THREE.Group();
  arm.position.set(bx - 2.4, -3.9, BODY_TOP + 0.9);
  arm.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.7, 2.1),
    new THREE.Vector3(3.9, -3.6, 3.1), new THREE.Vector3(11.4, -8.6, 3.5),
  ]), 24, 0.22, 6), m.chrome));
  g.add(arm);
  return { group: g, arm };
}

function buildStrings(m) {
  const g = new THREE.Group();
  g.name = 'strings';
  const list = [];
  for (let i = 0; i < 6; i++) {
    const r = 0.055 - i * 0.006;
    const a = new THREE.Vector3(BRIDGE_X - 0.2, 2.6 - i * 1.04, BODY_TOP + 1.5);
    const b = new THREE.Vector3(NUT_X + 0.1, 1.75 - i * 0.7, BOARD_TOP + 0.7);
    const x = 3.5 + i * 2.35;
    const post = headToGuitar(NUT_X + x, 3.0 + (x - 3) * (1.6 / 13) - 1.0, BODY_TOP + 0.9);
    const s = new THREE.Mesh(mergeGeometries([rod(a, b, r), rod(b, post, r)]), m.string);
    list.push(s);
    g.add(s);
  }
  return { group: g, list };
}

function controlsFor(shape, m) {
  const knobs = (KNOBS[shape] || KNOBS.rhoads).map(([x, y]) =>
    new THREE.CylinderGeometry(0.95, 1.05, 1.4, 20).rotateX(Math.PI / 2).translate(x, y, BODY_TOP + 0.7));
  const toggle = [
    new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16).rotateX(Math.PI / 2).translate(-3, 8.5, BODY_TOP + 0.15),
    new THREE.CylinderGeometry(0.12, 0.14, 2.0, 8).rotateX(Math.PI / 2 - 0.3).translate(-3, 8.8, BODY_TOP + 1.1),
  ];
  const g = new THREE.Group();
  g.name = 'controls';
  g.add(new THREE.Mesh(mergeGeometries(knobs), m.black), new THREE.Mesh(mergeGeometries(toggle), m.chrome));
  return g;
}

/* ---------- madeira em estoque (capítulo 1) e sobras do corte (capítulo 2) ---------- */
function buildStock(m) {
  const g = new THREE.Group();
  g.name = 'stock';
  // a prancha de bordo: do fim do corpo até além do headstock
  const block = box(-48, HEAD_END, -NECK_HALF, NECK_HALF, -BODY_T / 2, BODY_T / 2, m.mapleBox, 0.3);
  // as asas: duas tábuas de amieiro
  const wingU = box(-50, 16, NECK_HALF, 25, -BODY_T / 2, BODY_T / 2, m.alderBox, 0.3);
  const wingL = box(-50, 16, -25, -NECK_HALF, -BODY_T / 2, BODY_T / 2, m.alderBox, 0.3);
  // o braço ainda em barra (do corpo até o fim da prancha)
  const neckBar = box(1.4, HEAD_END, -NECK_HALF, NECK_HALF, -BODY_T / 2, BODY_T / 2, m.mapleBox, 0.3);
  for (const b of [block, wingU, wingL, neckBar]) b.userData.home = b.position.clone();
  g.add(block, wingU, wingL, neckBar);
  return { group: g, block, wingU, wingL, neckBar };
}

function buildOffcuts(m) {
  // pedaços aproximados do que sobra em volta do contorno
  const spec = [
    [-50, -30, 20, 25], [-22, 2, 17, 25], [4, 16, 11, 25],
    [-50, -44, -25, 18], [-50, -42, -25, -16], [-24, 0, -25, -15], [5, 16, -25, -9],
  ];
  const g = new THREE.Group();
  g.name = 'offcuts';
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const list = spec.map(([x0, x1, y0, y1]) => {
    const b = box(x0, x1, y0, y1, -BODY_T / 2, BODY_T / 2, m.alderBox, 0.2);
    b.userData.home = b.position.clone();
    b.userData.spin = new THREE.Vector3(rnd(), rnd(), rnd()).multiplyScalar(3);
    b.userData.drift = new THREE.Vector3(Math.sign(b.position.x - 0) * 6 + rnd() * 6, Math.sign(b.position.y) * 10, rnd() * 10);
    g.add(b);
    return b;
  });
  return { group: g, list };
}

/** Linha do laser sobre o contorno (desenhada aos poucos). */
function buildLaser(poly, m) {
  const pts = poly.map(([x, y]) => new THREE.Vector3(x, y, BODY_TOP + 0.35));
  pts.push(pts[0].clone());
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, m.laser);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), m.laserDot);
  const g = new THREE.Group();
  g.name = 'laser';
  g.add(line, dot);
  /** t 0→1: quanto do contorno já foi traçado. */
  g.setProgress = t => {
    const n = Math.max(0, Math.min(pts.length, Math.round(t * (pts.length - 1)) + 1));
    geo.setDrawRange(0, n);
    dot.position.copy(pts[Math.max(0, n - 1)]);
    dot.visible = t > 0 && t < 1;
  };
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
  const controls = controlsFor(shape, m);
  const stock = buildStock(m);
  const offcuts = buildOffcuts(m);
  const laser = buildLaser(body.poly, m);

  // linha de varredura do raio X
  const scan = new THREE.Mesh(new THREE.BoxGeometry(0.6, 60, 14), m.scan);
  scan.visible = false;

  // corpo do catálogo: placas de todos os formatos + o corpo inteiro do formato atual
  const plates = buildPlates();
  const catalog = new THREE.Group();
  catalog.name = 'catalog';
  const catWhole = new THREE.Mesh(plates.rhoads.whole, m.alder);
  catalog.add(catWhole);
  const plateMeshes = plates.rhoads.cells.map((_, i) => {
    const mesh = new THREE.Mesh(undefined, m.alder);
    mesh.visible = false;
    catalog.add(mesh);
    return mesh;
  });
  const catControls = {};
  for (const s of SHAPE_ORDER) { catControls[s] = controlsFor(s, m); catControls[s].visible = false; catalog.add(catControls[s]); }
  catalog.visible = false;

  inner.add(body.group, spine.group, board.group, pickups, bridge.group, strings.group, controls,
    stock.group, offcuts.group, laser, scan, catalog);

  const parts = { body, spine, board, pickups, bridge, strings, controls, stock, offcuts, laser, scan };
  return {
    root, inner, parts, materials: m,
    catalog: { group: catalog, whole: catWhole, plates: plateMeshes, controls: catControls, shapes: plates },
  };
}
