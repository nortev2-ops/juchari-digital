/* Prueba: plan gratis/Pro simulado en las dos apps y cambio de idioma ES/EN (sitio y apps). */
const { chromium } = require('playwright'); const path = require('path');
const D = path.join(__dirname, '..', 'dist', 'pwa');
(async () => {
  const br = await chromium.launch(); let fail = 0;
  const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALLA ') + m); if (!c) fail++; };
  const open = async (f) => { const ctx = await br.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), e = []; p.on('pageerror', x => e.push(x.message)); await p.goto('file://' + path.join(D, f)); await p.waitForTimeout(800); p._e = e; p._c = ctx; return p; };
  // Neón Beat
  let p = await open('apps/neon-beat-juchari.html');
  ok(await p.evaluate(() => document.querySelector('#mxB0').disabled), 'Neón Beat: bandas del ecualizador bloqueadas en plan gratis');
  await p.click('#mxDl'); await p.waitForTimeout(500); ok(await p.isVisible('#jdPlanModal'), 'Neón Beat: descargar abre la ventana de planes');
  await p.click('#jdPlanGo'); await p.waitForTimeout(1500);
  ok(/Pro/.test(await p.textContent('.jd-plan-chip')) && !(await p.evaluate(() => document.querySelector('#mxB0').disabled)), 'Neón Beat: Pro simulado desbloquea el ecualizador');
  await p.reload(); await p.waitForTimeout(600); ok(/Pro/.test(await p.textContent('.jd-plan-chip')), 'Neón Beat: el plan se conserva al recargar');
  await p.click('[data-lang-toggle]'); await p.waitForTimeout(500);
  ok((await p.textContent('#mxNow')) === 'Nothing playing' && (await p.evaluate(() => document.documentElement.lang)) === 'en', 'Neón Beat: cambio a inglés');
  await p.click('[data-lang-toggle]'); await p.waitForTimeout(400); ok((await p.textContent('#mxNow')) === 'Nada en reproducción', 'Neón Beat: vuelta a español'); ok(!p._e.length, 'Neón Beat: sin errores ' + p._e); await p._c.close();
  // Gestor
  p = await open('apps/gestor-juchari.html'); await p.click('[data-gx-tab=clientes]');
  await p.click('#gxCsv'); await p.waitForTimeout(500); ok(await p.isVisible('#jdPlanModal'), 'Gestor: exportar CSV pide plan Pro');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  for (let i = 0; i < 3; i++) { await p.click('#gxNewCli'); await p.waitForTimeout(500); if (await p.isVisible('#jdPlanModal')) break; await p.fill('#gcEmpresa', 'Prueba ' + i); await p.fill('#gcNombre', 'Persona Uno'); await p.fill('#gcCorreo', 'a@b.mx'); await p.fill('#gcTel', '4431234567'); await p.fill('#gcValor', '100'); await p.click('#gxCliForm [type=submit]'); await p.waitForTimeout(600); }
  ok(await p.isVisible('#jdPlanModal'), 'Gestor: al pasar de 8 clientes pide plan Pro');
  await p.keyboard.press('Escape'); await p.waitForTimeout(600); await p.click('[data-lang-toggle]'); await p.waitForTimeout(500); ok(/Summary|Clients/.test(await p.textContent('.gx-nav')), 'Gestor: cambio a inglés'); ok(!p._e.length, 'Gestor: sin errores ' + p._e); await p._c.close();
  // Sitio
  p = await open('index.html'); await p.click('.top [data-lang-toggle]'); await p.waitForTimeout(500);
  ok(/Home/.test(await p.textContent('.nav')), 'Sitio: menú en inglés'); await p.goto('file://' + path.join(D, 'servicios.html')); await p.waitForTimeout(600);
  ok(await p.evaluate(() => document.documentElement.lang) === 'en', 'Sitio: el idioma se conserva entre páginas'); ok(!p._e.length, 'Sitio: sin errores ' + p._e); await p._c.close();
  await br.close(); console.log(fail ? fail + ' falla(s)' : 'Todo bien.'); process.exit(fail ? 1 : 0);
})();
