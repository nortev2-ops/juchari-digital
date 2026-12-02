/* Revisión automática del sitio publicado (dist/pwa): enlaces rotos, ids repetidos, imágenes sin alt, título/idioma/viewport y accesibilidad con axe-core.
   Uso: node tools/check-site.cjs   (sirve dist/pwa en un servidor local temporal) */
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..', 'dist', 'pwa'); const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port + '/';
  const pages = walk(ROOT).filter((f) => f.endsWith('.html')).map((f) => path.relative(ROOT, f)); const b = await chromium.launch(); let problems = 0;
  for (const rel of pages) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: process.env.DARK ? 'dark' : 'light' }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push('JS: ' + e.message)); p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base)) errs.push('HTTP ' + r.status() + ' ' + r.url().replace(base, '')); });
    const guarded = /^(panel|historial|descargas)\.html$/.test(rel); await p.goto(base + rel); await p.waitForTimeout(500);
    if (guarded) { errs.push('(protegida: se comprueba la redirección al login) → ' + p.url().replace(base, '')); }
    const r = await p.evaluate((AX) => { return new Promise(async (res) => {
      const out = []; const ids = {}; document.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; }); Object.keys(ids).filter((k) => ids[k] > 1).forEach((k) => out.push('id repetido: ' + k));
      document.querySelectorAll('img:not([alt])').forEach((i) => out.push('img sin alt: ' + (i.getAttribute('src') || '').slice(0, 40)));
      if (!document.title) out.push('sin <title>'); if (!document.documentElement.lang) out.push('sin lang'); if (!document.querySelector('meta[name=viewport]')) out.push('sin viewport');
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push('desborde horizontal');
      const s = document.createElement('script'); s.textContent = AX; document.head.appendChild(s);
      const a = await window.axe.run(document, { resultTypes: ['violations'] }); a.violations.forEach((v) => out.push('a11y [' + v.impact + '] ' + v.id + ' ×' + v.nodes.length + ' → ' + v.nodes.slice(0, 2).map((n) => n.target.join(' ') + ' ' + ((n.any[0] && n.any[0].message) || '').slice(0, 110)).join(' | '))); res(out); }); }, AXE);
    const all = errs.filter((e) => !e.startsWith('(')).concat(r); if (all.length) { problems += all.length; console.log('✗', rel, '\n   ' + all.join('\n   ')); } else console.log('✓', rel);
    await ctx.close();
  }
  // enlaces locales
  for (const f of pages) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); for (const m of h.matchAll(/(?:href|src)="([^"#:]+?)(?:#[^"]*)?"/g)) { const t = path.join(path.dirname(path.join(ROOT, f)), m[1].split('?')[0]); if (!/^(data|mailto|tel|https?)/.test(m[1]) && m[1] && !fs.existsSync(t)) { problems++; console.log('✗ enlace roto en', f, '→', m[1]); } } }
  await b.close(); srv.close(); console.log(problems ? '\nProblemas: ' + problems : '\nSin problemas.'); process.exit(problems ? 1 : 0);
})();
