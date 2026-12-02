/* Gestor Juchari: clientes, contactos, archivos y registros. Base propia: juchari-gestor. */
(function () {
  'use strict';
  const root = document.querySelector('.gx'); if (!root) return;
  const K = window.JDKit, esc = K.esc, say = K.say, money = K.money;
  const $ = (s) => document.querySelector(s), $$ = (s, c) => Array.from((c || root).querySelectorAll(s));
  const DB = K.open('juchari-gestor', ['clientes', 'contactos', 'archivos', 'registros']);
  const S = { cli: [], con: [], arc: [], reg: [], sort: 'empresa', dir: 1, q: '', est: '' };
  const MAXB = 3 * 1024 * 1024;
  const day = (d) => new Date(d).toLocaleDateString(JD_I18N.loc(), { day: 'numeric', month: 'short', year: 'numeric' });
  const kb = (n) => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
  const cname = (id) => { const c = S.cli.find((x) => x.id === id); return c ? c.empresa : '—'; };
  const ESTADO = { prospecto: 'Prospecto', activo: 'Activo', pausa: 'En pausa', inactivo: 'Inactivo' };
  const stamp = (e) => `<span class="gx-stamp ${e}">${ESTADO[e]}</span>`;
  const today = () => new Date().toISOString().slice(0, 10);

  /* ---------- datos de ejemplo (ficticios) ---------- */
  async function seed() {
    for (const s of ['clientes', 'contactos', 'archivos', 'registros']) await DB.clear(s);
    const d = (n) => new Date(Date.now() - n * 864e5).toISOString();
    const C = [
      ['Cerámica Tzintzun', 'Rosa Elena Pérez', 'Artesanías', 'activo', 1800, 'rosa@ejemplo.mx', '4431000001'],
      ['Panadería La Espiga', 'Mateo Cruz', 'Alimentos', 'activo', 2500, 'mateo@ejemplo.mx', '4431000002'],
      ['Taller Mecánico Zamora', 'Iván Soto', 'Servicios', 'prospecto', 0, 'ivan@ejemplo.mx', '4431000003'],
      ['Academia Idiomas Plus', 'Karla Mendoza', 'Educación', 'activo', 3200, 'karla@ejemplo.mx', '4431000004'],
      ['Tienda Don Beto', 'Alberto Núñez', 'Comercio', 'pausa', 900, 'beto@ejemplo.mx', '4431000005'],
      ['Consultorio Dental Sonrisa', 'Dra. Paola Ríos', 'Salud', 'inactivo', 0, 'paola@ejemplo.mx', '4431000006'],
    ];
    const ids = [];
    for (let i = 0; i < C.length; i++) { const c = C[i]; ids.push(await DB.put('clientes', { empresa: c[0], nombre: c[1], giro: c[2], estado: c[3], valor: c[4], correo: c[5], telefono: c[6], notas: '', creado: d(120 - i * 17) })); }
    const P = [[0, 'Rosa Elena Pérez', 'Propietaria'], [0, 'Luis Pérez', 'Ventas'], [1, 'Mateo Cruz', 'Dueño'], [1, 'Sofía Cruz', 'Administración'], [2, 'Iván Soto', 'Dueño'], [3, 'Karla Mendoza', 'Directora'], [4, 'Alberto Núñez', 'Dueño'], [5, 'Dra. Paola Ríos', 'Titular']];
    for (const p of P) await DB.put('contactos', { clienteId: ids[p[0]], nombre: p[1], puesto: p[2], correo: p[1].split(' ')[0].toLowerCase().replace(/[^a-z]/g, '') + '@ejemplo.mx', telefono: '44310' + String(Math.floor(Math.random() * 90000) + 10000) });
    const R = [[0, 'pago', 'Pago de mensualidad recibido.', 3], [1, 'llamada', 'Pidió agregar el menú de pasteles por encargo.', 5], [2, 'visita', 'Visita al taller para entender cómo llevan las citas.', 8], [3, 'correo', 'Se envió la cotización del sitio y la agenda en línea.', 12], [0, 'nota', 'Quiere fotos nuevas de las piezas de barro.', 15], [4, 'nota', 'Pausó el servicio por temporada baja.', 20], [1, 'pago', 'Pago de mensualidad recibido.', 33], [5, 'nota', 'Cerró el consultorio; se archiva.', 60]];
    for (const r of R) await DB.put('registros', { clienteId: ids[r[0]], tipo: r[1], texto: r[2], fecha: d(r[3]).slice(0, 10) });
    const txt = (t) => new Blob([t], { type: 'text/plain' });
    const A = [[0, 'Cotizacion-ejemplo.txt', 'Cotización de ejemplo para sitio web y catálogo.\nMontos ficticios.'], [3, 'Acuerdo-de-servicio-ejemplo.txt', 'Acuerdo de servicio de ejemplo. Documento ficticio.']];
    for (const a of A) { const b = txt(a[2]); await DB.put('archivos', { clienteId: ids[a[0]], nombre: a[1], tipo: 'text/plain', tam: b.size, blob: b, fecha: d(4) }); }
  }
  async function load() {
    let r = await Promise.all(['clientes', 'contactos', 'archivos', 'registros'].map((s) => DB.all(s).catch(() => [])));
    if (!r[0].length && !localStorage.getItem('jd-gx-init')) { try { localStorage.setItem('jd-gx-init', '1'); } catch (e) {} await seed(); r = await Promise.all(['clientes', 'contactos', 'archivos', 'registros'].map((s) => DB.all(s))); }
    [S.cli, S.con, S.arc, S.reg] = r; paintAll();
  }

  /* ---------- pestañas ---------- */
  function view(v) {
    $$('[data-gx-view]').forEach((s) => { s.hidden = s.dataset.gxView !== v; });
    $$('[data-gx-tab]').forEach((b) => { const on = b.dataset.gxTab === v; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    if (v === 'archivos') quota();
  }
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-gx-tab]'); if (t) { view(t.dataset.gxTab); scrollTo(0, 0); } });

  /* ---------- confirmación genérica ---------- */
  let okFn = null;
  function confirmBox(t, p, label, fn) { $('#gxCfT').textContent = t; $('#gxCfP').textContent = p; $('#gxCfOk').textContent = label; okFn = fn; K.modal('gxConfirm').show(); }
  $('#gxCfOk').addEventListener('click', async () => { K.modal('gxConfirm').hide(); if (okFn) { const f = okFn; okFn = null; await f(); } });

  /* ---------- validación al salir del campo ---------- */
  let quiet = false;
  const RULES = {
    gcEmpresa: (v) => (!v ? 'Escribe el nombre de la empresa o negocio.' : ''),
    gcNombre: (v) => (!v ? 'Escribe el nombre de la persona de contacto.' : ''),
    gcCorreo: (v) => (v && !/^\S+@\S+\.\S+$/.test(v) ? 'Usa un correo como nombre@dominio.com.' : ''),
    gcTel: (v) => (v && v.replace(/\D/g, '').length !== 10 ? 'El teléfono debe tener 10 dígitos.' : ''),
    gcValor: (v) => (v !== '' && (isNaN(+v) || +v < 0) ? 'Escribe un monto de 0 o más.' : ''),
    gkCli: (v) => (!v ? 'Elige un cliente.' : ''),
    gkNombre: (v) => (!v ? 'Escribe el nombre del contacto.' : ''),
    gkCorreo: (v) => (v && !/^\S+@\S+\.\S+$/.test(v) ? 'Usa un correo como nombre@dominio.com.' : ''),
    gkTel: (v) => (v && v.replace(/\D/g, '').length !== 10 ? 'El teléfono debe tener 10 dígitos.' : ''),
    gxLogCli: (v) => (!v ? 'Elige un cliente.' : ''),
    gxLogTxt: (v) => (!v ? 'Cuenta brevemente qué pasó.' : ''),
  };
  function check(id) { const el = document.getElementById(id), m = RULES[id](el.value.trim()), er = document.getElementById(id + 'Err'); el.classList.toggle('is-invalid', !!m); el.setAttribute('aria-invalid', !!m); if (er) er.textContent = m; return !m; }
  Object.keys(RULES).forEach((id) => { const el = document.getElementById(id); el.addEventListener('blur', () => { if (el.value.trim() || el.dataset.touched) check(id); el.dataset.touched = 1; }); el.addEventListener('focus', () => { if (!quiet && el.classList.contains('is-invalid')) { el.classList.remove('is-invalid'); const er = document.getElementById(id + 'Err'); if (er) er.textContent = ''; } }); });
  function submitCheck(ids) { let first = null; ids.forEach((id) => { if (!check(id) && !first) first = id; }); if (first) { quiet = true; document.getElementById(first).focus(); setTimeout(() => { quiet = false; }, 0); } return !first; }
  const clear = (ids) => ids.forEach((id) => { const el = document.getElementById(id); el.value = ''; el.classList.remove('is-invalid'); delete el.dataset.touched; const er = document.getElementById(id + 'Err'); if (er) er.textContent = ''; });

  /* ---------- clientes ---------- */
  function rowsCli() {
    const q = S.q.toLowerCase(); let a = S.cli.filter((c) => (!S.est || c.estado === S.est) && (!q || [c.empresa, c.nombre, c.correo].join(' ').toLowerCase().includes(q)));
    a.sort((x, y) => { const k = S.sort; let r = k === 'valor' ? x.valor - y.valor : String(x[k] || '').localeCompare(String(y[k] || ''), 'es'); return r * S.dir; }); return a;
  }
  function paintCli() {
    const a = rowsCli(); $('#gxCliSub').textContent = a.length + ' de ' + S.cli.length + ' clientes';
    $('#gxCli').innerHTML = a.length ? a.map((c) => `<tr><th scope="row"><b>${esc(c.empresa)}</b><small>${esc(c.nombre)}${c.correo ? ' · ' + esc(c.correo) : ''}</small></th><td>${esc(c.giro)}</td><td>${stamp(c.estado)}</td><td class="num mono">${money(c.valor)}</td><td class="mono">${day(c.creado)}</td><td class="acts"><button class="btn gx-btn ghost btn-sm" data-edit="${c.id}">Editar</button><button class="btn gx-btn danger btn-sm" data-del="${c.id}" aria-label="Eliminar ${esc(c.empresa)}">Eliminar</button></td></tr>`).join('') : `<tr><td colspan="6" class="gx-empty">${S.cli.length ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no hay clientes. Usa «+ Nuevo cliente» para dar de alta el primero.'}</td></tr>`;
    $$('#gxCli').length; document.querySelectorAll('.gx-table [data-sort]').forEach((b) => { const th = b.closest('th'), on = b.dataset.sort === S.sort; th.setAttribute('aria-sort', on ? (S.dir > 0 ? 'ascending' : 'descending') : 'none'); b.dataset.on = on ? (S.dir > 0 ? '▲' : '▼') : ''; });
  }
  $('#gxQ').addEventListener('input', (e) => { S.q = e.target.value.trim(); paintCli(); });
  $('#gxEst').addEventListener('change', (e) => { S.est = e.target.value; paintCli(); });
  document.querySelector('.gx-table thead').addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (!b) return; if (S.sort === b.dataset.sort) S.dir *= -1; else { S.sort = b.dataset.sort; S.dir = 1; } paintCli(); });
  let editCli = null;
  const CF = ['gcEmpresa', 'gcNombre', 'gcCorreo', 'gcTel', 'gcValor'];
  const FREE = { cli: 8, con: 12, arc: 4 };
  const limit = (k, n, what) => !JD_PLAN.isPro() && S[k].length >= n && !JD_PLAN.gate('El plan gratis permite ' + n + ' ' + what + '. Con Pro no hay límite.');
  function openCli(c) {
    if (!c && limit('cli', FREE.cli, 'clientes')) return;
    editCli = c || null; $('#gxCliT').textContent = c ? 'Editar cliente' : 'Nuevo cliente'; clear(CF);
    $('#gcEmpresa').value = c ? c.empresa : ''; $('#gcNombre').value = c ? c.nombre : ''; $('#gcCorreo').value = c ? c.correo || '' : ''; $('#gcTel').value = c ? c.telefono || '' : '';
    $('#gcGiro').value = c ? c.giro : 'Comercio'; $('#gcEstado').value = c ? c.estado : 'prospecto'; $('#gcValor').value = c ? c.valor : ''; $('#gcNotas').value = c ? c.notas || '' : ''; K.modal('gxCliModal').show();
  }
  $('#gxNewCli').addEventListener('click', () => openCli());
  $('#gxCli').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) openCli(S.cli.find((c) => c.id === +ed.dataset.edit));
    if (dl) { const c = S.cli.find((x) => x.id === +dl.dataset.del); confirmBox('Eliminar cliente', `Se eliminará «${c.empresa}» junto con sus contactos, archivos y registros. No se puede deshacer.`, 'Sí, eliminar', async () => { await removeCli(c.id); say('Cliente eliminado.'); }); }
  });
  async function removeCli(id) {
    await DB.del('clientes', id);
    for (const [k, st] of [['con', 'contactos'], ['arc', 'archivos'], ['reg', 'registros']]) for (const r of S[k].filter((x) => x.clienteId === id)) await DB.del(st, r.id);
    S.cli = S.cli.filter((c) => c.id !== id); S.con = S.con.filter((x) => x.clienteId !== id); S.arc = S.arc.filter((x) => x.clienteId !== id); S.reg = S.reg.filter((x) => x.clienteId !== id); paintAll();
  }
  $('#gxCliForm').addEventListener('submit', async (e) => {
    e.preventDefault(); if (!submitCheck(CF)) return;
    const row = Object.assign(editCli || { creado: new Date().toISOString() }, { empresa: $('#gcEmpresa').value.trim(), nombre: $('#gcNombre').value.trim(), correo: $('#gcCorreo').value.trim(), telefono: $('#gcTel').value.trim(), giro: $('#gcGiro').value, estado: $('#gcEstado').value, valor: +$('#gcValor').value || 0, notas: $('#gcNotas').value.trim() });
    try { row.id = await DB.put('clientes', row); } catch (x) { say('No se pudo guardar en este navegador.'); return; }
    if (!S.cli.includes(row)) S.cli.push(row); K.modal('gxCliModal').hide(); paintAll(); say(editCli ? 'Cambios guardados.' : 'Cliente «' + row.empresa + '» guardado.');
  });
  $('#gxCsv').addEventListener('click', () => {
    if (!JD_PLAN.gate('Exportar la lista de clientes a CSV es una función del plan Pro.')) return;
    const a = rowsCli(); if (!a.length) { say('No hay clientes para exportar.'); return; }
    const q = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const csv = '﻿' + [['Empresa', 'Contacto', 'Correo', 'Teléfono', 'Giro', 'Estado', 'Pago mensual', 'Alta']].concat(a.map((c) => [c.empresa, c.nombre, c.correo, c.telefono, c.giro, ESTADO[c.estado], c.valor, c.creado.slice(0, 10)])).map((r) => r.map(q).join(',')).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'clientes-juchari.csv');
  });
  function download(blob, name) {
    try { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); say('Descarga iniciada: ' + name + '. Si no aparece, tu visor bloquea descargas; en la app instalada sí funciona.'); } catch (e) { say('Este visor no permite descargas.'); }
  }

  /* ---------- contactos ---------- */
  function fillCli(sel, all, ph) { const el = $(sel), v = el.value; el.innerHTML = (ph ? `<option value="">${ph}</option>` : '') + S.cli.slice().sort((a, b) => a.empresa.localeCompare(b.empresa, 'es')).map((c) => `<option value="${c.id}">${esc(c.empresa)}</option>`).join(''); if ([...el.options].some((o) => o.value === v)) el.value = v; }
  function paintCon() {
    const q = $('#gxConQ').value.trim().toLowerCase(), f = $('#gxConCli').value;
    const a = S.con.filter((c) => (!f || c.clienteId === +f) && (!q || [c.nombre, c.puesto, c.correo].join(' ').toLowerCase().includes(q))).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
    $('#gxCon').innerHTML = a.length ? a.map((c) => `<tr><th scope="row"><b>${esc(c.nombre)}</b><small>${esc(c.puesto || '')}</small></th><td>${esc(cname(c.clienteId))}</td><td>${c.correo ? `<a href="mailto:${esc(c.correo)}">${esc(c.correo)}</a>` : '—'}</td><td class="mono">${esc(c.telefono || '—')}</td><td class="acts"><button class="btn gx-btn ghost btn-sm" data-cedit="${c.id}">Editar</button><button class="btn gx-btn danger btn-sm" data-cdel="${c.id}" aria-label="Eliminar a ${esc(c.nombre)}">Eliminar</button></td></tr>`).join('') : `<tr><td colspan="5" class="gx-empty">${S.con.length ? 'Ningún contacto coincide.' : 'Aún no hay contactos.'}</td></tr>`;
  }
  $('#gxConQ').addEventListener('input', paintCon); $('#gxConCli').addEventListener('change', paintCon);
  let editCon = null; const KF = ['gkCli', 'gkNombre', 'gkCorreo', 'gkTel'];
  function openCon(c) {
    if (!c && limit('con', FREE.con, 'contactos')) return;
    if (!S.cli.length) { say('Primero da de alta un cliente.'); return; }
    editCon = c || null; $('#gxConT').textContent = c ? 'Editar contacto' : 'Nuevo contacto'; clear(KF);
    const cl = $('#gkCli'); cl.innerHTML = '<option value="">Elige un cliente…</option>' + S.cli.map((x) => `<option value="${x.id}">${esc(x.empresa)}</option>`).join('');
    cl.value = c ? c.clienteId : ''; $('#gkNombre').value = c ? c.nombre : ''; $('#gkPuesto').value = c ? c.puesto || '' : ''; $('#gkCorreo').value = c ? c.correo || '' : ''; $('#gkTel').value = c ? c.telefono || '' : ''; K.modal('gxConModal').show();
  }
  $('#gxNewCon').addEventListener('click', () => openCon());
  $('#gxCon').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-cedit]'), dl = e.target.closest('[data-cdel]');
    if (ed) openCon(S.con.find((c) => c.id === +ed.dataset.cedit));
    if (dl) { const c = S.con.find((x) => x.id === +dl.dataset.cdel); confirmBox('Eliminar contacto', `Se eliminará a ${c.nombre}.`, 'Sí, eliminar', async () => { await DB.del('contactos', c.id); S.con = S.con.filter((x) => x.id !== c.id); paintAll(); say('Contacto eliminado.'); }); }
  });
  $('#gxConForm').addEventListener('submit', async (e) => {
    e.preventDefault(); if (!submitCheck(KF)) return;
    const row = Object.assign(editCon || {}, { clienteId: +$('#gkCli').value, nombre: $('#gkNombre').value.trim(), puesto: $('#gkPuesto').value.trim(), correo: $('#gkCorreo').value.trim(), telefono: $('#gkTel').value.trim() });
    row.id = await DB.put('contactos', row); if (!S.con.includes(row)) S.con.push(row); K.modal('gxConModal').hide(); paintAll(); say('Contacto guardado.');
  });

  /* ---------- archivos (Blob en IndexedDB) ---------- */
  function paintArc() {
    const a = S.arc.slice().sort((x, y) => y.fecha.localeCompare(x.fecha));
    $('#gxFiles').innerHTML = a.length ? a.map((f) => `<tr><th scope="row"><b>${esc(f.nombre)}</b><small>${esc(f.tipo || 'archivo')}</small></th><td>${esc(cname(f.clienteId))}</td><td class="num mono">${kb(f.tam)}</td><td class="mono">${day(f.fecha)}</td><td class="acts"><button class="btn gx-btn ghost btn-sm" data-fdl="${f.id}">Descargar</button><button class="btn gx-btn danger btn-sm" data-fdel="${f.id}" aria-label="Eliminar ${esc(f.nombre)}">Eliminar</button></td></tr>`).join('') : '<tr><td colspan="5" class="gx-empty">Aún no hay archivos. Elige uno arriba o arrástralo a esta página.</td></tr>';
  }
  async function addFiles(list) {
    if (limit('arc', FREE.arc, 'archivos')) return;
    const err = $('#gxFileErr'); err.textContent = ''; const bad = [];
    for (const f of Array.from(list)) {
      if (f.size > MAXB) { bad.push(f.name + ' (' + kb(f.size) + ')'); continue; }
      try { const row = { clienteId: +$('#gxFileCli').value || 0, nombre: f.name, tipo: f.type || 'archivo', tam: f.size, blob: f, fecha: new Date().toISOString() }; row.id = await DB.put('archivos', row); S.arc.push(row); } catch (x) { bad.push(f.name + ' (sin espacio)'); }
    }
    if (bad.length) err.textContent = 'No se guardó: ' + bad.join(', ') + '. El límite es 3 MB por archivo.'; else say('Archivo(s) guardado(s).');
    $('#gxFile').value = ''; paintAll(); quota();
  }
  $('#gxFile').addEventListener('change', (e) => addFiles(e.target.files));
  const drop = $('#gxDrop'); ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); })); ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { if (e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
  $('#gxFiles').addEventListener('click', (e) => {
    const d = e.target.closest('[data-fdl]'), x = e.target.closest('[data-fdel]');
    if (d) { const f = S.arc.find((a) => a.id === +d.dataset.fdl); download(f.blob, f.nombre); }
    if (x) { const f = S.arc.find((a) => a.id === +x.dataset.fdel); confirmBox('Eliminar archivo', `Se eliminará «${f.nombre}» de este dispositivo.`, 'Sí, eliminar', async () => { await DB.del('archivos', f.id); S.arc = S.arc.filter((a) => a.id !== f.id); paintAll(); quota(); say('Archivo eliminado.'); }); }
  });
  async function quota() {
    const t = $('#gxQuota'), bar = $('#gxQuotaBar'), pb = bar.parentNode;
    if (!navigator.storage || !navigator.storage.estimate) { t.textContent = 'Este navegador no informa el espacio.'; return; }
    try { const { usage, quota: q } = await navigator.storage.estimate(); const p = q ? Math.min(100, (usage / q) * 100) : 0; t.textContent = kb(usage || 0) + ' de ' + kb(q || 0); bar.style.width = Math.max(p, 1) + '%'; pb.setAttribute('aria-valuenow', Math.round(p)); } catch (e) { t.textContent = 'No se pudo leer el espacio.'; }
    if (navigator.storage.persisted) navigator.storage.persisted().then((ok) => { const b = $('#gxPersist'); b.disabled = false; b.textContent = ok ? 'Almacenamiento protegido' : 'Pedir que no se borre solo'; b.dataset.ok = ok ? 1 : ''; });
  }
  $('#gxPersist').addEventListener('click', async () => { if (!navigator.storage || !navigator.storage.persist) { say('Este navegador no permite pedir almacenamiento persistente.'); return; } const ok = await navigator.storage.persist(); say(ok ? 'Listo: el navegador protegerá estos datos.' : 'El navegador no lo concedió. Los datos siguen guardados, pero podrían borrarse si falta espacio.'); quota(); });

  /* ---------- registros ---------- */
  const ICO = { nota: 'Nota', llamada: 'Llamada', correo: 'Correo', visita: 'Visita', pago: 'Pago' };
  function paintReg() {
    const c = $('#gxLogFilCli').value, t = $('#gxLogFilTipo').value;
    const a = S.reg.filter((r) => (!c || r.clienteId === +c) && (!t || r.tipo === t)).sort((x, y) => y.fecha.localeCompare(x.fecha) || y.id - x.id);
    $('#gxLogs').innerHTML = a.length ? a.map((r) => logLi(r, true)).join('') : '<li class="gx-empty">No hay registros con ese filtro.</li>';
  }
  const logLi = (r, del) => `<li><span class="gx-kind ${r.tipo}">${ICO[r.tipo]}</span><div><b>${esc(cname(r.clienteId))}</b><p>${esc(r.texto)}</p><small class="mono">${day(r.fecha + 'T12:00')}</small></div>${del ? `<button class="btn gx-btn ghost btn-sm" data-rdel="${r.id}" aria-label="Eliminar registro">✕</button>` : ''}</li>`;
  $('#gxLogFilCli').addEventListener('change', paintReg); $('#gxLogFilTipo').addEventListener('change', paintReg);
  $('#gxLogs').addEventListener('click', async (e) => { const b = e.target.closest('[data-rdel]'); if (!b) return; await DB.del('registros', +b.dataset.rdel); S.reg = S.reg.filter((r) => r.id !== +b.dataset.rdel); paintAll(); say('Registro eliminado.'); });
  $('#gxLogForm').addEventListener('submit', async (e) => {
    e.preventDefault(); if (!submitCheck(['gxLogCli', 'gxLogTxt'])) return;
    const row = { clienteId: +$('#gxLogCli').value, tipo: $('#gxLogTipo').value, texto: $('#gxLogTxt').value.trim(), fecha: $('#gxLogFecha').value || today() };
    row.id = await DB.put('registros', row); S.reg.push(row); $('#gxLogTxt').value = ''; paintAll(); say('Registro agregado.');
  });

  /* ---------- resumen y ajustes ---------- */
  function paintSummary() {
    const act = S.cli.filter((c) => c.estado === 'activo'), mrr = act.reduce((t, c) => t + (c.valor || 0), 0), bytes = S.arc.reduce((t, f) => t + f.tam, 0), since = Date.now() - 30 * 864e5, recents = S.reg.filter((r) => new Date(r.fecha).getTime() >= since).length;
    $('#gxKpis').innerHTML = [['Clientes activos', act.length, 'de ' + S.cli.length + ' en total'], ['Ingreso mensual', money(mrr), 'de clientes activos'], ['Archivos', S.arc.length, kb(bytes) + ' guardados'], ['Registros, 30 días', recents, S.reg.length + ' en total']].map(([l, v, s]) => `<div class="gx-kpi"><span>${l}</span><b class="mono">${v}</b><small>${s}</small></div>`).join('');
    const max = Math.max(1, ...Object.keys(ESTADO).map((k) => S.cli.filter((c) => c.estado === k).length));
    $('#gxBars').innerHTML = Object.keys(ESTADO).map((k) => { const n = S.cli.filter((c) => c.estado === k).length; return `<div class="gx-bar"><span>${ESTADO[k]}</span><div class="gx-track" role="img" aria-label="${ESTADO[k]}: ${n}"><i class="${k}" style="width:${(n / max) * 100}%"></i></div><b class="mono">${n}</b></div>`; }).join('');
    const r = S.reg.slice().sort((x, y) => y.fecha.localeCompare(x.fecha) || y.id - x.id).slice(0, 5); $('#gxRecent').innerHTML = r.length ? r.map((x) => logLi(x, false)).join('') : '<li class="gx-empty">Aún no hay registros.</li>';
  }
  $('#gxSeed').addEventListener('click', () => confirmBox('Restaurar ejemplos', 'Se reemplazará todo lo que hay por los datos de ejemplo.', 'Sí, restaurar', async () => { await seed(); await load(); say('Datos de ejemplo restaurados.'); }));
  $('#gxWipe').addEventListener('click', () => confirmBox('Borrar todo', 'Se eliminarán clientes, contactos, archivos y registros de este dispositivo. No se puede deshacer.', 'Sí, borrar todo', async () => { for (const s of ['clientes', 'contactos', 'archivos', 'registros']) await DB.clear(s); S.cli = []; S.con = []; S.arc = []; S.reg = []; paintAll(); quota(); say('Todo borrado.'); }));

  function paintAll() {
    fillCli('#gxConCli', 1, 'Todos los clientes'); fillCli('#gxFileCli', 1, 'Sin cliente'); fillCli('#gxLogCli', 1, 'Elige un cliente…'); fillCli('#gxLogFilCli', 1, 'Todos los clientes');
    paintCli(); paintCon(); paintArc(); paintReg(); paintSummary();
    [['clientes', S.cli], ['contactos', S.con], ['archivos', S.arc], ['registros', S.reg]].forEach(([k, a]) => { const n = document.querySelector(`[data-gx-n="${k}"]`); if (n) n.textContent = a.length; });
  }
  $('#gxLogFecha').value = today(); view('resumen');
  JD_PLAN.init({ key: 'jd-plan-gestor', name: 'Gestor Juchari', host: '.gx-top', cls: 'gx-modal', dark: false, btn: 'gx-btn ghost', btnMain: 'gx-btn',
    free: ['Hasta ' + FREE.cli + ' clientes', 'Hasta ' + FREE.con + ' contactos', 'Hasta ' + FREE.arc + ' archivos', 'Registros de actividad'],
    pro: ['Clientes, contactos y archivos sin límite', 'Exportar clientes a CSV', 'Todo lo del plan gratis'] });
  document.addEventListener('jd:plan', () => document.querySelectorAll('[data-pro-lock]').forEach((e) => { e.hidden = JD_PLAN.isPro(); }));
  load();
})();
