// Ilustraciones vectoriales propias (sin personas), tematizadas con las variables de color del sitio.
const svg = (label, inner) => `<svg class="scene" viewBox="0 0 640 360" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect class="s-bg" width="640" height="360"/><path class="s-tri1" d="M0 360 0 250 90 360Z"/><path class="s-tri2" d="M640 0 640 110 550 0Z"/>${inner}</svg>`;
const r = (x, y, w, h, c, rx = 8) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const t = (x, y, s, c = 's-txt', sz = 15, w = 600, a = 'start') => `<text class="${c}" x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" text-anchor="${a}">${s}</text>`;
const lines = (x, y, n, w, gap = 12) => Array.from({ length: n }, (_, i) => r(x, y + i * gap, i === n - 1 ? w * .6 : w, 5, 's-line', 3)).join('');
const win = (x, y, w, h, inner) => `${r(x, y, w, h, 's-card', 12)}${r(x, y, w, 26, 's-bar', 12)}<rect class="s-bar" x="${x}" y="${y + 14}" width="${w}" height="12"/><circle class="s-orange" cx="${x + 16}" cy="${y + 13}" r="4"/><circle class="s-green" cx="${x + 30}" cy="${y + 13}" r="4"/><circle class="s-teal" cx="${x + 44}" cy="${y + 13}" r="4"/>${inner}`;
const phone = (x, y, w, h, inner) => `${r(x, y, w, h, 's-ink', 22)}${r(x + 6, y + 8, w - 12, h - 16, 's-card', 16)}${r(x + w / 2 - 18, y + 12, 36, 5, 's-ink', 3)}${inner}`;
const check = (x, y, c = 's-green') => `<circle class="${c}" cx="${x}" cy="${y}" r="11"/><path d="M${x - 5} ${y}l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SCENES = {
  site: () => svg('Sitio web de un negocio visto en computadora y teléfono', `
    ${win(70, 60, 360, 240, `${r(90, 96, 140, 12, 's-ink', 4)}${lines(90, 120, 3, 150)}${r(90, 164, 86, 24, 's-teal', 12)}${r(250, 96, 160, 100, 's-orange', 10)}<path class="s-card" d="M250 196 330 130 410 196Z" opacity=".35"/>${[0, 1, 2].map(i => r(90 + i * 108, 212, 96, 70, 's-bar', 8) + r(100 + i * 108, 224, 50, 6, 's-ink', 3) + r(100 + i * 108, 238, 70, 5, 's-line', 3)).join('')}`)}
    ${phone(450, 80, 120, 220, `${r(466, 112, 88, 10, 's-ink', 4)}${r(466, 130, 88, 56, 's-orange', 8)}${r(466, 196, 40, 40, 's-bar', 6)}${r(512, 196, 42, 40, 's-bar', 6)}${r(466, 246, 88, 22, 's-green', 11)}`)}`),
  catalog: () => svg('Catálogo de productos y pedido en un teléfono', `
    ${phone(110, 38, 150, 290, `${r(126, 70, 118, 10, 's-ink', 4)}${[0, 1, 2, 3].map(i => { const x = 126 + (i % 2) * 62, y = 92 + Math.floor(i / 2) * 92; return r(x, y, 56, 56, ['s-teal', 's-orange', 's-green', 's-teal'][i], 8) + r(x, y + 62, 40, 5, 's-ink', 3) + r(x, y + 72, 26, 5, 's-line', 3); }).join('')}`)}
    ${r(310, 70, 230, 220, 's-card', 14)}${t(330, 102, 'Tu pedido', 's-txt', 17, 700)}
    ${[0, 1, 2].map(i => r(330, 120 + i * 34, 34, 26, ['s-teal', 's-orange', 's-green'][i], 6) + r(374, 126 + i * 34, 90, 6, 's-ink', 3) + r(374, 138 + i * 34, 50, 5, 's-line', 3) + t(520, 138 + i * 34, '$' + [85, 120, 60][i], 's-txt', 14, 700, 'end')).join('')}
    ${r(330, 232, 190, 38, 's-green', 10)}${t(425, 257, 'Enviar pedido', 's-wht', 15, 700, 'middle')}`),
  store: () => svg('Tienda en línea con carrito y cobro', `
    ${win(60, 54, 400, 252, `${r(80, 88, 100, 10, 's-ink', 4)}${r(380, 84, 60, 18, 's-teal', 9)}${[0, 1, 2, 3].map(i => { const x = 80 + i * 92; return r(x, 118, 82, 90, 's-bar', 8) + r(x + 8, 126, 66, 52, ['s-orange', 's-teal', 's-green', 's-orange'][i], 6) + r(x + 8, 186, 44, 5, 's-ink', 3) + t(x + 8, 202, '$' + [95, 140, 70, 210][i], 's-txt', 12, 700); }).join('')}${r(80, 224, 360, 62, 's-bar', 8)}${lines(94, 238, 3, 200, 12)}${r(330, 240, 96, 30, 's-green', 15)}${t(378, 260, 'Pagar', 's-wht', 14, 700, 'middle')}`)}
    ${r(490, 100, 100, 64, 's-navy', 10)}${r(490, 118, 100, 12, 's-orange', 0)}${r(502, 142, 40, 6, 's-wht', 3)}
    <circle class="s-green" cx="540" cy="238" r="42"/><path d="M522 224h6l5 22h24l5-16h-33" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="536" cy="258" r="4" fill="#fff"/><circle cx="558" cy="258" r="4" fill="#fff"/>`),
  marketing: () => svg('Publicaciones en redes y gráfica de crecimiento', `
    ${[0, 1, 2].map(i => { const x = 56 + i * 118, y = 60 + (i === 1 ? 24 : 0); return r(x, y, 104, 150, 's-card', 12) + r(x + 8, y + 8, 88, 78, ['s-teal', 's-orange', 's-green'][i], 8) + `<circle class="s-card" cx="${x + 52}" cy="${y + 47}" r="${14 + i * 3}" opacity=".6"/>` + lines(x + 8, y + 98, 3, 80, 11) + `<path class="s-orange" d="M${x + 14} ${y + 136}l5-5a4 4 0 0 1 6 0 4 4 0 0 1 6 0l5 5-8 8z"/>`; }).join('')}
    ${r(56, 236, 340, 80, 's-card', 12)}${t(72, 260, 'Mensajes por semana', 's-txt', 13, 700)}
    ${r(420, 56, 170, 260, 's-card', 14)}${t(436, 84, 'Crecimiento', 's-txt', 14, 700)}
    <polyline points="440,260 476,238 508,246 544,196 574,150" fill="none" stroke="var(--teal)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${[[440, 260], [476, 238], [508, 246], [544, 196]].map(p => `<circle class="s-card" cx="${p[0]}" cy="${p[1]}" r="6" stroke="var(--teal)" stroke-width="3"/>`).join('')}<circle class="s-orange" cx="574" cy="150" r="9"/>
    <path class="s-line" d="M72 300h300" stroke="var(--line)"/><polyline points="76,296 120,288 170,292 220,274 270,280 330,252 372,240" fill="none" stroke="var(--green)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
  training: () => svg('Tableta con instrucciones paso a paso', `
    ${r(110, 44, 300, 272, 's-ink', 24)}${r(122, 56, 276, 248, 's-card', 16)}${t(140, 90, 'Paso a paso', 's-txt', 20, 800)}
    ${[0, 1, 2].map(i => `${check(158, 132 + i * 52, ['s-green', 's-green', 's-teal'][i])}${r(184, 122 + i * 52, 150 + (i === 1 ? 20 : 0), 8, 's-ink', 4)}${r(184, 138 + i * 52, 100, 6, 's-line', 3)}`).join('')}
    ${r(140, 272, 120, 22, 's-orange', 11)}
    ${r(440, 90, 150, 70, 's-card', 16)}<path class="s-card" d="M470 160l-8 20 28-20z"/>${t(515, 120, '¡Tú puedes!', 's-txt', 15, 800, 'middle')}${r(470, 132, 90, 5, 's-line', 3)}
    <circle cx="520" cy="250" r="46" fill="none" stroke="var(--teal)" stroke-width="10"/><path d="M553 283l32 32" stroke="var(--teal)" stroke-width="12" stroke-linecap="round"/><circle class="s-card" cx="520" cy="250" r="34"/>${t(520, 258, 'Aa', 's-txt', 24, 800, 'middle')}`),
  workshop: () => svg('Pizarrón de un taller con tres temas y escudo de seguridad', `
    ${r(60, 50, 520, 210, 's-card', 14)}${t(84, 86, 'Taller de tecnología básica', 's-txt', 20, 800)}
    ${['Teléfono', 'Correo', 'Seguridad'].map((n, i) => { const x = 84 + i * 164; return r(x, 106, 150, 130, 's-bar', 10) + r(x + 12, 118, 34, 34, ['s-teal', 's-orange', 's-green'][i], 8) + t(x + 12, 176, n, 's-txt', 15, 700) + lines(x + 12, 188, 3, 120, 11); }).join('')}
    ${r(60, 280, 520, 44, 's-bar', 10)}${[0, 1, 2, 3, 4, 5].map(i => `<circle class="${['s-teal', 's-orange', 's-green', 's-teal', 's-orange', 's-green'][i]}" cx="${96 + i * 40}" cy="302" r="12"/>`).join('')}${t(560, 308, 'Grupos pequeños', 's-txt', 13, 700, 'end')}`),
  implement: () => svg('Herramientas ya existentes conectadas en un solo negocio', `
    <circle class="s-navy" cx="320" cy="180" r="62"/><circle class="s-teal" cx="320" cy="180" r="50" opacity=".25"/>${t(320, 196, 'J', 's-wht', 54, 800, 'middle')}
    ${[['Caja', 90, 70, 's-teal'], ['Inventario', 90, 230, 's-orange'], ['Facturas', 500, 70, 's-green'], ['Nube', 500, 230, 's-teal'], ['Agenda', 295, 296, 's-orange']].map(([n, x, y, c]) => `<line x1="320" y1="180" x2="${x + 50}" y2="${y + 28}" stroke="var(--line)" stroke-width="3" stroke-dasharray="6 6"/>${r(x, y, 100, 56, 's-card', 12)}${r(x + 10, y + 12, 22, 22, c, 6)}${t(x + 40, y + 28, n, 's-txt', 13, 700)}${r(x + 10, y + 40, 70, 5, 's-line', 3)}${check(x + 92, y + 6, 's-green')}`).join('')}
    ${[['Caja', 90, 70, 's-teal']].length ? '' : ''}`),
  calendar: () => svg('Agenda de citas con horarios disponibles', `
    ${r(60, 50, 340, 260, 's-card', 14)}${t(80, 84, 'Noviembre', 's-txt', 20, 800)}
    ${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => t(96 + i * 44, 112, d, 's-mut', 12, 700, 'middle')).join('')}
    ${Array.from({ length: 28 }, (_, i) => { const x = 96 + (i % 7) * 44, y = 134 + Math.floor(i / 7) * 42; const on = [3, 9, 10, 16, 22].includes(i), full = [4, 11, 17].includes(i); return `<circle class="${on ? 's-teal' : full ? 's-orange' : 's-bar'}" cx="${x}" cy="${y}" r="15"/>${t(x, y + 5, i + 1, on || full ? 's-wht' : 's-txt', 12, 700, 'middle')}`; }).join('')}
    ${r(430, 50, 160, 260, 's-card', 14)}${t(446, 84, 'Hoy', 's-txt', 17, 800)}
    ${[['9:00', 's-teal'], ['11:30', 's-green'], ['16:00', 's-orange']].map(([h, c], i) => r(446, 100 + i * 64, 128, 52, 's-bar', 10) + r(446, 100 + i * 64, 6, 52, c, 3) + t(462, 124 + i * 64, h, 's-txt', 14, 800) + r(462, 134 + i * 64, 80, 5, 's-line', 3)).join('')}
    ${r(446, 280, 128, 22, 's-green', 11)}`),
  inventory: () => svg('Existencias con aviso de producto por agotarse', `
    ${r(60, 50, 360, 260, 's-card', 14)}${t(80, 84, 'Existencias', 's-txt', 20, 800)}
    ${[['Harina', 86, 's-teal'], ['Azúcar', 62, 's-green'], ['Aceite', 22, 's-orange'], ['Sal', 74, 's-teal']].map(([n, v, c], i) => t(80, 130 + i * 44, n, 's-txt', 14, 700) + r(160, 117 + i * 44, 230, 14, 's-bar', 7) + r(160, 117 + i * 44, 230 * v / 100, 14, c, 7)).join('')}
    ${r(450, 60, 140, 100, 's-orange', 14)}${t(520, 100, '¡Poco stock!', 's-wht', 16, 800, 'middle')}${t(520, 128, 'Aceite · 3 pzas', 's-wht', 13, 600, 'middle')}
    ${r(450, 180, 140, 130, 's-card', 14)}${t(520, 214, '128', 's-txt', 40, 800, 'middle')}${t(520, 240, 'productos', 's-mut', 13, 600, 'middle')}${r(470, 262, 100, 26, 's-teal', 13)}`),
  dashboard: () => svg('Tablero con ventas del mes', `
    ${[['Ventas', '$48,200', 's-teal'], ['Pedidos', '137', 's-green'], ['Clientes', '64', 's-orange']].map(([n, v, c], i) => r(60 + i * 184, 50, 168, 84, 's-card', 12) + r(60 + i * 184, 50, 168, 6, c, 3) + t(76 + i * 184, 82, n, 's-mut', 13, 700) + t(76 + i * 184, 116, v, 's-txt', 26, 800)).join('')}
    ${r(60, 152, 368, 160, 's-card', 12)}${[40, 62, 48, 90, 74, 110, 96].map((h, i) => r(86 + i * 48, 292 - h, 28, h, i === 5 ? 's-orange' : 's-teal', 5)).join('')}
    ${r(448, 152, 144, 160, 's-card', 12)}<circle cx="520" cy="232" r="46" fill="none" stroke="var(--line)" stroke-width="16"/><circle cx="520" cy="232" r="46" fill="none" stroke="var(--green)" stroke-width="16" stroke-dasharray="190 300" transform="rotate(-90 520 232)" stroke-linecap="round"/>${t(520, 238, '66%', 's-txt', 20, 800, 'middle')}`),
  modules: () => svg('Módulos de software que se construyen por etapas', `
    ${[['Catálogo', 70, 220, 's-teal'], ['Pedidos', 190, 190, 's-green'], ['Inventario', 310, 160, 's-orange'], ['Reportes', 430, 130, 's-teal']].map(([n, x, y, c], i) => r(x, y, 110, 90 + (i * 0), c, 12) + t(x + 55, y + 50, n, 's-wht', 15, 800, 'middle') + check(x + 96, y + 10)).join('')}
    ${r(70, 322, 470, 10, 's-bar', 5)}${r(70, 322, 310, 10, 's-green', 5)}${t(70, 62, 'Por etapas, con tu revisión', 's-txt', 22, 800)}${t(70, 90, 'Cada módulo se prueba antes de pasar al siguiente.', 's-mut', 14, 600)}
    <path d="M540 120l30 0m-12-12l12 12-12 12" fill="none" stroke="var(--orange)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
};
export const scene = (k) => SCENES[k]();
