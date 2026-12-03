/* =========================================================
   SEQUÊNCIA DE FRAMES — um vídeo que a rolagem controla.
   O frame é desenhado inteiro (sem cortar as bordas), e o
   espaço que sobra é pintado com as cores das bordas do
   próprio vídeo, para não aparecer faixa.
   ========================================================= */
export function createSequence(canvas, { count, src }) {
  const ctx = canvas.getContext('2d');
  const imgs = new Array(count);
  let current = -1, wanted = 0, edge = null;

  const load = i => {
    if (imgs[i]) return imgs[i];
    const im = new Image();
    im.decoding = 'async';
    im.src = src(i);
    im.onload = () => {
      if (i === 0) edge = sampleEdges(im);
      if (i === wanted) draw(i, true);
    };
    return (imgs[i] = im);
  };
  // o primeiro frame antes de tudo; o resto em seguida, em ordem
  load(0);
  const rest = () => { for (let i = 1; i < count; i++) load(i); };
  'requestIdleCallback' in window ? requestIdleCallback(rest) : setTimeout(rest, 200);

  function sampleEdges(im) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 18;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0, 32, 18);
    const avg = (x, y, w, h) => {
      const d = g.getImageData(x, y, w, h).data;
      let r = 0, gg = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4;
      return `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`;
    };
    // retrato: o frame é girado, então as "bordas" de cima/baixo são as laterais do vídeo
    return { top: avg(0, 0, 32, 1), bottom: avg(0, 17, 32, 1), left: avg(0, 0, 1, 18), right: avg(31, 0, 1, 18) };
  }

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return [w, h];
  }

  function draw(i, force = false) {
    wanted = i;
    if (i === current && !force) return;
    // se o frame ainda não chegou, mostra o mais próximo já carregado
    let k = i;
    while (k > 0 && !(imgs[k] && imgs[k].complete && imgs[k].naturalWidth)) k--;
    const im = imgs[k];
    if (!im || !im.naturalWidth) return;
    const [w, h] = size();
    const portrait = w / h < 0.85;
    if (edge) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      // girado 90° no sentido anti-horário: a borda direita do vídeo vai para cima
      g.addColorStop(0, portrait ? edge.right : edge.top);
      g.addColorStop(1, portrait ? edge.left : edge.bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // o vídeo sempre inteiro (sem cortar bordas nem a marca d'água);
    // no celular, girado para a guitarra ficar em pé e ocupar a tela
    const iw = im.naturalWidth, ih = im.naturalHeight;
    const s = portrait ? Math.min(w / ih, h / iw) : Math.min(w / iw, h / ih);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    if (portrait) ctx.rotate(-Math.PI / 2);
    const x0 = -iw * s / 2, y0 = -ih * s / 2, dw = iw * s, dh = ih * s, E = Math.max(w, h);
    // estende as bordas do próprio frame (1 px esticado) para cobrir as sobras sem faixa visível
    ctx.drawImage(im, 0, 0, iw, 1, x0, y0 - E, dw, E + 1);           // cima
    ctx.drawImage(im, 0, ih - 1, iw, 1, x0, y0 + dh - 1, dw, E);     // baixo
    ctx.drawImage(im, 0, 0, 1, ih, x0 - E, y0, E + 1, dh);           // esquerda
    ctx.drawImage(im, iw - 1, 0, 1, ih, x0 + dw - 1, y0, E, dh);     // direita
    ctx.drawImage(im, x0, y0, dw, dh);
    ctx.restore();
    current = k;
  }

  addEventListener('resize', () => draw(wanted, true));
  return { draw, get count() { return count; } };
}
