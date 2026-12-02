(function () {
  'use strict';
  var SPA = !!document.querySelector('[data-page]');
  var root = document.documentElement;
  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* tema */
  var saved = store('jd-theme');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  var tbtn = $('#themeBtn');
  function isDark() { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function paintTheme() { root.setAttribute('data-bs-theme', isDark() ? 'dark' : 'light'); if (tbtn) { tbtn.textContent = isDark() ? '☀' : '☾'; tbtn.setAttribute('aria-label', isDark() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'); } }
  if (tbtn) tbtn.addEventListener('click', function () { var n = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', n); store('jd-theme', n); paintTheme(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintTheme);
  paintTheme();

  /* conexión */
  var st = $('#status');
  function paintNet() { if (!st) return; var on = navigator.onLine; st.dataset.state = on ? 'online' : 'offline'; st.textContent = on ? 'En línea' : 'Sin conexión'; }
  addEventListener('online', paintNet); addEventListener('offline', paintNet); paintNet();

  /* contadores */
  function countUp() {
    if (REDUCED) return;
    $$('[data-count]').forEach(function (el) {
      if (el.offsetParent === null) return;
      var to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, suf = el.dataset.suffix || '', t0 = performance.now();
      (function tick(t) { var k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + suf; if (k < 1) requestAnimationFrame(tick); })(t0);
    });
  }

  /* enrutador (versión de una sola página) */
  var IDS = ['inicio', 'nosotros', 'servicios', 'datos', 'contacto', 'acceso', 'cuenta', 'descargas', 'panel', 'historial', 'web', 'tienda', 'marketing', 'capacitacion', 'implementacion', 'software'];
  var PARENT = { historial: 'panel', web: 'servicios', tienda: 'servicios', marketing: 'servicios', capacitacion: 'servicios', implementacion: 'servicios', software: 'servicios' };
  function route() {
    if (!SPA) return;
    var id = (location.hash || '').slice(1);
    if (IDS.indexOf(id) < 0) id = 'inicio';
    if (window.JD_AUTH) { var g = window.JD_AUTH.guard(id); if (g !== true) { location.replace('#' + g); return; } }
    $$('[data-page]').forEach(function (s) { s.hidden = s.dataset.page !== id; });
    var cur = PARENT[id] || id;
    $$('[data-nav]').forEach(function (a) { if (a.dataset.nav === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (id === 'musica' || id === 'gestor') document.body.setAttribute('data-app', id); else document.body.removeAttribute('data-app');
    document.dispatchEvent(new CustomEvent('jd:route', { detail: id }));
    scrollTo(0, 0);
    if (id === 'contacto' && window.__jdRestore) window.__jdRestore();
    if (window.__jdAdmin) window.__jdAdmin();
    countUp();
  }
  addEventListener('hashchange', route); route();
  if (!SPA) countUp();

  /* subnavegación dentro de la página */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-scroll]'); if (!b) return;
    var page = b.closest('[data-page]') || document, t = page.querySelector('#' + b.dataset.scroll);
    if (t) t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    $$('[data-scroll]', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); });
  });

  /* filtro de soluciones de software */
  $$('.chips').forEach(function (box) {
    var grid = $('#softGrid'), count = $('#filterCount');
    box.addEventListener('click', function (e) {
      var c = e.target.closest('[data-filter]'); if (!c) return;
      var f = c.dataset.filter, n = 0;
      $$('[data-filter]', box).forEach(function (x) { var on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      $$('[data-need]', grid).forEach(function (el) { var show = f === 'todos' || el.dataset.need === f; el.hidden = !show; if (show) n++; });
      if (count) count.textContent = f === 'todos' ? 'Mostrando las ' + n + ' soluciones.' : 'Mostrando ' + n + (n === 1 ? ' solución.' : ' soluciones.');
    });
  });

  /* instalación */
  var deferred, ib = $('#installBtn');
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (ib) ib.classList.add('show'); $$('.jd-install').forEach(function (b) { b.hidden = false; }); });
  $$('.jd-install').forEach(function (b) { b.addEventListener('click', function () { if (ib) ib.click(); }); });
  if (ib) ib.addEventListener('click', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; ib.classList.remove('show'); }); });
  addEventListener('appinstalled', function () { if (ib) ib.classList.remove('show'); $$('.jd-install').forEach(function (b) { b.hidden = true; }); });

  /* service worker (solo en la versión instalable) */
  if (!SPA && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  /* precarga desde "Cotizar" / "Me interesa" */
  function readDraft() { try { return JSON.parse(store('jd-draft') || '{}') || {}; } catch (e) { return {}; } }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-service]'); if (!a) return;
    var d = readDraft(); d.servicio = d.servicio || []; d.soft = d.soft || [];
    if (d.servicio.indexOf(a.dataset.service) < 0) d.servicio.push(a.dataset.service);
    if (a.dataset.soft && d.soft.indexOf(a.dataset.soft) < 0) d.soft.push(a.dataset.soft);
    store('jd-draft', JSON.stringify(d));
  });


  /* ---------- base de datos local (IndexedDB, con respaldo en localStorage) ---------- */
  var DBN = 'juchari-db', STORE = 'solicitudes', LSK = 'jd-db-fallback', useLS = false, memo = [];
  function lsRead() { try { return JSON.parse(localStorage.getItem(LSK) || '[]') || []; } catch (e) { return memo; } }
  function lsWrite(a) { memo = a; try { localStorage.setItem(LSK, JSON.stringify(a)); } catch (e) {} }
  function idb() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('sin IndexedDB'));
      var q; try { q = indexedDB.open(DBN, 1); } catch (e) { return rej(e); }
      q.onupgradeneeded = function () { q.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true }); };
      q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; q.onblocked = function () { rej(new Error('bloqueada')); };
    });
  }
  function tx(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), st = t.objectStore(STORE), out = fn(st);
        t.oncomplete = function () { db.close(); res(out && out.result !== undefined ? out.result : out); };
        t.onerror = t.onabort = function () { db.close(); rej(t.error); };
      });
    });
  }
  function withFallback(idbFn, lsFn) {
    if (useLS) return Promise.resolve(lsFn());
    return idbFn().catch(function () { useLS = true; return lsFn(); });
  }
  var DB = {
    all: function () { return withFallback(function () { return tx('readonly', function (st) { return st.getAll(); }); }, lsRead).then(function (a) { return (a || []).sort(function (x, y) { return y.id - x.id; }); }); },
    add: function (rec) {
      return withFallback(function () { return tx('readwrite', function (st) { return st.add(rec); }).then(function (id) { rec.id = id; return rec; }); },
        function () { var a = lsRead(); rec.id = a.reduce(function (m, r) { return Math.max(m, r.id); }, 0) + 1; a.push(rec); lsWrite(a); return rec; });
    },
    put: function (rec) {
      return withFallback(function () { return tx('readwrite', function (st) { return st.put(rec); }).then(function () { return rec; }); },
        function () { var a = lsRead().filter(function (r) { return r.id !== rec.id; }); a.push(rec); lsWrite(a); return rec; });
    },
    clear: function () { return withFallback(function () { return tx('readwrite', function (st) { return st.clear(); }); }, function () { lsWrite([]); }); },
    mode: function () { return useLS ? 'localStorage (respaldo)' : 'IndexedDB'; }
  };
  window.JD_DB = DB;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return '#' + String(n).padStart(4, '0'); }
  function fdate(iso) { try { return new Date(iso).toLocaleString(JD_I18N.loc(), { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } }
  function say2(msg) { var el = $('#toast'), te = $('#toastEl'); if (!el) return; el.textContent = msg; if (window.bootstrap && te) window.bootstrap.Toast.getOrCreateInstance(te, { delay: 3500 }).show(); }

  function badge() {
    DB.all().then(function (a) {
      var n = a.filter(function (r) { return r.status === 'pendiente'; }).length;
      $$('[data-nav="panel"]').forEach(function (l) { var c = $('.cnt', l); if (!c) { c = document.createElement('span'); c.className = 'cnt'; c.setAttribute('aria-label', 'pedidos pendientes'); l.appendChild(c); } c.textContent = n; c.hidden = !n; });
    });
  }

  var SEED = [
    { nombre: 'Rosa Elena Méndez Cruz', via: 'WhatsApp', dato: '443 555 0101', negocio: 'Tamales Doña Rosa', giro: 'Alimentos y bebidas', tam: '2 a 5', plazo: 'Lo antes posible', servicio: ['Tiendas virtuales', 'Software para microempresas'], soft: ['Catálogo y pedidos en línea', 'Control de inventario'], detalle: 'Quiero que mis clientes hagan su pedido de tamales sin escribirme por mensaje.' },
    { nombre: 'Carlos Ibarra Soto', via: 'Llamada', dato: '443 555 0102', negocio: 'Taller Mecánico Ibarra', giro: 'Servicios profesionales', tam: '6 a 15', plazo: 'En este mes', servicio: ['Implementación de tecnología existente'], soft: [], detalle: 'Llevamos todo en libreta. Necesito una herramienta de caja e inventario que ya exista y que mi equipo sepa usar.' },
    { nombre: 'Mariana López Reyes', via: 'Correo', dato: 'mariana@ejemplo.mx', negocio: 'Estética Bella Luz', giro: 'Salud y belleza', tam: '2 a 5', plazo: 'En 2 o 3 meses', servicio: ['Desarrollo web', 'Marketing digital', 'Software para microempresas'], soft: ['Citas y reservaciones'], detalle: 'Quiero un sitio con mis servicios y que las clientas agenden en línea.' },
    { nombre: 'Anselmo Cruz Ortiz', via: 'Llamada', dato: '443 555 0104', negocio: '', giro: 'Soy una persona que quiere aprender', tam: 'Solo yo', plazo: 'Solo estoy explorando', servicio: ['Capacitación tecnológica'], soft: [], detalle: 'Quiero aprender a usar mi teléfono para mensajes, fotos y trámites sin miedo.' },
    { nombre: 'Luis Fernando Ávila Pérez', via: 'WhatsApp', dato: '443 555 0105', negocio: 'Papelería El Estudiante', giro: 'Comercio', tam: 'Solo yo', plazo: 'Lo antes posible', servicio: ['Desarrollo web', 'Tiendas virtuales'], soft: [], detalle: 'Necesito mostrar mis precios de útiles y recibir pedidos antes de regreso a clases.' }
  ];
  function seedAll() {
    var t0 = Date.now(), i = 0;
    return SEED.reduce(function (p, s) {
      return p.then(function () { var r = JSON.parse(JSON.stringify(s)); r.status = 'pendiente'; r.createdAt = new Date(t0 - (SEED.length - i++) * 3600000 * 5).toISOString(); r.updatedAt = r.createdAt; r.demo = true; return DB.add(r); });
    }, Promise.resolve());
  }

  function recHTML(r, mode) {
    var st = { pendiente: ['st-p', 'Pendiente', ''], cumplido: ['st-d', 'Cumplido', ' done'], cancelado: ['st-c', 'Cancelado', ' canc'] }[r.status];
    var acts = '';
    if (mode === 'pend') acts = '<button type="button" class="btn btn-done btn-sm" data-act="done" data-id="' + r.id + '">Marcar como cumplido</button><button type="button" class="btn btn-cancel btn-sm" data-act="cancel" data-id="' + r.id + '">Cancelar pedido</button>';
    else acts = '<button type="button" class="btn btn-outline-primary btn-sm" data-act="reopen" data-id="' + r.id + '">Reabrir como pendiente</button>';
    var closed = r.status === 'cumplido' ? '<b>Cumplido:</b> ' + esc(fdate(r.closedAt)) : r.status === 'cancelado' ? '<b>Cancelado:</b> ' + esc(fdate(r.closedAt)) + (r.reason ? ' · ' + esc(r.reason) : '') : '';
    return '<article class="rec' + st[2] + '" aria-label="Pedido ' + pad(r.id) + ' de ' + esc(r.nombre) + '">' +
      '<div class="rec-head"><h3>' + esc(r.nombre) + '</h3><span><span class="rec-id">' + pad(r.id) + '</span> <span class="badge-st ' + st[0] + '">' + st[1] + '</span></span></div>' +
      '<div class="rec-meta"><span><b>' + esc(r.via) + ':</b> ' + esc(r.dato) + '</span>' + (r.negocio ? '<span><b>Negocio:</b> ' + esc(r.negocio) + '</span>' : '') + '<span>' + esc(r.giro) + ' · ' + esc(r.tam) + ' persona(s) · ' + esc(r.plazo) + '</span><span><b>Recibido:</b> ' + esc(fdate(r.createdAt)) + (r.demo ? ' · <i>ejemplo</i>' : '') + '</span>' + (closed ? '<span>' + closed + '</span>' : '') + '</div>' +
      '<div class="rec-svc">' + (r.servicio || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + (r.soft || []).map(function (x) { return '<span>· ' + esc(x) + '</span>'; }).join('') + '</div>' +
      (r.detalle ? '<p class="rec-obj">' + esc(r.detalle) + '</p>' : '') + '<div class="rec-act">' + acts + '</div></article>';
  }
  function statsHTML(items) { return items.map(function (x) { return '<div class="col-6 col-md-3"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join(''); }

  var pView = 'pedidos', hView = 'cumplido', cancelId = null;
  function renderPanel() {
    var root = $('#panelRoot'); if (!root) return;
    DB.all().then(function (all) {
      var pend = all.filter(function (r) { return r.status === 'pendiente'; });
      var done = all.filter(function (r) { return r.status === 'cumplido'; }).length, canc = all.filter(function (r) { return r.status === 'cancelado'; }).length;
      var contacts = {}; all.forEach(function (r) { var k = (r.nombre + '|' + r.dato).toLowerCase(); (contacts[k] = contacts[k] || []).push(r); });
      var ckeys = Object.keys(contacts);
      $('#pStats').className = 'row stats four g-0 mb-4';
      $('#pStats').innerHTML = statsHTML([[pend.length, 'pedidos pendientes'], [done, 'cumplidos'], [canc, 'cancelados'], [ckeys.length, 'contactos']]);
      $('#cPend').textContent = pend.length; $('#cCont').textContent = ckeys.length;
      var list = $('#pList'), cont = $('#pContacts');
      list.hidden = pView !== 'pedidos'; cont.hidden = pView !== 'contactos';
      var usr = $('#pUsers'); if (usr) { usr.hidden = pView !== 'usuarios'; if (window.JD_AUTH) { if (pView === 'usuarios') window.JD_AUTH.renderUsers(usr); else { var cu = $('#cUsers'); if (cu) cu.textContent = window.JD_AUTH.clients().length; } } }
      $$('[data-view]').forEach(function (c) { var on = c.dataset.view === pView; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      if (!pend.length) {
        list.innerHTML = '<div class="empty"><h3>' + (all.length ? 'No hay pedidos pendientes.' : 'Todavía no hay solicitudes.') + '</h3><p>' + (all.length ? 'Todo lo recibido ya se cumplió o se canceló. Revisa el historial.' : 'Cuando alguien llene el formulario de contacto, su pedido aparecerá aquí. Puedes probarlo tú mismo o cargar ejemplos ficticios.') + '</p><div class="d-flex flex-wrap gap-2"><a class="btn btn-primary" href="' + (document.querySelector('[data-nav="contacto"]') || { getAttribute: function () { return '#contacto'; } }).getAttribute('href') + '">Ir al formulario</a><button type="button" class="btn btn-outline-primary" data-act="seed">Cargar ejemplos</button></div></div>';
      } else list.innerHTML = pend.map(function (r) { return recHTML(r, 'pend'); }).join('');
      if (!ckeys.length) cont.innerHTML = '<div class="empty"><h3>Sin contactos todavía.</h3><p>Los contactos se crean a partir de las solicitudes.</p></div>';
      else cont.innerHTML = '<div class="table-responsive"><table class="table table-hover align-middle mb-0"><thead><tr><th scope="col">Contacto</th><th scope="col">Medio</th><th scope="col">Negocio</th><th scope="col">Pedidos</th><th scope="col">Último</th></tr></thead><tbody>' + ckeys.map(function (k) {
        var rs = contacts[k], r = rs[0], p = rs.filter(function (x) { return x.status === 'pendiente'; }).length;
        return '<tr><td><b>' + esc(r.nombre) + '</b></td><td>' + esc(r.via) + ': <span class="mono">' + esc(r.dato) + '</span></td><td>' + esc(r.negocio || '—') + '</td><td>' + rs.length + (p ? ' <span class="badge-st st-p">' + p + ' pend.</span>' : '') + '</td><td>' + esc(fdate(r.createdAt)) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
      $('#dbNote').textContent = 'Almacenamiento local: ' + DB.mode() + '. Los datos viven solo en este navegador y funcionan sin conexión.';
    });
  }
  function renderHist() {
    var root = $('#histRoot'); if (!root) return;
    DB.all().then(function (all) {
      var done = all.filter(function (r) { return r.status === 'cumplido'; }), canc = all.filter(function (r) { return r.status === 'cancelado'; });
      var total = done.length + canc.length, rate = total ? Math.round(done.length / total * 100) : 0;
      $('#hStats').className = 'row stats four g-0 mb-4';
      $('#hStats').innerHTML = statsHTML([[done.length, 'cumplidos'], [canc.length, 'cancelados'], [total ? rate + '%' : '—', 'tasa de cumplimiento'], [all.filter(function (r) { return r.status === 'pendiente'; }).length, 'siguen pendientes']]);
      $('#cDone').textContent = done.length; $('#cCanc').textContent = canc.length;
      $$('[data-hview]').forEach(function (c) { var on = c.dataset.hview === hView; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      var rows = (hView === 'cumplido' ? done : canc).sort(function (a, b) { return String(b.closedAt).localeCompare(String(a.closedAt)); });
      $('#hList').innerHTML = rows.length ? rows.map(function (r) { return recHTML(r, 'hist'); }).join('') : '<div class="empty"><h3>' + (hView === 'cumplido' ? 'Aún no hay pedidos cumplidos.' : 'No hay pedidos cancelados.') + '</h3><p>' + (hView === 'cumplido' ? 'Cuando marques un pedido como cumplido en el panel, aparecerá aquí.' : 'Los pedidos que canceles en el panel aparecerán aquí con su motivo.') + '</p></div>';
    });
  }
  function adminRefresh() { renderPanel(); renderHist(); badge(); }
  window.__jdAdmin = adminRefresh;
  document.addEventListener('jd:auth', badge); if (window.JD_AUTH && window.JD_AUTH.ok()) badge();

  function setStatus(id, status, extra) {
    return DB.all().then(function (all) {
      var r = all.filter(function (x) { return x.id === id; })[0]; if (!r) return;
      r.status = status; r.updatedAt = new Date().toISOString(); r.closedAt = status === 'pendiente' ? null : r.updatedAt; r.reason = status === 'cancelado' ? (extra || '') : '';
      return DB.put(r);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act],[data-view],[data-hview]'); if (!b) return;
    if (b.dataset.view) { pView = b.dataset.view; return renderPanel(); }
    if (b.dataset.hview) { hView = b.dataset.hview; return renderHist(); }
    var id = +b.dataset.id, act = b.dataset.act;
    if (act === 'done') setStatus(id, 'cumplido').then(function () { say2('Pedido ' + pad(id) + ' marcado como cumplido.'); adminRefresh(); });
    else if (act === 'reopen') setStatus(id, 'pendiente').then(function () { say2('Pedido ' + pad(id) + ' reabierto.'); adminRefresh(); });
    else if (act === 'cancel') {
      cancelId = id; DB.all().then(function (a) { var r = a.filter(function (x) { return x.id === id; })[0]; $('#cancelWho').textContent = 'Vas a cancelar el pedido ' + pad(id) + (r ? ' de ' + r.nombre : '') + '.'; if (window.bootstrap) window.bootstrap.Modal.getOrCreateInstance($('#cancelModal')).show(); });
    } else if (act === 'seed') seedAll().then(function () { say2('Se cargaron 5 contactos y pedidos de ejemplo.'); adminRefresh(); });
  });
  if ($('#seedBtn')) $('#seedBtn').addEventListener('click', function () { seedAll().then(function () { say2('Se cargaron 5 contactos y pedidos de ejemplo.'); adminRefresh(); }); });
  if ($('#wipeBtn')) $('#wipeBtn').addEventListener('click', function () { if (window.bootstrap) window.bootstrap.Modal.getOrCreateInstance($('#wipeModal')).show(); });
  if ($('#cancelOk')) $('#cancelOk').addEventListener('click', function () { var id = cancelId; bootstrap.Modal.getOrCreateInstance($('#cancelModal')).hide(); setStatus(id, 'cancelado', $('#cancelWhy').value).then(function () { say2('Pedido ' + pad(id) + ' cancelado.'); adminRefresh(); }); });
  if ($('#wipeOk')) $('#wipeOk').addEventListener('click', function () { bootstrap.Modal.getOrCreateInstance($('#wipeModal')).hide(); DB.clear().then(function () { say2('Se borraron todos los datos.'); adminRefresh(); }); });
  adminRefresh();

  /* carruseles */
  if (window.bootstrap) $$('.jd-car').forEach(function (c) { new window.bootstrap.Carousel(c, { interval: REDUCED ? false : 6500, ride: REDUCED ? false : 'carousel', pause: 'hover', touch: true }); });

  /* formulario */
  var form = $('#brief');
  if (!form) return;
  var out = $('#out'), toast = $('#toast'), toastEl = $('#toastEl'), prog = $('#formProg'), progTxt = $('#formProgTxt');
  var EMPTY = out.textContent;
  var touched = {}, built = false;
  function say(msg) { toast.textContent = msg; if (window.bootstrap) window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 }).show(); }
  var F = { nombre: $('#nombre'), dato: $('#dato'), via: $('#via'), ok: $('#ok'), detalle: $('#detalle') };
  var svcBoxes = $$('input[name=servicio]', form), softBoxes = $$('input[name=soft]', form);
  var SOFT_NAME = 'Software para microempresas';

  var rules = {
    nombre: function () { return F.nombre.value.trim().length >= 3 ? '' : 'Escribe tu nombre completo, por ejemplo: Ana Torres Ruiz.'; },
    dato: function () {
      var v = F.dato.value.trim();
      if (!v) return F.via.value === 'Correo' ? 'Escribe tu correo, por ejemplo: nombre@correo.com.' : 'Escribe tu número de 10 dígitos, por ejemplo: 443 123 4567.';
      if (F.via.value === 'Correo') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Revisa el correo: debe verse como nombre@correo.com.';
      return v.replace(/\D/g, '').length === 10 ? '' : 'El número debe tener 10 dígitos. Ahora tiene ' + v.replace(/\D/g, '').length + '.';
    },
    servicio: function () { return svcBoxes.some(function (c) { return c.checked; }) ? '' : 'Elige al menos un servicio para poder cotizar.'; },
    ok: function () { return F.ok.checked ? '' : 'Marca esta casilla para que podamos responderte.'; }
  };
  function errEl(k) { return $(k === 'servicio' ? '#e-svc' : '#e-' + k); }
  function show(k, msg) {
    var el = errEl(k), inp = k === 'servicio' ? null : F[k];
    el.textContent = msg; el.classList.toggle('d-block', !!msg);
    if (inp) { inp.classList.toggle('is-invalid', !!msg); if (msg) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
    if (k === 'servicio') $('#svcSet').classList.toggle('is-bad', !!msg);
  }
  function validate(k) { var m = rules[k](); show(k, m); return !m; }
  function silentCount() { var n = 0; ['nombre', 'dato', 'servicio', 'ok'].forEach(function (k) { if (!rules[k]()) n++; }); return n; }
  function paintProg() { var n = silentCount(); prog.setAttribute('aria-valuenow', n * 25); prog.firstElementChild.style.width = (n * 25) + '%'; progTxt.textContent = n + ' de 4 requeridos'; }

  function viaUI() {
    var v = F.via.value, lbl = $('#datoLbl'), h = $('#dato-h');
    var cfg = { 'WhatsApp': ['Número de WhatsApp', 'tel', 'tel', '443 123 4567', '10 dígitos, sin lada internacional.'], 'Llamada': ['Número de teléfono', 'tel', 'tel', '443 123 4567', '10 dígitos, sin lada internacional.'], 'Correo': ['Correo electrónico', 'email', 'email', 'nombre@correo.com', 'Lo usamos solo para responderte.'] }[v];
    lbl.innerHTML = cfg[0] + ' <span class="req" aria-hidden="true">*</span>';
    F.dato.type = cfg[1]; F.dato.autocomplete = cfg[2]; F.dato.placeholder = cfg[3]; h.textContent = cfg[4];
    F.dato.inputMode = v === 'Correo' ? 'email' : 'tel';
  }
  function softUI() { var on = svcBoxes.some(function (c) { return c.value === SOFT_NAME && c.checked; }); $('#softPick').hidden = !on; }

  function snapshot() {
    var o = { nombre: F.nombre.value, via: F.via.value, dato: F.dato.value, negocio: $('#negocio').value, giro: $('#giro').value, tam: $('#tam').value, plazo: $('#plazo').value, detalle: F.detalle.value, ok: F.ok.checked };
    o.servicio = svcBoxes.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
    o.soft = softBoxes.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
    return o;
  }
  function restore() {
    var o = readDraft(); if (!Object.keys(o).length) return;
    ['nombre', 'via', 'dato', 'detalle'].forEach(function (k) { if (o[k] != null) F[k].value = o[k]; });
    ['negocio', 'giro', 'tam', 'plazo'].forEach(function (k) { if (o[k] != null) $('#' + k).value = o[k]; });
    F.ok.checked = !!o.ok;
    svcBoxes.forEach(function (c) { c.checked = (o.servicio || []).indexOf(c.value) >= 0; });
    softBoxes.forEach(function (c) { c.checked = (o.soft || []).indexOf(c.value) >= 0; });
    viaUI(); softUI(); $('#count').textContent = F.detalle.value.length; paintProg();
  }
  window.__jdRestore = restore;
  function draft() { store('jd-draft', JSON.stringify(snapshot())); }

  function build() {
    var o = snapshot();
    return ['SOLICITUD · JUCHARI DIGITAL', '',
      'Nombre: ' + o.nombre.trim(),
      'Contacto (' + o.via + '): ' + o.dato.trim(),
      'Negocio: ' + (o.negocio.trim() || '—'),
      'Giro: ' + o.giro + ' · ' + o.tam + ' persona(s)',
      'Plazo: ' + o.plazo, '',
      'Servicios: ' + o.servicio.join(', '),
      o.soft.length ? 'Software de interés: ' + o.soft.join(', ') : null,
      'Objetivo: ' + (o.detalle.trim() || '—'), '',
      'Fecha: ' + new Date().toLocaleDateString(JD_I18N.loc())].filter(function (x) { return x !== null; }).join('\n');
  }

  /* validar al salir del campo; limpiar al volver a él */
  ['nombre', 'dato'].forEach(function (k) {
    F[k].addEventListener('blur', function () { touched[k] = true; validate(k); paintProg(); });
    F[k].addEventListener('focus', function () { if (F[k].classList.contains('is-invalid')) show(k, ''); });
    F[k].addEventListener('input', function () { if (F[k].classList.contains('is-invalid')) show(k, ''); paintProg(); });
  });
  F.via.addEventListener('change', function () { viaUI(); show('dato', ''); if (touched.dato && F.dato.value) validate('dato'); paintProg(); });
  F.ok.addEventListener('change', function () { show('ok', ''); paintProg(); });
  svcBoxes.forEach(function (c) { c.addEventListener('change', function () { show('servicio', ''); softUI(); paintProg(); }); });
  F.detalle.addEventListener('input', function () { $('#count').textContent = F.detalle.value.length; });
  form.addEventListener('input', draft); form.addEventListener('change', draft);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var order = ['nombre', 'dato', 'servicio', 'ok'], first = null;
    order.forEach(function (k) { if (!validate(k) && !first) first = k; });
    paintProg();
    if (first) {
      var t = first === 'servicio' ? svcBoxes[0] : F[first]; t.focus();
      (first === 'servicio' ? $('#svcSet') : t).scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      say('Revisa ' + (first === 'servicio' ? 'los servicios' : first === 'dato' ? 'tu dato de contacto' : first === 'ok' ? 'la casilla de aceptación' : 'tu nombre') + '.');
      return;
    }
    var o = snapshot(), rec = { nombre: o.nombre.trim(), via: o.via, dato: o.dato.trim(), negocio: o.negocio.trim(), giro: o.giro, tam: o.tam, plazo: o.plazo, servicio: o.servicio, soft: o.servicio.indexOf(SOFT_NAME) >= 0 ? o.soft : [], detalle: o.detalle.trim(), status: 'pendiente', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    out.textContent = build(); built = true;
    DB.add(rec).then(function (r) { say('Solicitud ' + pad(r.id) + ' guardada como pedido pendiente.'); badge(); }, function () { say('Resumen listo, pero no se pudo guardar en este navegador.'); });
    if (window.matchMedia('(max-width: 991px)').matches) out.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  });
  form.addEventListener('reset', function () {
    store('jd-draft', '{}'); built = false; touched = {};
    setTimeout(function () { ['nombre', 'dato', 'servicio', 'ok'].forEach(function (k) { show(k, ''); }); out.textContent = EMPTY; viaUI(); softUI(); $('#count').textContent = '0'; paintProg(); }, 0);
  });
  $('#copyBtn').addEventListener('click', function () {
    if (!built) { say('Primero arma el resumen.'); return; }
    var t = out.textContent;
    var fb = function () { var r = document.createRange(); r.selectNodeContents(out); var s = getSelection(); s.removeAllRanges(); s.addRange(r); say('Selecciona y copia el texto marcado.'); };
    try { navigator.clipboard.writeText(t).then(function () { say('Copiado.'); }, fb); } catch (e) { fb(); }
  });
  restore(); viaUI(); softUI(); paintProg();
})();
