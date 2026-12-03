/* =========================================================
   TEXTURAS PROCEDURAIS — veios de madeira desenhados em
   canvas. Nenhuma imagem externa.
   ========================================================= */
import * as THREE from 'three';

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/**
 * Veios ao longo do eixo x da textura.
 * base/dark: cores da madeira; lines: quantidade de veios;
 * wave: quanto os veios ondulam.
 */
export function woodTexture({ base = '#e8d4ae', dark = '#b8935d', lines = 70, wave = 6, seed = 7, size = 512 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);

  // veios: curvas finas, densidade e opacidade variadas
  for (let i = 0; i < lines; i++) {
    const y0 = r() * size;
    const amp = wave * (0.4 + r());
    const f1 = (1 + Math.floor(r() * 3)) * Math.PI * 2 / size;
    const f2 = (3 + Math.floor(r() * 4)) * Math.PI * 2 / size;
    const ph = r() * 6.28;
    g.strokeStyle = dark;
    g.globalAlpha = 0.08 + r() * 0.28;
    g.lineWidth = 0.6 + r() * 2.2;
    for (const off of [0, -size, size]) {
      g.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const y = y0 + off + Math.sin(x * f1 + ph) * amp + Math.sin(x * f2 + ph * 2) * amp * 0.3;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
  }
  // poros: riscos curtos
  g.globalAlpha = 0.12;
  g.fillStyle = dark;
  for (let i = 0; i < 900; i++) g.fillRect(r() * size, r() * size, 2 + r() * 7, 0.7);
  g.globalAlpha = 1;

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export const WOODS = {
  maple: { base: '#e2c595', dark: '#a97d45', lines: 64, wave: 5, seed: 11 },
  alder: { base: '#d3a874', dark: '#94622f', lines: 80, wave: 8, seed: 23 },
  ebony: { base: '#1d1714', dark: '#000000', lines: 40, wave: 3, seed: 5 },
};
