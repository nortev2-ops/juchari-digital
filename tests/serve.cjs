/* Servidor estático mínimo que publica dist/pwa bajo /juchari-digital/ (simula GitHub Pages en subruta). */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'dist', 'pwa');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.json':'application/json' };
exports.serve = (port = 8765) => new Promise(res => {
  const s = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]);
    if (!u.startsWith('/juchari-digital/')) { r.writeHead(404); return r.end(); }
    u = u.slice('/juchari-digital/'.length); if (!u || u.endsWith('/')) u += 'index.html';
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(port, () => res(s));
});
