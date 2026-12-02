/* Genera los iconos de las 3 PWA (sitio principal, Neón Beat y Gestor Juchari) a partir de dibujos vectoriales propios.
   Uso: node tools/make-icons.cjs   (necesita Playwright con Chromium) */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, '..', 'src', 'icons'); fs.mkdirSync(OUT, { recursive: true });

const neonGlyph = `
  <defs>
    <filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g filter="url(#g)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#27f3ff" stroke-width="12" opacity=".9" transform="translate(9 7)">
      <path d="M216 345V150L336 120V372"/><path d="M216 205L336 175"/><ellipse cx="180" cy="345" rx="42" ry="31" transform="rotate(-20 180 345)"/><ellipse cx="300" cy="372" rx="42" ry="31" transform="rotate(-20 300 372)"/>
    </g>
    <g stroke="#ff3fd8" stroke-width="15">
      <path d="M216 345V150L336 120V372"/><path d="M216 205L336 175"/><ellipse cx="180" cy="345" rx="42" ry="31" transform="rotate(-20 180 345)" fill="#ff3fd8" fill-opacity=".35"/><ellipse cx="300" cy="372" rx="42" ry="31" transform="rotate(-20 300 372)" fill="#ff3fd8" fill-opacity=".35"/>
    </g>
  </g>`;
const neonBg = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0638"/><stop offset="1" stop-color="#07010f"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g stroke="#a06bff" stroke-opacity=".35" stroke-width="3"><path d="M0 410H512M0 450H512M0 485H512"/><path d="M256 395L120 512M256 395L256 512M256 395L392 512M256 395L10 512M256 395L502 512"/></g>
  <circle cx="256" cy="395" r="0" fill="none"/>`;

const gestorGlyph = `
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M333.8 178.2A110 110 0 1 0 366 256L268 256" stroke="#1f3a5f" stroke-width="40"/>
    <circle cx="372" cy="372" r="46" fill="#a8321f"/><path d="M350 372l16 17 30-34" stroke="#f3ead2" stroke-width="14"/>
  </g>`;
const gestorBg = `<rect width="512" height="512" fill="#f3ead2"/>
  <g stroke="#7d9bc4" stroke-opacity=".55" stroke-width="3">${[90, 150, 210, 270, 330, 390, 450].map(y => `<path d="M0 ${y}H512"/>`).join('')}</g>
  <path d="M96 0V512" stroke="#a8321f" stroke-width="5" stroke-opacity=".8"/>`;

const SETS = { 'neon-beat': [neonBg, neonGlyph], 'gestor': [gestorBg, gestorGlyph] };
const svgOf = ([bg, glyph], maskable) => maskable
  ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg}<g transform="translate(256 256) scale(.74) translate(-256 -256)">${glyph}</g></svg>`
  : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><clipPath id="r"><rect width="512" height="512" rx="104"/></clipPath><g clip-path="url(#r)">${bg}${glyph}</g></svg>`;

(async () => {
  const b = await chromium.launch(); const jobs = [];
  for (const [name, set] of Object.entries(SETS)) {
    for (const m of [false, true]) fs.writeFileSync(path.join(OUT, `${name}-${m ? 'maskable' : 'any'}.svg`), svgOf(set, m));
    jobs.push([name, false, 192, 'icon-192.png'], [name, false, 512, 'icon-512.png'], [name, true, 512, 'icon-maskable-512.png'], [name, true, 180, 'apple-touch-icon.png'], [name, false, 64, 'favicon-64.png']);
  }
  for (const [name, m, s, file] of jobs) {
    const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svgOf(SETS[name], m)).toString('base64')}" width="${s}" height="${s}" style="display:block"></body>`);
    await p.waitForTimeout(150); await p.screenshot({ path: path.join(dir, file), omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } }); await p.close();
  }
  await b.close(); console.log('iconos listos en', OUT);
})();
