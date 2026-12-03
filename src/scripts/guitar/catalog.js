/* =========================================================
   CATÁLOGO — a transformação entre os formatos.
   O corpo se divide em placas (a mesma grade em todos os
   formatos), que destravam, giram como dobradiças, trocam
   de forma enquanto estão de lado e travam de volta no
   formato novo. Braço e ferragens saem e voltam junto.

   Tudo é função de um único número u (0 → DUR segundos),
   aplicado DEPOIS do mundo (world.apply), como deslocamento.
   ========================================================= */
import * as THREE from 'three';

const DUR = 1.8;
const clamp01 = v => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp01((v - a) / (b - a));
const easeOut = t => 1 - (1 - t) ** 3;
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const backOut = t => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

const CENTER = new THREE.Vector3(-17, 0, 0); // centro aproximado do corpo
const SWAP = 0.85;                           // troca de forma (placas de lado)

export function createCatalog(stage, { onShape } = {}) {
  const G = stage.guitar;
  const C = G.catalog;
  const P = G.parts;
  let cur = 'rhoads', next = null, queue = null, u = 0, busy = false;
  const dir = new THREE.Vector3();

  function setWhole(shape) {
    C.whole.geometry = C.shapes[shape].whole;
    for (const [k, g] of Object.entries(C.controls)) g.visible = k === shape;
  }
  setWhole(cur);

  /** Deslocamentos da transformação (chamar depois de world.apply). */
  function applyOffsets() {
    const anim = busy;
    C.whole.visible = !anim;
    const n = C.plates.length;

    // ferragens saem e voltam
    const out = easeOut(range(u, 0, 0.25)) * 0.15 + easeInOut(range(u, 0.25, 0.6)) * 0.85;
    const back = backOut(range(u, 1.05, 1.5));
    const L = anim ? Math.max(0, out - back) : 0;
    P.strings.group.position.z = 30 * L;
    P.bridge.group.position.z += 22 * L;
    P.pickups.position.z = 16 * L;
    P.board.group.position.z += 10 * L;
    P.spine.group.position.x = 12 * L;
    P.spine.head.rotation.x = anim ? Math.PI * 2 * easeInOut(range(u, 0.3, 1.3)) : 0;
    G.inner.rotation.y = anim ? Math.sin(Math.PI * range(u, 1.45, DUR)) * 0.45 : 0;

    // knobs: os antigos saem no começo, os novos descem no fim
    for (const [k, g] of Object.entries(C.controls)) {
      if (!anim) { g.visible = k === cur; g.position.z = 0; continue; }
      if (k === cur) { g.visible = u < 0.5; g.position.z = 20 * easeInOut(range(u, 0, 0.45)); }
      else if (k === next) { g.visible = u > 1.15; g.position.z = 18 * (1 - backOut(range(u, 1.15, 1.6))); }
      else g.visible = false;
    }

    // placas
    for (let i = 0; i < n; i++) {
      const mesh = C.plates[i];
      if (!anim) { mesh.visible = false; continue; }
      const a = C.shapes[cur].cells[i], b = C.shapes[next].cells[i];
      const after = u >= SWAP;
      const cell = after ? b : a;
      const s = i * 0.025, sr = (n - 1 - i) * 0.025;
      // escala: placa que não existe num dos formatos some ou nasce
      let scale = 1;
      if (!a) scale = range(u, SWAP, SWAP + 0.3);
      if (!b) scale = 1 - range(u, 0.45, SWAP);
      if (!cell || scale <= 0.001) { mesh.visible = false; continue; }
      mesh.visible = true;
      mesh.geometry = cell.geo;
      mesh.material = cell.maple ? G.materials.maple : G.materials.alder;
      // afastamento: tranco curto, abre, e volta com exagero ao travar
      // (pode ficar um pouco negativo no fim: é o "clack" do encaixe)
      const spread = easeOut(range(u, 0, 0.25)) * 0.12 + easeInOut(range(u, 0.25 + s, 0.62 + s)) * 0.88
        - backOut(range(u, 1.0 + sr, 1.42 + sr));
      dir.copy(cell.c).sub(CENTER).setZ(0);
      if (dir.lengthSq() < 1) dir.set(0, i % 2 ? 1 : -1, 0);
      dir.normalize();
      mesh.position.set(
        cell.c.x + dir.x * 16 * spread,
        cell.c.y + dir.y * 16 * spread,
        (i % 2 ? 9 : -6) * spread,
      );
      // dobradiça: gira 90° em eixo reto enquanto está aberta
      const flip = after ? 1 - easeInOut(range(u, 1.0 + sr, 1.38 + sr)) : easeInOut(range(u, 0.3 + s, 0.62 + s));
      const ang = (Math.PI / 2) * flip;
      mesh.rotation.set(i % 2 ? ang : 0, i % 2 ? 0 : ang, 0);
      mesh.scale.setScalar(Math.max(0.001, scale));
    }
    stage.invalidate();
  }

  let tween = null;
  function transformTo(shape, gsap, requestUpdate) {
    if (shape === cur && !busy) return;
    if (busy) { queue = shape; return; }
    next = shape;
    busy = true;
    u = 0;
    const st = { u: 0 };
    let swapped = false;
    tween = gsap.to(st, {
      u: DUR, duration: DUR, ease: 'none',
      onUpdate: () => {
        u = st.u;
        if (!swapped && u >= SWAP) { swapped = true; onShape && onShape(next); }
        requestUpdate();
      },
      onComplete: () => {
        cur = next; next = null; busy = false; u = 0;
        setWhole(cur);
        requestUpdate();
        if (queue && queue !== cur) { const q = queue; queue = null; transformTo(q, gsap, requestUpdate); }
        else queue = null;
      },
    });
  }

  /** Movimento reduzido: troca direta, sem a coreografia. */
  function setShape(shape) {
    cur = shape; next = null; busy = false; u = 0;
    setWhole(cur);
    onShape && onShape(cur);
  }

  return { applyOffsets, transformTo, setShape, get current() { return cur; }, get busy() { return busy; } };
}
