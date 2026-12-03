/* =========================================================
   COREOGRAFIA — estados da guitarra, aplicados a partir de
   números (0 → 1). A rolagem só move esses números; a
   guitarra é sempre reconstruída a partir deles, então
   ir para frente e para trás dá sempre o mesmo resultado.
   ========================================================= */
import * as THREE from 'three';
import { setFinish } from './model.js';

const clamp01 = v => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp01((v - a) / (b - a));
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const backOut = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

// deslocamento de cada parte na vista explodida (cm, espaço da guitarra)
const EXPLODE = {
  upper: { p: [0, 17, -5], r: [-0.28, 0, 0] },
  lower: { p: [0, -17, -5], r: [0.28, 0, 0] },
  center: { p: [0, 0, -10], r: [0, 0, 0] },
  spine: { p: [3, 0, -10], r: [0, 0, 0] },
  board: { p: [0, 0, 10], r: [0, 0, 0] },
  pickups: { p: [0, 0, 21], r: [0, 0, 0] },
  bridge: { p: [-7, 0, 27], r: [0, 0, -0.2] },
  strings: { p: [0, 0, 35], r: [0, 0, 0] },
  controls: { p: [-4, -9, 17], r: [0, 0, 0.3] },
};
// ordem em que somem ao virar bloco (hardware primeiro, madeira depois)
const GATHER = {
  strings: [0, 0.35], bridge: [0.05, 0.4], pickups: [0.1, 0.45], controls: [0.1, 0.45],
  board: [0.25, 0.65], upper: [0.3, 0.7], lower: [0.3, 0.7], spine: [0.35, 0.75], center: [0.4, 0.8],
};
const GATHER_C = new THREE.Vector3(12, 0, 0); // centro do bloco

export function createChoreo(stage) {
  const { guitar } = stage;
  const P = guitar.parts;
  const nodes = {
    upper: P.body.upper, lower: P.body.lower, center: P.body.center,
    spine: P.spine.group, board: P.board.group, pickups: P.pickups,
    bridge: P.bridge, strings: P.strings, controls: P.controls,
  };
  const tmp = new THREE.Vector3();

  /** explode 0→1 desmonta; gather 0→1 transforma as peças no bloco cru. */
  function applyOpening({ explode = 0, gather = 0, idle = 0 }) {
    const e = easeInOut(clamp01(explode));
    // acabamento: a tinta some enquanto as peças se separam
    setFinish(guitar.materials, 1 - range(explode, 0, 0.45));

    const pieces = explode > 0.012;
    P.body.whole.visible = !pieces;
    for (const k of ['upper', 'lower', 'center']) P.body[k].visible = pieces;

    for (const [k, node] of Object.entries(nodes)) {
      const d = EXPLODE[k];
      tmp.set(d.p[0] * e, d.p[1] * e, d.p[2] * e);
      const [a, b] = GATHER[k];
      const g = easeInOut(range(gather, a, b));
      const s = Math.max(0.001, 1 - g);
      // escala em torno do centro do bloco
      node.position.set(
        GATHER_C.x * (1 - s) + tmp.x * s,
        GATHER_C.y * (1 - s) + tmp.y * s,
        GATHER_C.z * (1 - s) + tmp.z * s,
      );
      node.scale.setScalar(s);
      node.rotation.set(d.r[0] * e + g * 1.2, d.r[1] * e, d.r[2] * e + g * 0.8);
      node.visible = s > 0.002 && (k in P.body ? pieces : true);
    }
    // detalhe da escala: trastes e inlays sobem um pouco mais
    P.board.frets.position.z = 6 * e;
    P.board.inlays.position.z = 3 * e;
    P.pickups.children[0].position.x = 4 * e;
    P.pickups.children[1].position.x = -4 * e;

    // bloco cru aparece no fim
    const bk = range(gather, 0.45, 1);
    P.block.scale.setScalar(Math.max(0.001, backOut(bk)));
    P.block.visible = bk > 0;

    // pose: inclina para mostrar a profundidade, volta a deitar no bloco
    const tilt = e * (1 - easeInOut(range(gather, 0.2, 0.9)));
    guitar.root.rotation.set(-0.75 * tilt, Math.sin(idle) * 0.16 * (1 - e) + 0.35 * tilt, 0);
    stage.invalidate();
  }

  /**
   * Só o bloco cru (a abertura em vídeo termina aqui).
   * k 0→1 faz o bloco surgir com um leve exagero.
   */
  function showBlock(k) {
    setFinish(guitar.materials, 0);
    for (const node of Object.values(nodes)) node.visible = false;
    P.body.whole.visible = false;
    P.block.visible = k > 0;
    P.block.scale.setScalar(Math.max(0.001, backOut(clamp01(k))));
    guitar.root.rotation.set(0, 0, 0);
    stage.invalidate();
  }

  return { applyOpening, showBlock };
}
