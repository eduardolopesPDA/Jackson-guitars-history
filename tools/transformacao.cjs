/* Captura a transformação do catálogo: clica num formato e tira prints durante a troca.
   Uso: node tools/transformacao.cjs <formato> */
const puppeteer = require('puppeteer-core');
const path = require('path');
const shape = process.argv[2] || 'soloist';
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new',
    args: ['--hide-scrollbars', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4321/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => { const el = document.querySelector('#catalogo'); scrollTo(0, el.offsetTop + 0.5 * (el.offsetHeight - innerHeight)); });
  await new Promise(r => setTimeout(r, 2500));
  // desacelera a animação 4× para capturar os tempos com o renderizador lento
  await p.evaluate(() => { window.__gsap = null; });
  await p.click(`#tab-${shape}`);
  const t0 = Date.now();
  for (const ms of [250, 600, 950, 1300, 1700, 2600]) {
    const wait = ms - (Date.now() - t0);
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    await p.screenshot({ path: path.resolve('capturas', `trans-${shape}-${ms}.png`) });
  }
  console.log('erros:', errs.join('|') || 'nenhum');
  await b.close();
})();
