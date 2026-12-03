/* =========================================================
   ENTRADA — rolagem suave, abertura em vídeo e palco 3D.
   A abertura é uma sequência de frames (vídeo gerado com
   Dreamina AI) controlada pela rolagem; no fim, o vídeo sai
   e o bloco cru de bordo em 3D começa o capítulo 1.
   O Three.js só é carregado depois do primeiro desenho.
   ========================================================= */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSequence } from './sequence.js';

gsap.registerPlugin(ScrollTrigger);

const FRAMES = 120;
const frameSrc = i => `/abertura/f_${String(i + 1).padStart(3, '0')}.webp`;
// sombra da guitarra nos capítulos de fundo claro (no escuro ela não aparece)
const SHADOW = 'drop-shadow(0 26px 26px rgba(70, 45, 15, 0.3))';
const CREAM = '#efe6d6';

export async function boot() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduced) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const seq = createSequence(document.getElementById('seq'), { count: FRAMES, src: frameSrc });
  seq.draw(0);

  const { createStage } = await import('./guitar/stage.js');
  const { createChoreo } = await import('./guitar/choreo.js');
  const stage = createStage(document.getElementById('stage'));
  const choreo = stage && createChoreo(stage);

  const state = { frame: 0, block: 0 };
  const apply = () => {
    seq.draw(Math.round(state.frame));
    choreo && choreo.showBlock(state.block);
  };
  apply();

  if (reduced) {
    // movimento reduzido: o primeiro frame parado e, depois, o bloco
    ScrollTrigger.create({
      trigger: '#abertura', start: 'top top', end: 'bottom bottom',
      onUpdate: st => {
        const done = st.progress > 0.85;
        state.block = done ? 1 : 0;
        gsap.set('#seq', { autoAlpha: done ? 0 : 1 });
        document.documentElement.style.setProperty('--bg', done ? CREAM : '#0b0b0c');
        document.documentElement.style.setProperty('--shadow', done ? SHADOW : 'none');
        apply();
      },
    });
  } else {
    openingTimeline(state, apply);
  }
  chapterTitles(reduced);

  gsap.ticker.add(() => stage && stage.render());
}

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
    scrollTrigger: { trigger: '#abertura', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
    onUpdate: apply,
  });
  // o vídeo: pronta (0–1,2 s) → desmonta e a tinta some → remonta crua (até 5 s)
  tl.to(state, { frame: FRAMES - 1, duration: 0.84 }, 0)
    .to('[data-anim="hint"]', { autoAlpha: 0, duration: 0.04 }, 0.02)
    .to('[data-beat="1"]', { autoAlpha: 0, y: -16, duration: 0.06 }, 0.14)
    .to('[data-anim="back"]', { yPercent: -45, autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 0.16)
    .to('[data-anim="front"]', { yPercent: 45, autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 0.16)
    .fromTo('[data-beat="2"]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.24)
    .to('[data-beat="2"]', { autoAlpha: 0, duration: 0.05 }, 0.7)
    // o vídeo sai, o fundo vira creme e o bloco cru de bordo surge (capítulo 1)
    .to('#seq', { autoAlpha: 0, duration: 0.08 }, 0.84)
    .to(document.documentElement, { '--bg': CREAM, duration: 0.08 }, 0.84)
    .set(document.documentElement, { '--shadow': SHADOW }, 0.9)
    .to(state, { block: 1, duration: 0.12 }, 0.88)
    .set({}, {}, 1);
}
