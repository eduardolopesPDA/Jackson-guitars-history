/* =========================================================
   ENTRADA — liga a rolagem ao site inteiro.
   - prólogo: tipografia, esboço e o nome (DOM/SVG)
   - abertura: vídeo (frames, Dreamina AI) controlado pela rolagem
   - capítulos 1–5: guitarra 3D construída pela rolagem (world.js)
   - catálogo: transformação entre formatos (catalog.js)
   Cada capítulo tem N batidas; a batida ativa é
   floor(progresso × N). O Three.js carrega depois do texto.
   ========================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSequence } from './sequence.js';
import { THEMES, CATALOGO } from '../data/content.js';

gsap.registerPlugin(ScrollTrigger);

const FRAMES = 120;
const frameSrc = i => `/abertura/f_${String(i + 1).padStart(3, '0')}.webp`;
const SHADOW = 'drop-shadow(0 26px 26px rgba(60, 40, 15, 0.28))';
const LIGHT = new Set(['madeira', 'corpo', 'catalogo']);
const BUILD = ['madeira', 'corpo', 'braco', 'eletronica', 'palco'];
const CUT = 0.32; // igual a world.js

const clamp01 = v => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp01((v - a) / (b - a));
const root = document.documentElement;

export async function boot() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduced) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- tema de cada capítulo ---------- */
  let themeNow = null;
  function applyTheme(id, bgOverride) {
    const th = THEMES[id];
    const key = id + (bgOverride || '');
    if (!th || key === themeNow) return;
    themeNow = key;
    gsap.to(root, {
      '--bg': bgOverride || th.bg, '--ink': th.ink, '--muted': th.muted,
      duration: reduced ? 0 : 0.6, ease: 'power2.out', overwrite: 'auto',
    });
    root.style.setProperty('--shadow', LIGHT.has(id) ? SHADOW : 'none');
  }
  applyTheme('prologo');
  for (const sec of document.querySelectorAll('section.chapter')) {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: st => { if (st.isActive) applyTheme(sec.dataset.ch, sec.id === 'catalogo' ? catalogBg() : null); },
    });
  }

  /* ---------- estado do mundo 3D ---------- */
  const W = { block: 0, T: 0, cat: 0 };
  const prog = Object.fromEntries(BUILD.map(k => [k, 0]));
  let world = null, catalog = null;
  const update = () => {
    W.T = BUILD.reduce((s, k) => s + prog[k], 0);
    if (world) world.apply(W);
    if (catalog) catalog.applyOffsets();
  };

  /* ---------- batidas de cada capítulo ---------- */
  const active = {};
  function setBeat(id, idx, p) {
    if (active[id] !== idx) {
      active[id] = idx;
      for (const el of document.querySelectorAll(`[data-ch="${id}"][data-b]`)) {
        el.classList.toggle('is-on', +el.dataset.b === idx);
      }
    }
    extras(id, idx, p);
  }
  function extras(id, idx, p) {
    const n = +document.getElementById(id).dataset.n;
    const local = p * n - idx; // 0→1 dentro da batida
    if (id === 'prologo') {
      document.querySelector('.sketch').style.setProperty('--draw', idx === 2 ? Math.min(1, local * 1.4) : idx > 2 ? 1 : 0);
      const s = document.querySelector('.strike');
      if (s) s.style.setProperty('--strike', idx === 3 ? range(local, 0.1, 0.45) : idx > 3 ? 1 : 0);
      // só enquanto o prólogo está na tela (um salto direto também dispara este update)
      if (idx >= 0 && p > 0 && p < 1) applyTheme('prologo', idx === 4 ? '#000000' : null);
    }
    if (id === 'braco') {
      const c = document.querySelector('.title[data-counter]');
      if (c) c.textContent = String(Math.max(1, Math.round(24 * range(p, 0.42, 0.56))));
    }
    if (id === 'corpo') {
      const t = document.querySelector('.title.split');
      if (t) t.classList.toggle('is-cut', p >= CUT);
    }
  }
  for (const sec of document.querySelectorAll('section[data-n]')) {
    const id = sec.dataset.ch, n = +sec.dataset.n;
    ScrollTrigger.create({
      trigger: sec, start: 'top top', end: 'bottom bottom',
      onUpdate: st => {
        setBeat(id, Math.min(n - 1, Math.floor(st.progress * n)), st.progress);
        if (id in prog) { prog[id] = st.progress; update(); }
      },
      onLeave: () => { setBeat(id, -1, 1); if (id in prog) { prog[id] = 1; update(); } },
      onLeaveBack: () => { setBeat(id, -1, 0); if (id in prog) { prog[id] = 0; update(); } },
    });
  }

  /* ---------- abertura (vídeo) ---------- */
  const seqCanvas = document.getElementById('seq');
  const seq = createSequence(seqCanvas, { count: FRAMES, src: frameSrc });
  seq.draw(0);
  ScrollTrigger.create({
    trigger: '#abertura', start: 'top bottom', end: 'bottom top',
    onToggle: st => { seqCanvas.style.visibility = st.isActive ? 'visible' : 'hidden'; },
  });
  const ab = { frame: 0, block: 0 };
  const applyAbertura = () => { seq.draw(Math.round(ab.frame)); W.block = ab.block; update(); };
  if (reduced) {
    ScrollTrigger.create({
      trigger: '#abertura', start: 'top top', end: 'bottom bottom',
      onUpdate: st => {
        const done = st.progress > 0.85;
        ab.block = done ? 1 : 0;
        seqCanvas.style.opacity = done ? 0 : 1;
        applyAbertura();
      },
    });
  } else {
    gsap.set('[data-beat="2"]', { autoAlpha: 0 });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#abertura', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
      onUpdate: applyAbertura,
    })
      .to(ab, { frame: FRAMES - 1, duration: 0.84 }, 0)
      .to('[data-anim="hint"]', { autoAlpha: 0, duration: 0.04 }, 0.02)
      .to('[data-beat="1"]', { autoAlpha: 0, y: -16, duration: 0.06 }, 0.14)
      .to('[data-anim="back"]', { yPercent: -45, autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 0.16)
      .to('[data-anim="front"]', { yPercent: 45, autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 0.16)
      .fromTo('[data-beat="2"]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.24)
      .to('[data-beat="2"]', { autoAlpha: 0, duration: 0.05 }, 0.7)
      .fromTo(seqCanvas, { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.84)
      .to(ab, { block: 1, duration: 0.12 }, 0.88);
  }

  /* ---------- catálogo ---------- */
  const tabs = [...document.querySelectorAll('.cat-tab')];
  let selected = 'rhoads';
  function catalogBg() { return (CATALOGO.find(s => s.id === selected) || CATALOGO[0]).bg; }
  function select(shape, focus = false) {
    selected = shape;
    for (const t of tabs) {
      const on = t.dataset.shape === shape;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
      document.getElementById(`card-${t.dataset.shape}`).hidden = !on;
    }
    if (!catalog) return;
    if (reduced) catalog.setShape(shape);
    else catalog.transformTo(shape, gsap, update);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.shape));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      select(tabs[(i + d + tabs.length) % tabs.length].dataset.shape, true);
    });
  });
  ScrollTrigger.create({
    trigger: '#catalogo', start: 'top 85%', end: 'top 35%',
    onUpdate: st => { W.cat = st.progress; update(); },
    onLeaveBack: () => { W.cat = 0; update(); },
    onLeave: () => { W.cat = 1; update(); },
  });

  /* ---------- palco 3D (carrega depois do texto) ---------- */
  const { createStage } = await import('./guitar/stage.js');
  const { createWorld } = await import('./guitar/world.js');
  const { createCatalog } = await import('./guitar/catalog.js');
  const stage = createStage(document.getElementById('stage'));
  if (stage) {
    world = createWorld(stage);
    catalog = createCatalog(stage, {
      onShape: shape => {
        if (themeNow && themeNow.startsWith('catalogo')) applyTheme('catalogo', (CATALOGO.find(s => s.id === shape) || {}).bg);
      },
    });
    update();
    gsap.ticker.add(() => stage.render());
  }
  ScrollTrigger.refresh();
}
