/* =========================================================
   O MUNDO — o estado da guitarra calculado a partir da
   rolagem. Entram números (progresso de cada capítulo) e
   sai a cena inteira. Não guarda nada entre chamadas:
   ir para frente e para trás dá sempre o mesmo resultado.

   W = {
     block: 0→1  o bloco cru surgindo no fim da abertura
     T:     0→5  capítulos de construção (1 Madeira … 5 Palco)
     cat:   0→1  entrada no catálogo
   }
   ========================================================= */
import * as THREE from 'three';
import { setFinish, setOpacity } from './model.js';

const clamp01 = v => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp01((v - a) / (b - a));
/** sobe entre a→b, fica em 1, desce entre c→d */
const bump = (v, a, b, c, d) => range(v, a, b) * (1 - range(v, c, d));
const easeOut = t => 1 - (1 - t) ** 3;
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const backOut = t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

// momentos-chave (progresso dentro do capítulo)
const CUT = 0.32;       // cap. 2: o laser fecha e o excesso cai
const HEAD_CUT = 0.3;   // cap. 3: a barra vira braço com headstock

const BLUE = new THREE.Color(0x3d7bff);
const CYAN = new THREE.Color(0x6fd0ff);
const WHITE = new THREE.Color(0xffffff);

const SPARK_FROM = new THREE.Vector3();

