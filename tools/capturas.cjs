/* =========================================================
   CAPTURAS — tira prints da página em pontos da rolagem.
   Uso: node tools/capturas.cjs <desktop|mobile> [reduce]
   Variáveis: BASE_URL (padrão http://localhost:4321),
   STOPS (seletor:progresso separados por vírgula),
   BROWSER (caminho do Chrome), OUT (pasta, padrão capturas).
   ========================================================= */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const [mode = 'desktop', reduce] = process.argv.slice(2);
const BASE = (process.env.BASE_URL || 'http://localhost:4321').replace(/\/$/, '');
const OUT = path.resolve(process.env.OUT || 'capturas');
const BROWSER = process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const STOPS = (process.env.STOPS || '#abertura:0,#abertura:0.3,#abertura:0.45,#abertura:0.62,#abertura:0.75,#madeira:0.2')
  .split(',').map(s => { const [sel, p] = s.split(':'); return { sel, p: +p }; });
const VP = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
}[mode];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({
    executablePath: BROWSER, headless: 'new',
    args: ['--hide-scrollbars', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  });
  const p = await b.newPage();
  await p.setViewport(VP);
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(BASE + '/', { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise(r => setTimeout(r, 2500));

  for (const [i, s] of STOPS.entries()) {
    await p.evaluate(({ sel, p }) => {
      const el = document.querySelector(sel);
      const top = el.getBoundingClientRect().top + scrollY;
      const y = top + p * (el.offsetHeight - innerHeight);
      window.scrollTo(0, y);
    }, s);
    await new Promise(r => setTimeout(r, 2200));
    const file = path.join(OUT, `${mode}${reduce ? '-reduce' : ''}-${String(i).padStart(2, '0')}-${s.sel.slice(1)}-${s.p}.png`);
    await p.screenshot({ path: file });
    console.log(file);
  }
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log('rolagem lateral:', overflow ? 'SIM' : 'não');
  console.log('erros:', errs.length ? errs.join('\n') : 'nenhum');
  await b.close();
})();
