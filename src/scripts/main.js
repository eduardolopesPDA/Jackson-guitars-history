/* =========================================================
   ENTRADA — rolagem suave, palco 3D e capítulos.
   O Three.js só é carregado depois do primeiro desenho da
   página (o texto aparece antes da guitarra).
   ========================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export async function boot() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduced) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const { createStage } = await import('./guitar/stage.js');
  const { createChoreo } = await import('./guitar/choreo.js');
  const stage = createStage(document.getElementById('stage'));
  const choreo = stage && createChoreo(stage);

  const state = { explode: 0, gather: 0, idle: 0 };
  const apply = () => choreo && choreo.applyOpening(state);
  apply();

  if (reduced) {
    // movimento reduzido: dois estados fixos, sem animação
    ScrollTrigger.create({
      trigger: '#abertura', start: 'top top', end: 'bottom bottom',
      onUpdate: st => {
        const done = st.progress > 0.6;
        state.explode = state.gather = done ? 1 : 0;
        document.documentElement.style.setProperty('--bg', done ? '#efe6d6' : '#0b0b0c');
        document.documentElement.style.setProperty('--shadow', done ? SHADOW : 'none');
        apply();
      },
    });
  } else {
    openingTimeline(state, apply);
  }
  chapterTitles(reduced);

  gsap.ticker.add((_, dt) => {
    if (!stage) return;
    if (!reduced && state.explode < 0.999) {
      state.idle += dt / 1000 * 0.9;
      apply();
    }
    stage.render();
  });
}

// sombra da guitarra nos capítulos de fundo claro (no escuro ela não aparece)
const SHADOW = 'drop-shadow(0 26px 26px rgba(70, 45, 15, 0.3))';

/** Títulos de fundo de cada capítulo: aparecem enquanto o capítulo está na tela. */
function chapterTitles(reduced) {
  for (const el of document.querySelectorAll('.title[data-ch]')) {
    ScrollTrigger.create({
      trigger: '#' + el.dataset.ch, start: 'top 55%', end: 'bottom 45%',
      onToggle: st => gsap.to(el, { autoAlpha: st.isActive ? 1 : 0, y: reduced || st.isActive ? 0 : 30, duration: reduced ? 0 : 0.5, ease: 'power2.out', overwrite: true }),
    });
  }
}

function openingTimeline(state, apply) {
  gsap.set('[data-beat="2"]', { autoAlpha: 0 });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#abertura', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    onUpdate: apply,
  });
  tl.to('[data-anim="hint"]', { autoAlpha: 0, duration: 0.04 }, 0.02)
    // 0.1 → 0.2: a guitarra pronta se desmonta
    .to('[data-beat="1"]', { autoAlpha: 0, y: -16, duration: 0.06 }, 0.15)
    .to(state, { explode: 1, duration: 0.4 }, 0.16)
    .to('[data-anim="back"]', { yPercent: -45, autoAlpha: 0, duration: 0.24, ease: 'power1.in' }, 0.2)
    .to('[data-anim="front"]', { yPercent: 45, autoAlpha: 0, duration: 0.24, ease: 'power1.in' }, 0.2)
    .fromTo('[data-beat="2"]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.27)
    .to('[data-beat="2"]', { autoAlpha: 0, duration: 0.05 }, 0.6)
    // as peças viram o bloco cru e o fundo vira creme (capítulo 1)
    .to(state, { gather: 1, duration: 0.36 }, 0.58)
    .to(document.documentElement, { '--bg': '#efe6d6', duration: 0.24 }, 0.72)
    .set(document.documentElement, { '--shadow': SHADOW }, 0.8)
    .set({}, {}, 1);
}