export function createWorld(stage, fx = null, { reduced = false } = {}) {
  const { guitar, lights } = stage;
  const P = guitar.parts;
  const M = guitar.materials;

  function apply(W) {
    const T = W.T || 0;
    const p1 = range(T, 0, 1), p2 = range(T, 1, 2), p3 = range(T, 2, 3), p4 = range(T, 3, 4), p5 = range(T, 4, 5);
    const cat = W.cat || 0;
    const cut = p2 >= CUT;
    const headCut = p3 >= HEAD_CUT;

    /* ---- cap. 1: madeira em estoque ---- */
    const S = P.stock;
    S.block.visible = W.block > 0 && !cut;
    S.block.scale.setScalar(Math.max(0.001, backOut(clamp01(W.block))));
    const wk = easeOut(range(p1, 0.27, 0.45));
    for (const [w, sign] of [[S.wingU, 1], [S.wingL, -1]]) {
      w.visible = wk > 0 && !cut;
      w.position.set(w.userData.home.x, w.userData.home.y + sign * (1 - wk) * 48, w.userData.home.z + (1 - wk) * 8);
      w.rotation.x = sign * (1 - wk) * 0.5;
    }
    const bk = easeOut(range(p1, 0.52, 0.7));
    P.board.group.visible = bk > 0;
    P.board.group.position.z = (1 - bk) * 26;

    /* ---- cap. 2: o corte ---- */
    P.laser.visible = p2 > 0.02 && !cut;
    P.laser.setProgress(range(p2, 0.03, 0.24));
    const body = P.body;
    const painted = range(p4, 0.02, 0.1);
    const showPieces = cut && painted < 0.5;
    body.upper.visible = body.lower.visible = body.center.visible = showPieces;
    body.whole.visible = cut && painted >= 0.5 && cat < 0.02;
    S.neckBar.visible = cut && !headCut;
    // as sobras caem e somem
    const fall = range(p2, CUT, 0.55);
    for (const o of P.offcuts.list) {
      o.visible = cut && fall < 1;
      const h = o.userData.home, d = o.userData.drift;
      o.position.set(h.x + d.x * fall, h.y + d.y * fall - 90 * fall * fall, h.z + d.z * fall);
      o.rotation.set(o.userData.spin.x * fall, o.userData.spin.y * fall, o.userData.spin.z * fall);
    }
    // lixa: a superfície passa de áspera a lisa
    const rough = 1 - range(p2, 0.52, 0.72);

    /* ---- cap. 3: o braço ---- */
    P.spine.group.visible = headCut;
    const xr1 = bump(p3, 0.02, 0.06, 0.14, 0.18);   // raio X: o bloco central atravessa o corpo
    const xr2 = bump(p3, 0.62, 0.66, 0.74, 0.78);   // raio X: grafite e tensor
    const scanT = xr1 > 0 ? range(p3, 0.02, 0.18) : range(p3, 0.62, 0.78);
    P.scan.visible = xr1 > 0.01 || xr2 > 0.01;
    P.scan.position.set(-55 + 130 * scanT, 0, 0);
    setOpacity(M.alder, 1 - 0.78 * Math.max(xr1, xr2));
    setOpacity(M.alderBox, 1 - 0.78 * xr1);
    setOpacity(M.maple, 1 - 0.7 * xr2);
    setOpacity(M.mapleBox, 1 - 0.7 * xr2);
    setOpacity(M.ebony, 1 - 0.75 * xr2);
    P.spine.rods.visible = xr2 > 0.01;
    const flash = bump(p3, HEAD_CUT - 0.03, HEAD_CUT, HEAD_CUT, HEAD_CUT + 0.06);
    const frets = 24 * range(p3, 0.42, 0.56);
    P.board.frets.visible = frets > 0;
    P.board.frets.setCount(frets);
    const inl = range(p3, 0.56, 0.6);
    P.board.inlays.visible = inl > 0;
    M.pearl.opacity = inl;
    P.board.nut.visible = p3 >= 0.58;

    /* ---- cap. 4: eletrônica ---- */
    setFinish(M, painted, rough);
    P.pickups.children.forEach((pu, i) => {
      const k = range(p4, 0.1 + i * 0.05, 0.18 + i * 0.05);
      pu.visible = k > 0;
      pu.position.z = (1 - backOut(k)) * 22;
    });
    const brk = range(p4, 0.27, 0.36);
    P.bridge.group.visible = brk > 0;
    P.bridge.group.position.z = (1 - backOut(brk)) * 22;
    P.bridge.arm.rotation.z = (1 - easeOut(range(p4, 0.34, 0.42))) * 1.4;
    const ck = range(p4, 0.32, 0.42);
    P.controls.visible = ck > 0 && cat < 0.02;
    P.controls.position.z = (1 - backOut(ck)) * 18;
    P.strings.list.forEach((s, i) => {
      const k = range(p4, 0.5 + i * 0.03, 0.53 + i * 0.03);
      s.visible = k > 0;
      s.position.z = (1 - easeOut(k)) * 5;
    });
    // "acende": um brilho azul percorre a madeira quando a última corda estica
    const glow = bump(p4, 0.66, 0.68, 0.7, 0.76);
    for (const k of ['maple', 'alder', 'mapleBox', 'alderBox']) {
      M[k].emissive.copy(BLUE).multiplyScalar(glow * 0.07)
        .add(CYAN.clone().multiplyScalar(xr1 * 0.18))
        .add(WHITE.clone().multiplyScalar(flash * 0.5));
    }

    /* ---- cap. 5: palco ---- */
    const dark = range(p5, 0, 0.08) * (1 - cat);
    const spot = range(p5, 0.03, 0.18) * (1 - cat);
    const beam = range(p5, 0.27, 0.4) * (1 - cat);
    stage.scene.environmentIntensity = 0.6 * (1 - 0.75 * dark) + 0.25 * beam;
    lights.key.intensity = 1.05 * (1 - 0.85 * dark) + 0.3 * beam;
    lights.rim.intensity = 1.1 * (1 - 0.6 * dark) + 1.4 * beam;
    lights.rim.color.set(beam > 0 ? 0xffb25a : 0xbfd4ff);
    lights.spot.intensity = (stage.view.portrait ? 2.2 : 3.2) * spot;
    lights.beams.visible = beam > 0.01;
    lights.beamMat.opacity = 0.14 * beam;
    lights.beams.children.forEach((c, i) => { c.rotation.z = c.userData.base + Math.sin(p5 * 6 + i) * 0.18; });
    const hero = easeInOut(range(p5, 0.27, 0.5)) * (1 - cat);

    /* ---- pose ---- */
    // inclina para mostrar a espessura na construção; endireita no palco
    // (endireita antes da pintura: inclinada, o verniz reflete a luz de cima e fica rosado)
    const tilt = range(T, 0.05, 0.4) * (1 - range(T, 2.85, 3.08));
    guitar.root.rotation.set(-0.32 * tilt - 0.16 * hero, 0.12 * tilt + 0.5 * hero, 0);
    // na construção, a guitarra abre espaço para a narração (embaixo, à esquerda)
    const room = range(T, 0, 0.25) * (1 - cat);
    // no catálogo em pé (celular/tablet), a guitarra sobe e diminui para os botões caberem embaixo
    const catLift = stage.view.portrait ? cat : 0;
    guitar.root.position.set(9 * room + 16 * catLift, 5 * room, 0);
    guitar.root.scale.setScalar((1 - 0.08 * room) * (1 - 0.22 * catLift));

    // catálogo: o corpo da construção sai, o do catálogo entra
    guitar.catalog.group.visible = cat >= 0.02;

    /* ---- partículas (nenhuma com movimento reduzido) ---- */
    if (fx) {
      const inBuild = T > 0 && cat < 0.5 && !reduced;
      const laserOn = P.laser.visible && range(p2, 0.03, 0.24) < 1 && p2 > 0.03;
      if (laserOn) P.laser.children[1].getWorldPosition(SPARK_FROM);
      else guitar.root.getWorldPosition(SPARK_FROM);
      fx.set(inBuild ? {
        // serragem: chuva fina na madeira; mais forte quando o excesso cai e na lixa
        dust: T < 1.02 ? 0.55 * range(p1, 0, 0.08) : bump(p2, CUT - 0.02, CUT + 0.03, 0.74, 0.82),
        // faíscas: na ponta do laser (cap. 2) e ao longo da guitarra quando ela "acende" (cap. 4)
        spark: laserOn ? 0.55 : glow,
        sparkFrom: SPARK_FROM,
        sparkSpread: laserOn ? 0 : 48,
        sparkColor: laserOn ? 0xff7a2a : 0x9fd0ff,
        haze: range(p5, 0, 0.2),
        motes: range(p5, 0.27, 0.4),
      } : { dust: 0, spark: 0, haze: 0, motes: 0 });
    }
    stage.invalidate();
  }

  return { apply };
}
