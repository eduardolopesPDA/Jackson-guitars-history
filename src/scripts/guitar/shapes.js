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

  // estilo strat, chifres pontudos, braço passante
  soloist: [
    [-2, NECK_HALF],
    [11, 12.5, 6, 5.5],       // cutaway fundo até o chifre superior, pontudo
    [3, 14.6, 7, 14.4],
    [-9, 12.6, -3, 14.6],     // cintura de cima
    [-24, 15.8, -16, 12],
    [-39, 15.2, -33, 18.8],
    [-46, 5, -47.5, 11.5],
    [-44.5, -9, -47.5, -2.5], // traseira
    [-31, -16, -41, -17],
    [-15, -12.8, -23, -15.8],
    [-1, -12.6, -8, -10.6],
    [7, -9.4],                // chifre inferior, pontudo
    [-2, -NECK_HALF, 2, -5.5],
  ],

  // V simétrico de asas longas
  kingv: [
    [1.5, NECK_HALF],
    [10, 6.6, 6, 3.6],
    [2, 10.6],
    [-46, 23],
    [-36, 9],
    [-30, 0],                 // vértice do V
    [-36, -9],
    [-46, -23],
    [2, -10.6],
    [10, -6.6],
    [1.5, -NECK_HALF, 6, -3.6],
  ],

  // releitura pontuda e assimétrica de um corpo tipo Explorer
  kelly: [
    [1.5, NECK_HALF],
    [14, 9.5, 7, 4],          // chifre superior, longo
    [4, 12],
    [-30, 20.5],              // asa de cima
    [-26, 8],
    [-45, -2],                // ponta traseira
    [-31, -12.5],
    [-10, -15.5],
    [4, -9],                  // chifre inferior
    [1.5, -NECK_HALF, 2, -6],
  ],
};

// Dinky: a ideia da Soloist num corpo menor (≈ 88% no comprimento, 90% na largura)
OUTLINES.dinky = OUTLINES.soloist.map(s => {
  const sx = x => -2 + (x + 2) * 0.88;
  const sy = y => (Math.abs(y) <= NECK_HALF + 1e-6 ? y : y * 0.9);
  return s.length === 4 ? [sx(s[0]), sy(s[1]), sx(s[2]), sy(s[3])] : [sx(s[0]), sy(s[1])];
});

/** Posição dos knobs em cada formato (dentro do corpo). */
export const KNOBS = {
  rhoads: [[-29, -8], [-25, -10.5], [-33, -11.5]],
  soloist: [[-24, -9], [-20, -11.5], [-28, -12]],
  kingv: [[-29, -8], [-25, -10.5], [-33, -12.5]],
  kelly: [[-24, -8], [-19, -10.5], [-28, -10]],
  dinky: [[-21, -8.5], [-17.5, -10.5], [-25, -11]],
};

export const SHAPE_ORDER = ['rhoads', 'soloist', 'kingv', 'kelly', 'dinky'];

/** Grade fixa que corta todos os formatos nas mesmas regiões (placas da transformação). */
export const PLATE_X = [-60, -34, -18, -4, 20];
export const PLATE_Y = [[NECK_HALF, 40], [-NECK_HALF, NECK_HALF], [-40, -NECK_HALF]];

/** Recorta um polígono por um retângulo [x0, x1] × [y0, y1]. */
export function clipRect(poly, x0, x1, y0, y1) {
  let p = clipHalfPlane(poly, 1, 0, -x0);
  p = clipHalfPlane(p, -1, 0, x1);
  p = clipHalfPlane(p, 0, 1, -y0);
  return clipHalfPlane(p, 0, -1, y1);
}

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
