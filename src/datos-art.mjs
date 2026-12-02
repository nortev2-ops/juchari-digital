// Gráficas e ilustraciones vectoriales de la página "Datos".
// Todas las proporciones se calculan aquí a partir de las cifras verificadas (DATA); nada se dibuja "a ojo".
// Colores: variables CSS del sitio (modo claro y oscuro) mediante las clases de src/datos.css y src/style.css.

export const DATA = {
  // ENDUTIH: usuarios de internet, población de 6 años y más (%)
  internetSerie: [[2015, 57.4], [2016, 59.4], [2017, 63.7], [2018, 65.5], [2019, 69.6], [2020, 71.5], [2021, 75.6], [2022, 78.6], [2023, 81.2], [2024, 83.1], [2025, 86.1]],
  internet2025: 86.1,
  // Censos Económicos 2024 (datos de 2023), sector privado y paraestatal
  mich: { unidades: 260631, internet: 56725 },
  nac: { unidades: 5468180, internet: 1444950 },
  // EAP Mipymes (INEGI, 2025), 2023, % de unidades económicas por tamaño
  tamanos: [['Micro', 23.5, 4.4], ['Pequeñas', 82.1, 27.9], ['Medianas', 90.9, 33.4], ['Grandes', 93.1, 32.9]],
  moreliaUnidades: 18.0, moreliaPersonal: 24.1,
};
export const pct = (a, b) => Math.round((a / b) * 1000) / 10;
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

let uid = 0;
const svgWrap = (cls, vb, label, desc, inner) => {
  const id = `da${++uid}`;
  return `<svg class="${cls}" viewBox="${vb}" role="img" aria-labelledby="${id}t ${id}d" xmlns="http://www.w3.org/2000/svg"><title id="${id}t">${label}</title><desc id="${id}d">${desc}</desc>${inner}</svg>`;
};

// ---------- Piezas HTML reutilizables ----------
export const srcTag = (txt) => `<span class="src">${txt}</span>`;
export const stat = (n, label, src, cls = '') => `<div class="col"><article class="card h-100 dstat reveal ${cls}"><div class="card-body d-grid gap-2 align-content-start"><b class="n">${n}</b><p class="m-0">${label}</p>${srcTag(src)}</div></article></div>`;
export const fig = (svg, title, caption, src) => `<figure class="dfig reveal"><figcaption class="dfig-t"><b>${title}</b>${caption ? `<span>${caption}</span>` : ''}</figcaption>${svg}<p class="dfig-s">${srcTag(src)}</p></figure>`;

