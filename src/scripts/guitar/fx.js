/* =========================================================
   PARTÍCULAS — a atmosfera de cada capítulo.
     serragem  (cap. 1–2): cai devagar, balançando
     faíscas   (cap. 2 laser, cap. 4 "acende"): saem de um ponto,
               com gravidade, e apagam rápido
     fumaça    (cap. 5): manchas grandes e lentas
     poeira    (cap. 5): pontinhos de luz subindo nos feixes
   world.js decide QUANTO de cada uma (0→1); aqui só se anima.
   Um único conjunto de buffers por efeito; nada é criado
   durante a animação.
   ========================================================= */
import * as THREE from 'three';

function softDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makePoints(n, { color, size, additive = false, map }) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color, size, map, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.visible = false;
  return { pts, pos, geo, mat, n };
}

export function createFx(stage) {
  const map = softDot();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const group = new THREE.Group();
  stage.scene.add(group);

  /* serragem: chuva lenta em toda a tela */
  const dust = makePoints(260, { color: 0x8a6232, size: 1.7, map });
  const dustV = new Float32Array(dust.n * 2); // velocidade de queda, fase do balanço
  for (let i = 0; i < dust.n; i++) {
    dust.pos.set([rnd(-95, 95), rnd(-70, 70), rnd(-30, 30)], i * 3);
    dustV[i * 2] = rnd(6, 16);
    dustV[i * 2 + 1] = rnd(0, 6.28);
  }

  /* faíscas: partículas com vida curta, emitidas de um ponto */
  const spark = makePoints(220, { color: 0xffa040, size: 1.5, additive: true, map });
  const sparkV = new Float32Array(spark.n * 3);
  const sparkLife = new Float32Array(spark.n);
  let sparkNext = 0, sparkAcc = 0;
  const emitter = new THREE.Vector3();
  let emitSpread = 0; // 0 = de um ponto; >0 = ao longo da guitarra

  /* fumaça: poucas manchas grandes */
  const haze = makePoints(36, { color: 0xffb46a, size: 70, additive: true, map });
  const hazeV = new Float32Array(haze.n);
  for (let i = 0; i < haze.n; i++) {
    haze.pos.set([rnd(-110, 110), rnd(-80, 40), rnd(-80, -20)], i * 3);
    hazeV[i] = rnd(1.5, 4);
  }

  /* poeira de luz: pontinhos subindo */
  const motes = makePoints(200, { color: 0xffd9a0, size: 0.7, additive: true, map });
  for (let i = 0; i < motes.n; i++) motes.pos.set([rnd(-110, 110), rnd(-80, 80), rnd(-60, 20)], i * 3);

  group.add(dust.pts, spark.pts, haze.pts, motes.pts);
  for (let i = 0; i < spark.n; i++) spark.pos[i * 3 + 1] = -9999;

  const levels = { dust: 0, spark: 0, haze: 0, motes: 0 };
  let t = 0;

  /** Quanto de cada efeito (0→1) e de onde saem as faíscas. */
  function set(l) {
    Object.assign(levels, l);
    if (l.sparkFrom) emitter.copy(l.sparkFrom);
    emitSpread = l.sparkSpread || 0;
    if (l.sparkColor) spark.mat.color.set(l.sparkColor);
  }

  /** Avança dt segundos. Devolve true se algo está visível (precisa redesenhar). */
  function update(dt) {
    dt = Math.min(dt, 0.05);
    t += dt;
    let any = false;

    // serragem
    dust.pts.visible = levels.dust > 0.01;
    if (dust.pts.visible) {
      any = true;
      dust.mat.opacity = 0.9 * levels.dust;
      for (let i = 0; i < dust.n; i++) {
        const k = i * 3;
        dust.pos[k + 1] -= dustV[i * 2] * dt;
        dust.pos[k] += Math.sin(t * 1.3 + dustV[i * 2 + 1]) * 3 * dt;
        if (dust.pos[k + 1] < -75) { dust.pos[k + 1] = 75; dust.pos[k] = rnd(-95, 95); }
      }
      dust.geo.attributes.position.needsUpdate = true;
    }

    // faíscas: emite proporcional ao nível, simula as vivas
    sparkAcc += levels.spark * 260 * dt;
    while (sparkAcc >= 1) {
      sparkAcc -= 1;
      const i = sparkNext; sparkNext = (sparkNext + 1) % spark.n;
      const k = i * 3;
      spark.pos[k] = emitter.x + (emitSpread ? rnd(-emitSpread, emitSpread) : 0);
      spark.pos[k + 1] = emitter.y + (emitSpread ? rnd(-emitSpread * 0.25, emitSpread * 0.25) : 0);
      spark.pos[k + 2] = emitter.z + 2;
      sparkV[k] = rnd(-30, 30); sparkV[k + 1] = rnd(5, 45); sparkV[k + 2] = rnd(0, 20);
      sparkLife[i] = rnd(0.35, 0.8);
    }
    let live = false;
    for (let i = 0; i < spark.n; i++) {
      if (sparkLife[i] <= 0) continue;
      live = true;
      const k = i * 3;
      sparkLife[i] -= dt;
      sparkV[k + 1] -= 90 * dt; // gravidade
      spark.pos[k] += sparkV[k] * dt; spark.pos[k + 1] += sparkV[k + 1] * dt; spark.pos[k + 2] += sparkV[k + 2] * dt;
      if (sparkLife[i] <= 0) spark.pos[k + 1] = -9999;
    }
    spark.pts.visible = live;
    if (live) { any = true; spark.mat.opacity = 1; spark.geo.attributes.position.needsUpdate = true; }

    // fumaça
    haze.pts.visible = levels.haze > 0.01;
    if (haze.pts.visible) {
      any = true;
      haze.mat.opacity = 0.07 * levels.haze;
      for (let i = 0; i < haze.n; i++) {
        const k = i * 3;
        haze.pos[k + 1] += hazeV[i] * dt;
        haze.pos[k] += Math.sin(t * 0.2 + i) * 2 * dt;
        if (haze.pos[k + 1] > 70) haze.pos[k + 1] = -90;
      }
      haze.geo.attributes.position.needsUpdate = true;
    }

    // poeira de luz
    motes.pts.visible = levels.motes > 0.01;
    if (motes.pts.visible) {
      any = true;
      motes.mat.opacity = 0.9 * levels.motes;
      for (let i = 0; i < motes.n; i++) {
        const k = i * 3;
        motes.pos[k + 1] += (2 + (i % 5)) * dt;
        motes.pos[k] += Math.sin(t * 0.7 + i) * 1.2 * dt;
        if (motes.pos[k + 1] > 85) motes.pos[k + 1] = -85;
      }
      motes.geo.attributes.position.needsUpdate = true;
    }
    return any;
  }

  return { set, update };
}
