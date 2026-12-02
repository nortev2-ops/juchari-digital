import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PAGES, CONTENT } from './src/pages.mjs';
import { MUSIC_MODALS, GESTOR_MODALS, APPS } from './src/apps.mjs';

const OUT = 'dist', pwa = path.join(OUT, 'pwa');
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['css', 'js', 'icons', 'img']) fs.mkdirSync(path.join(pwa, d), { recursive: true });

const rd = (f) => fs.readFileSync(f, 'utf8');
const css = rd('src/style.css');
const bsCss = rd('src/vendor/bootstrap.min.css').replace(/\/\*# sourceMappingURL=.*?\*\//g, '');
const bsJs = rd('src/vendor/bootstrap.bundle.min.js').replace(/\/\/# sourceMappingURL=.*$/m, '');
const js = rd('src/app.js');
const DEMO = [['jvenegas', 'Juchari#Admin26', 'Jorge Luis Venegas García', 'Administrador'], ['jrosas', 'Juchari#Ops26', 'Jonathan Yael Rosas Benavides', 'Operador']];
const USERS = DEMO.map(([u, pw, name, role], i) => { const salt = crypto.createHash('sha256').update('juchari-demo-salt-' + i).digest('hex').slice(0, 32); return { u, name, role, salt, hash: crypto.pbkdf2Sync(pw, Buffer.from(salt, 'hex'), 150000, 32, 'sha256').toString('hex') }; });
const auth = rd('src/auth.js').replace('__USERS__', JSON.stringify(USERS));
const i18n = rd('src/i18n.js').replace('__I18N_EN__', () => rd('src/i18n-en.json')).replace('__I18N_FR__', () => rd('src/i18n-en-js.json')), kit = rd('src/idb-kit.js'), cssX = rd('src/datos.css') + '\n' + rd('src/scroll.css') + '\n' + rd('src/auth.css');
const cssM = rd('src/app-music.css'), cssG = rd('src/app-gestor.css'), jsM = rd('src/app-music.js'), jsG = rd('src/app-gestor.js');
const APP_MODALS = { musica: MUSIC_MODALS, gestor: GESTOR_MODALS };
const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Monoton&family=Orbitron:wght@500;700;900&family=Poppins:wght@600;700;800&family=Public+Sans:wght@400;500;600;700&display=swap';
const VERSION = 'v5.1.0';
const IMGS = ['logo-full.png', 'logo-full-dark.png', 'logo-mark.png', 'logo-mark-dark.png', 'taller-ceramica.jpg', 'cuencos-artesanales.jpg'];
const b64 = (n) => `data:image/${n.endsWith('.jpg') ? 'jpeg' : 'png'};base64,${fs.readFileSync('src/img/' + n).toString('base64')}`;

const href = (id, spa) => spa ? `#${id}` : PAGES.find(p => p.id === id).file;
const fix = (html, spa) => html
  .replace(/href="@(\w+)"/g, (_, id) => `href="${href(id, spa)}"`)
  .replace(/\{\{img:([\w.-]+)\}\}/g, (_, n) => spa ? b64(n) : `img/${n}`);
const img = (n, spa, attrs) => `<img src="${spa ? b64(n) : 'img/' + n}" ${attrs}>`;

const header = (spa, cur) => `${spa ? '' : '<a class="skip" href="#main">Saltar al contenido</a>'}
<header class="top"><div class="wrap">
  <button class="icon-btn menu-btn" id="jdMenuBtn" type="button" data-bs-toggle="offcanvas" data-bs-target="#jdMenu" aria-controls="jdMenu" aria-label="Abrir el menú lateral"><span aria-hidden="true">☰</span></button>
  <a class="brand" href="${href('inicio', spa)}">${img('logo-mark.png', spa, 'class="t-light" width="31" height="42" alt=""')}${img('logo-mark-dark.png', spa, 'class="t-dark" width="31" height="42" alt=""')}<span><b>Juchari</b><small>DIGITAL</small></span></a>
  <nav class="nav d-none d-md-flex" aria-label="Principal">${NAV.map(p => `<a class="nav-link" href="${href(p.id, spa)}" data-nav="${p.id}"${!spa && p.id === parentOf(cur) ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}</nav>
  <span class="status" id="status" data-state="online">En línea</span>
  <button class="icon-btn jd-lang" type="button" data-lang-toggle>EN</button>
  <button class="icon-btn" id="themeBtn" type="button" aria-label="Cambiar tema">☾</button>
</div></header>`;
const toastBox = `<div class="toast-container position-fixed bottom-0 end-0 p-3 toast-pos"><div id="toastEl" class="toast align-items-center" role="status" aria-live="polite" aria-atomic="true"><div class="d-flex"><div class="toast-body" id="toast"></div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div></div></div>`;
const drawer = (spa) => `<div class="offcanvas offcanvas-start jd-drawer" tabindex="-1" id="jdMenu" aria-labelledby="jdMenuT">
  <div class="offcanvas-header">${img('logo-full.png', spa, 'class="t-light" width="720" height="265" alt=""')}${img('logo-full-dark.png', spa, 'class="t-dark" width="720" height="265" alt=""')}<h2 id="jdMenuT" class="visually-hidden">Menú</h2><button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar el menú"></button></div>
  <div class="offcanvas-body">
    <section class="jd-sec" aria-labelledby="jdS0"><h3 id="jdS0">Cuenta de cliente</h3><div id="jdCBox"></div></section>
    <section class="jd-sec" aria-labelledby="jdS1"><h3 id="jdS1">Acceso del personal</h3><div id="jdAuthBox"></div></section>
    <section class="jd-sec" aria-labelledby="jdS2"><h3 id="jdS2">Navegar</h3><nav class="jd-links" aria-label="Secciones del sitio">${NAV.map(p => `<a href="${href(p.id, spa)}" data-nav="${p.id}">${p.label}</a>`).join('')}<a href="${href('software', spa)}">Software para microempresas</a></nav></section>
    <section class="jd-sec" aria-labelledby="jdS3"><h3 id="jdS3">Apps para clientes</h3><nav class="jd-links" aria-label="Apps para clientes"><a href="${href('descargas', spa)}">Descargar Neón Beat · música</a><a href="${href('descargas', spa)}">Descargar Gestor Juchari · empresa</a></nav></section>
    <section class="jd-sec" aria-labelledby="jdS4"><h3 id="jdS4">Herramientas</h3>
      <button type="button" class="btn btn-outline-primary w-100 jd-theme-toggle">Cambiar de tema</button>
      <button type="button" class="btn btn-outline-primary w-100 mt-2" data-lang-toggle>EN</button>
      <button type="button" class="btn btn-outline-primary w-100 mt-2 jd-install" hidden>Instalar la app</button>
      <p class="small-note mt-2 mb-1">Conexión: <span class="status jd-status" data-state="online">En línea</span></p>
    </section>
    <section class="jd-sec" aria-labelledby="jdS5"><h3 id="jdS5">Ayuda</h3><nav class="jd-links" aria-label="Ayuda"><a href="${href('contacto', spa)}">Pedir una cotización</a><a href="${href('datos', spa)}">Datos y fuentes del proyecto</a></nav></section>
    <section class="jd-sec" aria-labelledby="jdS6"><h3 id="jdS6">Información</h3>
      <div class="accordion accordion-flush" id="jdInfo">
        <div class="accordion-item"><h4 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#jdPriv" aria-expanded="false" aria-controls="jdPriv">Privacidad</button></h4><div id="jdPriv" class="accordion-collapse collapse" data-bs-parent="#jdInfo"><div class="accordion-body small">Esta demostración no manda tus datos a ningún servidor: las solicitudes, la sesión y las apps guardan todo en tu propio navegador. Puedes borrarlo desde la configuración del navegador.</div></div></div>
        <div class="accordion-item"><h4 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#jdCred" aria-expanded="false" aria-controls="jdCred">Créditos</button></h4><div id="jdCred" class="accordion-collapse collapse" data-bs-parent="#jdInfo"><div class="accordion-body small">Proyecto académico ficticio de Tecnologías de la Información, UTM, grupo 10C. Autores: Jorge Luis Venegas García y Jonathan Yael Rosas Benavides. Morelia, Michoacán, México.</div></div></div>
      </div>
    </section>
    <p class="small-note m-0">Versión ${VERSION}</p>
  </div></div>`;
const modals = rd('src/modals.html');
const NAV = PAGES.filter(p => p.nav);
const parentOf = (id) => (PAGES.find(p => p.id === id) || {}).parent || id;
const tabs = (spa, cur) => `<nav class="tabs nav nav-fill d-md-none" aria-label="Secciones">${NAV.map(p => `<a class="nav-link" href="${href(p.id, spa)}" data-nav="${p.id}"${!spa && p.id === parentOf(cur) ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}</nav>`;
const footer = (spa) => `<footer><div class="wrap">${img('logo-full-dark.png', spa, 'width="720" height="265" alt="Juchari Digital"')}<p class="m-0"><b>Que lo digital trabaje a favor de tu negocio.</b></p><p class="small-note m-0">Morelia, Michoacán, México · Proyecto académico ficticio de Tecnologías de la Información, UTM, grupo 10C · Jorge Luis Venegas García y Jonathan Yael Rosas Benavides.</p><p class="small-note m-0"><a href="${href('acceso', spa)}">Acceso del personal</a></p></div></footer>`;

// ---------- Versión instalable (multipágina) ----------
const doc = (p) => {
  const app = p.app;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${p.id === 'inicio' ? 'Juchari Digital' : p.label + ' · Juchari Digital'}</title>
<meta name="description" content="Que lo digital trabaje a favor de tu negocio. Páginas web, tiendas, software para microempresas y capacitación en Morelia, Michoacán.">
<meta name="theme-color" content="${app ? (p.id === 'musica' ? '#08021C' : '#1F3A5F') : '#042D59'}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="css/bootstrap.min.css">
<link rel="stylesheet" href="css/style.css">
${app ? `<link rel="stylesheet" href="css/${app.css}">` : ''}
</head>
<body${app ? ` data-app="${p.id}"` : ''}${p.guard ? ` data-guard="${p.guard}"` : ''}>
${app ? '' : header(false, p.id)}
<main id="main" tabindex="-1"${p.guard ? ' hidden' : ''}>
${fix(CONTENT[p.id], false)}
</main>
${app ? '' : footer(false)}
${app ? '' : drawer(false)}
${toastBox}
${modals}
${app ? APP_MODALS[p.id] : ''}
${app ? '' : tabs(false, p.id)}
<script src="js/bootstrap.bundle.min.js" defer></script>
<script src="js/i18n.js" defer></script>
${app ? '' : '<script src="js/auth.js" defer></script>'}
<script src="js/app.js" defer></script>
${app ? `<script src="js/idb-kit.js" defer></script><script src="js/${app.js}" defer></script>` : ''}
</body>
</html>
`;
};

// ---------- Apps descargables: cada una es UN archivo independiente ----------
const APPFILE = { musica: 'neon-beat-juchari.html', gestor: 'gestor-juchari.html' };
const planJs = rd('src/plan.js'), planCss = rd('src/plan.css');
const APPCSS = { musica: cssM + '\n' + planCss, gestor: cssG + '\n' + planCss }, APPJS = { musica: planJs + '\n' + jsM, gestor: planJs + '\n' + jsG };
const APPDIR = { musica: 'neon-beat', gestor: 'gestor-juchari' }, APPICON = { musica: 'neon-beat', gestor: 'gestor' };
const APPTHEME = { musica: ['#08021C', '#08021C'], gestor: ['#1F3A5F', '#F3EAD2'] };
const standalone = (id, pwaMode = false) => {
  const a = APPS.find(x => x.id === id);
  const body = CONTENT[id].replace(/<a class="(?:mx|gx)-back[^"]*" href="@nosotros">[^<]*<\/a>/g, '');
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${a.name} · Juchari Digital</title>
<meta name="theme-color" content="${APPTHEME[id][0]}">
${pwaMode ? `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/favicon-64.png" type="image/png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">` : `<link rel="icon" type="image/png" href="data:image/png;base64,${fs.readFileSync(`src/icons/${APPICON[id]}/favicon-64.png`).toString("base64")}">`}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>
${bsCss}
${css}
${rd('src/scroll.css')}
${APPCSS[id]}
</style></head>
<body data-app="${id}">
${/<main[\s>]/.test(body) ? `<div id="main">\n${fix(body, false)}\n</div>` : `<main id="main" tabindex="-1">\n${fix(body, false)}\n</main>`}
${toastBox}
${APP_MODALS[id]}
<script>
${bsJs}
</script>
<script>
${i18n}
</script>
<script>
${kit}
</script>
<script>
${APPJS[id]}
</script>
${pwaMode ? `<script>if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });</script>` : ''}
</body></html>
`;
};
const STAND = Object.fromEntries(Object.keys(APPFILE).map(id => [id, standalone(id)]));
fs.mkdirSync(path.join(pwa, 'apps'), { recursive: true });
for (const id of Object.keys(APPFILE)) fs.writeFileSync(path.join(pwa, 'apps', APPFILE[id]), STAND[id]);
// Cada app también se publica como PWA propia (carpeta con su manifiesto, iconos y service worker; alcance independiente)
for (const id of Object.keys(APPFILE)) {
  const a = APPS.find(x => x.id === id), dir = path.join(pwa, 'apps', APPDIR[id]); fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), standalone(id, true));
  for (const n of fs.readdirSync(`src/icons/${APPICON[id]}`)) fs.copyFileSync(`src/icons/${APPICON[id]}/${n}`, path.join(dir, 'icons', n));
  fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify({
    name: a.name === 'Neón Beat' ? 'Neón Beat · música' : 'Gestor Juchari', short_name: a.name === 'Neón Beat' ? 'Neón Beat' : 'Gestor',
    description: a.para, lang: 'es-MX', dir: 'ltr', start_url: './', scope: './', id: './', display: 'standalone', orientation: 'any',
    background_color: APPTHEME[id][1], theme_color: APPTHEME[id][0], categories: id === 'musica' ? ['music', 'entertainment'] : ['business', 'productivity'],
    icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  }, null, 2));
  fs.writeFileSync(path.join(dir, 'sw.js'), rd('src/app-sw.js').replace('__CACHE__', `jd-app-${APPDIR[id]}-${VERSION}`).replace('__PRECACHE__', JSON.stringify(['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'])));
}
for (const p of PAGES) fs.writeFileSync(path.join(pwa, p.file), doc(p));

fs.writeFileSync(path.join(pwa, 'offline.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sin conexión · Juchari Digital</title><link rel="stylesheet" href="css/bootstrap.min.css"><link rel="stylesheet" href="css/style.css"></head>
<body style="padding:0"><main class="wrap" style="min-height:100vh;display:grid;align-content:center;gap:1rem">
<img src="img/logo-mark.png" width="62" height="84" alt="" style="height:5rem;width:auto">
<p class="eyebrow">Sin conexión</p><h1 class="h1-sub" style="color:var(--ink)">Esta página aún no está guardada.</h1>
<p class="lede">Las secciones que ya visitaste siguen disponibles. Vuelve a conectarte para cargar el resto.</p>
<div><a class="btn btn-primary btn-lg" href="index.html">Ir al inicio</a></div></main></body></html>
`);
fs.writeFileSync(path.join(pwa, 'css/style.css'), css + '\n' + cssX);
fs.writeFileSync(path.join(pwa, 'css/bootstrap.min.css'), bsCss);
fs.writeFileSync(path.join(pwa, 'js/bootstrap.bundle.min.js'), bsJs);
fs.writeFileSync(path.join(pwa, 'js/app.js'), js);
fs.writeFileSync(path.join(pwa, 'js/idb-kit.js'), kit);
fs.writeFileSync(path.join(pwa, 'js/i18n.js'), i18n); fs.writeFileSync(path.join(pwa, 'js/auth.js'), auth);
for (const n of IMGS) fs.copyFileSync('src/img/' + n, path.join(pwa, 'img', n));
for (const n of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) fs.copyFileSync('src/img/' + n, path.join(pwa, 'icons', n));
for (const n of ['apple-touch-icon.png', 'favicon-64.png']) fs.copyFileSync('src/icons/main/' + n, path.join(pwa, 'icons', n));

fs.writeFileSync(path.join(pwa, 'manifest.webmanifest'), JSON.stringify({
  name: 'Juchari Digital', short_name: 'Juchari',
  description: 'Que lo digital trabaje a favor de tu negocio. Servicios digitales y software para microempresas en Morelia.',
  lang: 'es-MX', dir: 'ltr', start_url: './index.html', scope: './', id: './index.html',
  display: 'standalone', orientation: 'portrait-primary',
  background_color: '#F6F9FB', theme_color: '#042D59', categories: ['business', 'productivity', 'education'],
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Software para microempresas', url: './software.html', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
    { name: 'Pedir cotización', url: './contacto.html', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] },
  ],
}, null, 2));

const precache = ['./', ...PAGES.map(p => p.file), 'offline.html', 'css/bootstrap.min.css', 'css/style.css', 'js/bootstrap.bundle.min.js', 'js/app.js', 'js/i18n.js', 'js/auth.js', 'manifest.webmanifest', ...IMGS.map(n => 'img/' + n), 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'];
fs.writeFileSync(path.join(pwa, 'sw.js'), rd('src/sw.js').replace('__VERSION__', VERSION).replace('__PRECACHE__', JSON.stringify(precache)));

// ---------- Versión para el visor (una sola página, rutas con #) ----------
const noPwa = (h) => h.replace(/\s*<a [^>]*data-pwa-only>[^<]*<\/a>/g, '');
const sections = PAGES.map(p => `<main data-page="${p.id}"${p.id === 'inicio' ? '' : ' hidden'}>\n${noPwa(fix(CONTENT[p.id], true))}\n</main>`).join('\n');
fs.writeFileSync(path.join(OUT, 'artifact.html'), `<title>Juchari Digital</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="${FONTS}">
<style>
${bsCss}
${css}
${cssX}
</style>
${header(true, 'inicio')}
${sections}
${footer(true)}
${drawer(true)}
${toastBox}
${modals}
${Object.keys(APPFILE).map(id => `<script type="text/plain" id="appsrc-${id}">${Buffer.from(STAND[id], 'utf8').toString('base64')}</script>`).join('\n')}
${tabs(true, 'inicio')}
<script>
${bsJs}
</script>
<script>
${i18n}
</script>
<script>
${auth}
</script>
<script>
${js}
</script>
`);
console.log('built', fs.readdirSync(pwa).join(' '), (fs.statSync(path.join(OUT, 'artifact.html')).size / 1024) | 0, 'KB');
