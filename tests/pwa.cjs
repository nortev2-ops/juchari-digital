/* Prueba: las 3 PWA (sitio, Neón Beat, Gestor Juchari) funcionan por separado en una subruta:
   manifiesto válido, iconos 192/512/maskable existentes, service worker con su propio alcance, carga sin errores y sin conexión. */
const { chromium } = require('playwright'); const { serve } = require('./serve.cjs');
(async () => {
  const srv = await serve(), B = 'http://localhost:8765/juchari-digital/', br = await chromium.launch(); let fail = 0;
  const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALLA ') + m); if (!c) fail++; };
  for (const [n, u, sc] of [['sitio', B, '/juchari-digital/'], ['neon-beat', B + 'apps/neon-beat/', '/juchari-digital/apps/neon-beat/'], ['gestor', B + 'apps/gestor-juchari/', '/juchari-digital/apps/gestor-juchari/']]) {
    const ctx = await br.newContext(), p = await ctx.newPage(), errs = [], bad = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) bad.push(r.url()); });
    await p.goto(u); await p.waitForTimeout(1200);
    const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return r.scope; });
    ok(sw.endsWith(sc), n + ' SW alcance ' + sw);
    const m = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'), m = await (await fetch(l.href)).json();
      return { m, st: await Promise.all(m.icons.map(i => fetch(new URL(i.src, l.href)).then(x => x.status))) }; });
    const sz = m.m.icons.map(i => i.sizes + (i.purpose || ''));
    ok(m.st.every(s => s === 200) && sz.some(s => s.startsWith('192')) && sz.some(s => s.startsWith('512')) && sz.some(s => /maskable/.test(s)), n + ' iconos ' + sz.join(','));
    ok(!!m.m.name && !!m.m.start_url && m.m.display === 'standalone', n + ' manifiesto ' + m.m.name);
    ok(!errs.length && !bad.length, n + ' sin errores/404 ' + JSON.stringify([...errs, ...bad]));
    await p.reload(); await p.waitForTimeout(600); await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.body.innerText.length > 100), n + ' abre sin conexión'); await ctx.close();
  }
  await br.close(); srv.close(); console.log(fail ? fail + ' falla(s)' : 'Todo bien.'); process.exit(fail ? 1 : 0);
})();