// ---------- Gráfica de línea: usuarios de internet 2015-2025 ----------
export function lineChart() {
  const s = DATA.internetSerie, W = 480, H = 270, L = 44, R = 22, T = 30, B = 40;
  const x = (i) => L + (i * (W - L - R)) / (s.length - 1);
  const y = (v) => T + (1 - v / 100) * (H - T - B);
  const grid = [0, 25, 50, 75, 100].map(v => `<line class="c-grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="c-lbl" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('');
  const pts = s.map(([, v], i) => `${f1(x(i))},${f1(y(v))}`).join(' ');
  const area = `${f1(x(0))},${y(0)} ${pts} ${f1(x(s.length - 1))},${y(0)}`;
  const years = s.map(([a], i) => (a % 2 === 1 ? `<text class="c-lbl" x="${x(i)}" y="${H - 14}" text-anchor="middle">${a}</text>` : '')).join('');
  const dots = s.map(([, v], i) => `<circle class="c-dot${i === s.length - 1 ? ' last' : ''}" cx="${x(i)}" cy="${y(v)}" r="${i === s.length - 1 ? 6 : 4}"/>`).join('');
  const lab = (i, dy, anchor) => `<text class="c-val" x="${x(i)}" y="${y(s[i][1]) + dy}" text-anchor="${anchor}">${f1(s[i][1])}%</text>`;
  const desc = `Línea que sube de ${f1(s[0][1])} por ciento en ${s[0][0]} a ${f1(s[s.length - 1][1])} por ciento en ${s[s.length - 1][0]}. Valores: ` + s.map(([a, v]) => `${a}, ${f1(v)}`).join('; ') + '.';
  return svgWrap('dchart', `0 0 ${W} ${H}`, 'Porcentaje de personas de 6 años y más que usan internet en México, 2015 a 2025', desc,
    `${grid}<polygon class="c-area" points="${area}"/><polyline class="c-line" points="${pts}"/>${dots}${years}${lab(0, -12, 'start')}${lab(s.length - 1, -14, 'end')}`);
}

// ---------- Anillo: porción de usuarios ----------
export function donut(v, centerLabel, label, desc) {
  const r = 70, c = 2 * Math.PI * r, on = (v / 100) * c;
  return svgWrap('dchart donut', '0 0 200 200', label, desc,
    `<circle class="c-ring" cx="100" cy="100" r="${r}"/><circle class="c-arc" cx="100" cy="100" r="${r}" stroke-dasharray="${f1(on)} ${f1(c - on)}" transform="rotate(-90 100 100)"/><text class="c-big" x="100" y="108" text-anchor="middle">${centerLabel}</text><text class="c-lbl" x="100" y="132" text-anchor="middle" style="font-size:11px">usan internet</text>`);
}

// ---------- Pictograma: "de cada 10…" con relleno parcial calculado ----------
const ICON = {
  person: (x, y, cls, clip) => `<g class="${cls}"${clip ? ` clip-path="url(#${clip})"` : ''}><circle cx="${x + 14}" cy="${y + 9}" r="8"/><path d="M${x + 2} ${y + 38}v-8a12 12 0 0 1 12-12 12 12 0 0 1 12 12v8z"/></g>`,
  shop: (x, y, cls, clip) => `<g class="${cls}"${clip ? ` clip-path="url(#${clip})"` : ''}><path d="M${x + 1} ${y + 14}l4-12h18l4 12z"/><rect x="${x + 3}" y="${y + 17}" width="22" height="21" rx="2"/></g>`,
};
export function pictogram(kind, v, label, desc) {
  const id = `pg${++uid}`, W = 420, cell = 40, per = 10;
  const defs = [], cells = [];
  for (let i = 0; i < per; i++) {
    const fill = Math.max(0, Math.min(1, (v / 100) * per - i)); // fracción del ícono que se llena
    const x = 4 + i * cell, y = 6;
    cells.push(ICON[kind](x, y, 'p-off'));
    if (fill > 0) {
      defs.push(`<clipPath id="${id}-${i}"><rect x="${x}" y="${y - 2}" width="${f1(28 * fill)}" height="48"/></clipPath>`);
      cells.push(ICON[kind](x, y, 'p-on', `${id}-${i}`));
    }
  }
  return svgWrap('dchart picto', `0 0 ${W} 52`, label, desc, `<defs>${defs.join('')}</defs>${cells.join('')}`);
}

// ---------- Barras agrupadas: uso de internet y ventas por internet, por tamaño ----------
export function groupedBars() {
  const d = DATA.tamanos, W = 480, H = 300, L = 40, R = 12, T = 44, B = 40;
  const plot = H - T - B, gw = (W - L - R) / d.length, bw = gw * 0.34;
  const y = (v) => T + (1 - v / 100) * plot;
  const grid = [0, 25, 50, 75, 100].map(v => `<line class="c-grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="c-lbl" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('');
  const bars = d.map(([n, a, b], i) => {
    const gx = L + i * gw + gw * 0.12;
    return `<rect class="c-teal" x="${f1(gx)}" y="${f1(y(a))}" width="${f1(bw)}" height="${f1(y(0) - y(a))}" rx="3"/><text class="c-val" x="${f1(gx + bw / 2)}" y="${f1(y(a) - 6)}" text-anchor="middle">${f1(a)}</text>`
      + `<rect class="c-orange" x="${f1(gx + bw + 4)}" y="${f1(y(b))}" width="${f1(bw)}" height="${f1(y(0) - y(b))}" rx="3"/><text class="c-val" x="${f1(gx + bw * 1.5 + 4)}" y="${f1(y(b) - 6)}" text-anchor="middle">${f1(b)}</text>`
      + `<text class="c-lbl x" x="${f1(gx + bw + 2)}" y="${H - 16}" text-anchor="middle">${n}</text>`;
  }).join('');
  const legend = `<rect class="c-teal" x="${L}" y="10" width="14" height="14" rx="3"/><text class="c-lbl" x="${L + 20}" y="22">Usó internet</text><rect class="c-orange" x="${L + 150}" y="10" width="14" height="14" rx="3"/><text class="c-lbl" x="${L + 170}" y="22">Vendió por internet</text>`;
  const desc = 'Porcentaje de unidades económicas, por tamaño, que usaron internet y que vendieron por internet: ' + d.map(([n, a, b]) => `${n}, ${f1(a)} y ${f1(b)}`).join('; ') + '.';
  return svgWrap('dchart', `0 0 ${W} ${H}`, 'Uso de internet y ventas por internet según el tamaño del negocio, México, 2023', desc, `${legend}${grid}${bars}`);
}

// ---------- Cuadrícula de 100 cuadros (cada uno ≈ 1%) ----------
export function waffle(v, label, desc, cls = 'c-teal') {
  const n = Math.round(v), cell = 22, gap = 3;
  const sq = Array.from({ length: 100 }, (_, i) => {
    const col = i % 10, row = 9 - Math.floor(i / 10); // se llena de abajo hacia arriba
    return `<rect class="${i < n ? cls : 'w-off'}" x="${col * (cell + gap)}" y="${row * (cell + gap)}" width="${cell}" height="${cell}" rx="3"/>`;
  }).join('');
  const S = 10 * (cell + gap) - gap;
  return svgWrap('dchart waffle', `0 0 ${S} ${S}`, label, desc, sq);
}

// ---------- Esquema de Michoacán (ilustrativo, sin exactitud cartográfica) ----------
export function michoacanSchema() {
  const poly = '60,84 150,44 240,56 318,38 410,92 392,146 330,176 282,236 196,252 120,226 138,166 66,128';
  return svgWrap('dchart schema', '0 0 480 290', 'Esquema ilustrativo de Michoacán con la ubicación aproximada de Morelia',
    'Silueta simplificada y sin escala del estado de Michoacán. Un punto marca de manera aproximada la ciudad de Morelia. No es un mapa.',
    `<polygon class="m-shape" points="${poly}"/>
     <path class="m-coast" d="M120 226C150 262 230 272 282 236" />
     <circle class="m-halo" cx="262" cy="104" r="22"/><circle class="m-pin" cx="262" cy="104" r="9"/>
     <text class="c-val" x="262" y="72" text-anchor="middle">Morelia</text>
     <text class="c-lbl" x="240" y="278" text-anchor="middle">Esquema ilustrativo, sin escala ni exactitud de mapa</text>`);
}

// ---------- Ilustración: negocio local conectado ----------
export function businessScene() {
  const r = (x, y, w, h, c, rx = 8) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  const stripes = Array.from({ length: 6 }, (_, i) => `<path class="${i % 2 ? 's-card' : 's-orange'}" d="M${100 + i * 50} 120h50l-6 40h-38z"/>`).join('');
  return `<svg class="scene" viewBox="0 0 640 360" role="img" aria-labelledby="bsT bsD" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><title id="bsT">Un negocio local conectado a internet</title><desc id="bsD">Ilustración de una tienda con toldo naranja que se comunica con un teléfono, un carrito de compras, una ubicación en el mapa y una señal de internet.</desc>
    <rect class="s-bg" width="640" height="360"/><path class="s-tri1" d="M0 360 0 250 90 360Z"/><path class="s-tri2" d="M640 0 640 110 550 0Z"/>
    <rect class="s-line" x="40" y="318" width="560" height="6" rx="3"/>
    ${r(100, 160, 300, 158, 's-card', 6)}${stripes}${r(100, 108, 300, 16, 's-navy', 4)}
    ${r(130, 190, 110, 82, 's-bar', 6)}${r(140, 200, 40, 40, 's-teal', 6)}${r(188, 200, 42, 16, 's-orange', 4)}${r(188, 222, 30, 8, 's-line', 4)}${r(140, 250, 90, 8, 's-line', 4)}
    ${r(280, 190, 90, 128, 's-navy', 6)}<circle class="s-orange" cx="354" cy="256" r="5"/>
    ${r(142, 128, 216, 24, 's-card', 6)}<text class="s-txt" x="250" y="145" font-size="14" font-weight="800" text-anchor="middle">Tu negocio en Morelia</text>
    <g>${r(430, 150, 110, 170, 's-ink', 18)}${r(437, 160, 96, 150, 's-card', 12)}
      ${r(447, 176, 76, 30, 's-teal', 10)}<path class="s-teal" d="M455 206l-4 12 14-8z"/>
      ${r(459, 220, 64, 26, 's-bar', 10)}${r(447, 256, 76, 22, 's-green', 10)}${r(447, 284, 50, 14, 's-line', 7)}</g>
    <g transform="translate(470 96)">${[24, 42, 60].map(rr => `<path d="M${-rr} 0a${rr} ${rr} 0 0 1 ${rr * 2} 0" fill="none" stroke="var(--teal)" stroke-width="5" stroke-linecap="round" opacity="${1 - rr / 100}" transform="translate(0 -${rr * 0.1})"/>`).join('')}<circle class="s-teal" cx="0" cy="8" r="6"/></g>
    <g transform="translate(560 262)"><circle class="s-green" r="30"/><path d="M-14 -10h6l5 18h18l4-12h-26" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-2" cy="16" r="3.2" fill="#fff"/><circle cx="14" cy="16" r="3.2" fill="#fff"/></g>
    <g transform="translate(60 64)"><path class="s-orange" d="M0 -30a24 24 0 0 1 24 24c0 18-24 44-24 44s-24-26-24-44a24 24 0 0 1 24-24z"/><circle class="s-card" cx="0" cy="-6" r="9"/></g>
  </svg>`;
}
