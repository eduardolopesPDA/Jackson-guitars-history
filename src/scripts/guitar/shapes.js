/* =========================================================
   CONTORNOS — desenhados à mão, aproximados, originais.
   Unidade: centímetros. Eixo x = direção do braço (positivo
   para o headstock), eixo y = lateral (positivo = lado dos
   graves). O braço sai do corpo em x ≈ 1,5.

   Cada contorno é uma lista de passos:
     [x, y]              linha reta até o ponto
     [x, y, cx, cy]      curva quadrática com controle (cx, cy)
   ========================================================= */

export const NECK_HALF = 2.9; // meia largura do bloco central (neck-through)

export const OUTLINES = {
  rhoads: [
    [1.5, NECK_HALF],
    [9, 4.4, 5, 3.3],        // borda interna do chifre superior
    [12.5, 6.4],             // ponta do chifre superior
    [4, 10.6, 9, 9.4],
    [-12, 15.4, -3, 12.2],
    [-30, 19.6],
    [-47, 22.6],             // ponta da asa de cima (mais longa)
    [-38, 10.5],
    [-30, -1],               // vértice do V
    [-41, -15.6],            // ponta da asa de baixo (mais curta)
    [-25, -15.4],
    [-9, -13.2, -16, -15],
    [2.8, -8.6, -2, -10.6],  // chifre inferior
    [1.5, -NECK_HALF, 2.4, -5],
  ],
};

/** Converte os passos em um polígono (lista de [x, y]). */
export function sampleOutline(steps, perCurve = 10) {
  const pts = [];
  let prev = steps[steps.length - 1];
  for (const s of steps) {
    if (s.length === 4) {
      const [x0, y0] = prev, [x, y, cx, cy] = s;
      for (let i = 1; i <= perCurve; i++) {
        const t = i / perCurve, u = 1 - t;
        pts.push([u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y]);
      }
    } else pts.push([s[0], s[1]]);
    prev = s;
  }
  return pts;
}

/**
 * Recorta um polígono por um semiplano a·x + b·y + c >= 0
 * (Sutherland–Hodgman). Aplicado várias vezes, recorta por
 * qualquer região convexa.
 */
export function clipHalfPlane(poly, a, b, c) {
  const out = [];
  const side = p => a * p[0] + b * p[1] + c;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp >= 0) out.push(p);
    if ((sp >= 0) !== (sq >= 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

/** Área com sinal (positiva = anti-horário). */
export function area(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    s += x0 * y1 - x1 * y0;
  }
  return s / 2;
}
