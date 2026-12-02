/* Acceso del personal y menú lateral.
   AVISO HONESTO: en una PWA estática la contraseña se comprueba en el propio navegador. Sirve para separar funciones y mostrar el flujo
   (sesión, cierre por inactividad, bloqueo tras intentos fallidos), pero NO es seguridad real: un sistema de verdad valida en un servidor. */
(function () {
  'use strict';
  var SPA = !!document.querySelector('[data-page]');
  var USERS = __USERS__;
  var KEY = 'jd-session', NEXT = 'jd-next', FAIL = 'jd-fails', IDLE = 20 * 60 * 1000, ITER = 150000, mem = {};
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return mem[k] == null ? null : mem[k]; } }
  function sset(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { if (v == null) delete mem[k]; else mem[k] = v; } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m) { var el = $('#toast'), te = $('#toastEl'); if (!el) return; el.textContent = m; if (window.bootstrap && te) window.bootstrap.Toast.getOrCreateInstance(te, { delay: 3800 }).show(); }
  var HREF = SPA ? { inicio: '#inicio', acceso: '#acceso', panel: '#panel', historial: '#historial', cuenta: '#cuenta', descargas: '#descargas' } : { inicio: 'index.html', acceso: 'acceso.html', panel: 'panel.html', historial: 'historial.html', cuenta: 'cuenta.html', descargas: 'descargas.html' };

  /* ---- sesión ---- */
  function session() {
    var raw = sget(KEY); if (!raw) return null; var s; try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || Date.now() - s.t > IDLE) { sset(KEY, null); return null; } return s;
  }
  var lastTouch = 0, hadSession = false;
  function touch() { var n = Date.now(); if (n - lastTouch < 15000) return; lastTouch = n; var s = session(); if (s) { s.t = n; sset(KEY, JSON.stringify(s)); } }
  ['click', 'keydown', 'pointerdown'].forEach(function (ev) { addEventListener(ev, touch, true); });

  /* ---- comprobar contraseña (PBKDF2-SHA256 con WebCrypto) ---- */
  function hexBytes(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function derive(pw, saltHex) {
    var c = window.crypto && window.crypto.subtle; if (!c) return Promise.reject(new Error('nocrypto'));
    return c.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']).then(function (k) { return c.deriveBits({ name: 'PBKDF2', salt: hexBytes(saltHex), iterations: ITER, hash: 'SHA-256' }, k, 256); }).then(toHex);
  }
  function fails() { try { return JSON.parse(sget(FAIL)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
  function login(user, pw) {
    var f = fails(), left = f.until - Date.now();
    if (left > 0) return Promise.resolve({ ok: false, locked: Math.ceil(left / 1000) });
    var u = USERS.filter(function (x) { return x.u === String(user).trim().toLowerCase(); })[0], salt = u ? u.salt : USERS[0].salt;
    return derive(pw, salt).then(function (h) {
      var same = u && h.length === u.hash.length, d = 0; if (u) for (var i = 0; i < h.length; i++) d |= h.charCodeAt(i) ^ u.hash.charCodeAt(i);
      if (u && same && d === 0) { sset(FAIL, null); sset(KEY, JSON.stringify({ u: u.u, name: u.name, role: u.role, t: Date.now() })); hadSession = true; lastTouch = 0; document.dispatchEvent(new CustomEvent('jd:auth')); return { ok: true, user: u }; }
      f.n += 1; var r = { ok: false, left: Math.max(0, 5 - f.n) }; if (f.n >= 5) { f.until = Date.now() + 30000; f.n = 0; r.locked = 30; } sset(FAIL, JSON.stringify(f)); return r;
    });
  }
  function logout(msg) { sset(KEY, null); hadSession = false; document.dispatchEvent(new CustomEvent('jd:auth')); if (msg) say(msg); if (onGuarded('staff')) go('inicio'); }
  function onGuarded(kind) { var g = SPA ? ({ '#panel': 'staff', '#historial': 'staff', '#descargas': 'client' })[location.hash] : document.body.getAttribute('data-guard'); return !!g && (!kind || g === kind); }
  function go(id) { if (SPA) location.hash = id; else location.href = HREF[id]; }


  /* ---- cuentas de cliente (se guardan en este navegador) ---- */
  var CK = 'jd-clients', CS = 'jd-csession', CFAIL = 'jd-cfails', cmem = null, hadClient = false;
  var APPNAMES = { musica: 'Neón Beat', gestor: 'Gestor Juchari' }, APPFILES = { musica: 'neon-beat-juchari.html', gestor: 'gestor-juchari.html' };
  function cload() { if (cmem) return cmem; try { return JSON.parse(localStorage.getItem(CK)) || []; } catch (e) { return []; } }
  function csave(a) { try { localStorage.setItem(CK, JSON.stringify(a)); cmem = null; } catch (e) { cmem = a; } }
  function pub(c) { var o = {}; Object.keys(c).forEach(function (k) { if (k !== 'salt' && k !== 'hash') o[k] = c[k]; }); return o; }
  function csess() {
    var raw = sget(CS); if (!raw) return null; var s; try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || Date.now() - s.t > IDLE) { sset(CS, null); return null; }
    var c = cload().filter(function (x) { return x.id === s.id; })[0]; if (!c) { sset(CS, null); return null; } return s;
  }
  function client() { var s = csess(); if (!s) return null; var c = cload().filter(function (x) { return x.id === s.id; })[0]; return c ? pub(c) : null; }
  function cStart(c) { sset(CS, JSON.stringify({ id: c.id, t: Date.now() })); hadClient = true; document.dispatchEvent(new CustomEvent('jd:auth')); }
  function newSalt() { var a = new Uint8Array(16); window.crypto.getRandomValues(a); return toHex(a); }
  function register(d) {
    var mail = d.correo.trim().toLowerCase();
    if (cload().some(function (x) { return x.correo === mail; })) return Promise.resolve({ ok: false, dup: true });
    var salt = newSalt();
    return derive(d.pass, salt).then(function (h) {
      var a = cload(); if (a.some(function (x) { return x.correo === mail; })) return { ok: false, dup: true };
      var now = new Date().toISOString(), c = { id: 'c' + Date.now().toString(36) + salt.slice(0, 4), nombre: d.nombre.trim(), correo: mail, tel: (d.tel || '').trim(), negocio: (d.negocio || '').trim(), salt: salt, hash: h, creado: now, ultimo: now, descargas: { musica: 0, gestor: 0 } };
      a.push(c); csave(a); cStart(c); return { ok: true, client: pub(c) };
    });
  }
  function cfails() { try { return JSON.parse(sget(CFAIL)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
  function clogin(mail, pw) {
    var f = cfails(), left = f.until - Date.now(); if (left > 0) return Promise.resolve({ ok: false, locked: Math.ceil(left / 1000) });
    var m = String(mail).trim().toLowerCase(), a = cload(), c = a.filter(function (x) { return x.correo === m; })[0];
    return derive(pw, c ? c.salt : '00112233445566778899aabbccddeeff').then(function (h) {
      var d = 0; if (c && h.length === c.hash.length) { for (var i = 0; i < h.length; i++) d |= h.charCodeAt(i) ^ c.hash.charCodeAt(i); } else d = 1;
      if (c && d === 0) { sset(CFAIL, null); c.ultimo = new Date().toISOString(); csave(a); cStart(c); return { ok: true, client: pub(c) }; }
      f.n += 1; var r = { ok: false, left: Math.max(0, 5 - f.n) }; if (f.n >= 5) { f.until = Date.now() + 30000; f.n = 0; r.locked = 30; } sset(CFAIL, JSON.stringify(f)); return r;
    });
  }
  function clogout(msg) { sset(CS, null); hadClient = false; document.dispatchEvent(new CustomEvent('jd:auth')); if (msg) say(msg); if (onGuarded('client')) go('inicio'); }
  function recordDownload(id) { var s = csess(); if (!s) return; var a = cload(), c = a.filter(function (x) { return x.id === s.id; })[0]; if (!c) return; c.descargas = c.descargas || {}; c.descargas[id] = (c.descargas[id] || 0) + 1; c.ultimaDescarga = new Date().toISOString(); csave(a); }
  function deleteClient(id) { csave(cload().filter(function (x) { return x.id !== id; })); }

  /* guardar un archivo: con el permiso de descargas del visor si existe; si no, descarga normal del navegador */
  function saveFile(blob, name) {
    var viaClaude = window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(null);
    return viaClaude.then(function (dl) { if (!dl) return 'plain'; return dl.save({ filename: name, data: blob }).then(function () { return 'saved'; }); }).catch(function (e) {
      if (e && e.code === 'declined') return 'declined'; if (e && e.code && !/unavailable|not_granted|capability|host_unavailable/.test(e.code)) throw e; return 'plain';
    }).then(function (r) {
      if (r !== 'plain') return r; var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 8000); return 'saved';
    });
  }
  function appBlob(id) {
    var el = $('#appsrc-' + id);
    if (el) { var bin = atob(el.textContent.replace(/\s+/g, '')), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return Promise.resolve(new Blob([u8], { type: 'text/html;charset=utf-8' })); }
    return fetch('apps/' + APPFILES[id]).then(function (r) { if (!r.ok) throw new Error('no disponible'); return r.blob(); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dl]'); if (!b) return; var id = b.dataset.dl, st = $('#dlSt-' + id);
    if (!csess()) { go('cuenta'); return; }
    b.setAttribute('aria-busy', 'true'); if (st) st.textContent = 'Preparando el archivo…';
    appBlob(id).then(function (blob) { return saveFile(blob, APPFILES[id]).then(function (r) { return [r, blob]; }); }).then(function (x) {
      if (x[0] === 'declined') { if (st) st.textContent = 'Cancelaste la descarga. No se guardó nada.'; return; }
      recordDownload(id); if (st) st.textContent = 'Listo: se descargó «' + APPFILES[id] + '» (' + Math.round(x[1].size / 1024) + ' KB). Ábrelo con doble clic en tu navegador.'; document.dispatchEvent(new CustomEvent('jd:auth'));
    }).catch(function (er) { if (st) st.textContent = 'No se pudo descargar: ' + ((er && er.message) || 'error desconocido') + '.'; }).then(function () { b.removeAttribute('aria-busy'); });
  });

  /* tabla de usuarios del panel */
  var armed = null;
  function fd(iso) { try { return new Date(iso).toLocaleString(JD_I18N.loc(), { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso || '—'; } }
  var uQ = '';
  function renderUsers(box) {
    if (!box) return; var all = cload(), q = uQ.trim().toLowerCase();
    var rows = all.filter(function (c) { return !q || (c.nombre + ' ' + c.correo + ' ' + c.negocio).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return String(b.creado).localeCompare(String(a.creado)); });
    var week = Date.now() - 7 * 864e5, nw = all.filter(function (c) { return Date.parse(c.creado) > week; }).length;
    var nb = all.reduce(function (t, c) { return t + ((c.descargas || {}).musica || 0); }, 0), gj = all.reduce(function (t, c) { return t + ((c.descargas || {}).gestor || 0); }, 0);
    var h = '<div class="row stats four g-0 mb-4"><div class="col-6 col-md-3"><b>' + all.length + '</b><span>usuarios registrados</span></div><div class="col-6 col-md-3"><b>' + nw + '</b><span>nuevos en 7 días</span></div><div class="col-6 col-md-3"><b>' + nb + '</b><span>descargas de Neón Beat</span></div><div class="col-6 col-md-3"><b>' + gj + '</b><span>descargas de Gestor</span></div></div>';
    h += '<div class="d-flex flex-wrap gap-2 align-items-end justify-content-between mb-3"><div class="flex-grow-1" style="max-width:24rem"><label class="form-label" for="uSearch">Buscar usuario</label><input class="form-control" id="uSearch" type="search" value="' + esc(uQ) + '" placeholder="Nombre, correo o negocio" autocomplete="off"></div><button type="button" class="btn btn-outline-primary" data-uexport>Exportar a CSV</button></div>';
    if (!all.length) h += '<div class="empty"><h3>Todavía no hay usuarios.</h3><p>Cuando alguien cree su cuenta de cliente para descargar las apps, aparecerá aquí. Las cuentas se guardan en este navegador.</p></div>';
    else if (!rows.length) h += '<div class="empty"><h3>Nadie coincide con la búsqueda.</h3></div>';
    else h += '<div class="table-responsive"><table class="table table-hover align-middle mb-0"><thead><tr><th scope="col">Usuario</th><th scope="col">Negocio</th><th scope="col">Alta</th><th scope="col">Último acceso</th><th scope="col">Descargas</th><th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead><tbody>' + rows.map(function (c) {
      var d = c.descargas || {}; return '<tr><td><b>' + esc(c.nombre) + '</b><br><span class="small-note">' + esc(c.correo) + (c.tel ? ' · ' + esc(c.tel) : '') + '</span></td><td>' + esc(c.negocio || '—') + '</td><td>' + esc(fd(c.creado)) + '</td><td>' + esc(fd(c.ultimo)) + '</td><td class="mono small">Neón Beat ' + (d.musica || 0) + '<br>Gestor ' + (d.gestor || 0) + '</td><td><button type="button" class="btn btn-sm btn-outline-danger" data-cdel="' + esc(c.id) + '" aria-label="Eliminar a ' + esc(c.nombre) + '">Eliminar</button></td></tr>';
    }).join('') + '</tbody></table></div>';
    h += '<p class="small-note mt-3 mb-0">Las cuentas y sus contraseñas (guardadas cifradas, no en texto) viven solo en este navegador. En un sistema real estarían en un servidor con respaldos.</p>';
    box.innerHTML = h; var cu = $('#cUsers'); if (cu) cu.textContent = all.length;
    var si = $('#uSearch'); if (si) si.addEventListener('input', function () { var pos = si.selectionStart; uQ = si.value; renderUsers(box); var n = $('#uSearch'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } });
  }
  document.addEventListener('click', function (e) {
    var ex = e.target.closest && e.target.closest('[data-uexport]'), del = e.target.closest && e.target.closest('[data-cdel]');
    if (ex) { var all = cload(), q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      var csv = '﻿Nombre,Correo,Teléfono,Negocio,Alta,Último acceso,Descargas Neón Beat,Descargas Gestor\r\n' + all.map(function (c) { var d = c.descargas || {}; return [c.nombre, c.correo, c.tel, c.negocio, c.creado, c.ultimo, d.musica || 0, d.gestor || 0].map(q).join(','); }).join('\r\n');
      saveFile(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'usuarios-juchari.csv').then(function (r) { say(r === 'declined' ? 'Cancelaste la exportación.' : 'Lista de usuarios exportada.'); }); return; }
    if (del) { var id = del.dataset.cdel; if (armed !== id) { armed = id; del.textContent = 'Confirmar'; del.classList.replace('btn-outline-danger', 'btn-danger'); setTimeout(function () { if (armed === id) { armed = null; if (del.isConnected) { del.textContent = 'Eliminar'; del.classList.replace('btn-danger', 'btn-outline-danger'); } } }, 4000); return; }
      armed = null; deleteClient(id); say('Usuario eliminado.'); renderUsers($('#pUsers')); }
  });

  /* ---- protección de las páginas ---- */
  var GUARD = !SPA && document.body.getAttribute('data-guard');
  if (GUARD === 'staff') {
    var main = $('#main'), page = /historial/.test(location.pathname) ? 'historial' : 'panel';
    if (session()) { hadSession = true; if (main) main.hidden = false; } else location.replace('acceso.html?next=' + page);
  } else if (GUARD === 'client') {
    if (csess()) { hadClient = true; $('#main').hidden = false; } else location.replace('cuenta.html?next=descargas');
  }
  window.JD_AUTH = {
    session: session, login: login, logout: logout, ok: function () { return !!session(); },
    guard: function (id) { if ((id === 'panel' || id === 'historial') && !session()) { sset(NEXT, id); return 'acceso'; } if (id === 'descargas' && !csess()) { sset(NEXT, id); return 'cuenta'; } return true; },
    client: client, clients: function () { return cload().map(pub); }, renderUsers: renderUsers, saveFile: saveFile,
  };
  setInterval(function () { if (hadClient && !csess()) { hadClient = false; document.dispatchEvent(new CustomEvent('jd:auth')); say('Tu sesión de cliente se cerró por inactividad.'); if (onGuarded('client')) go('cuenta'); }
    if (hadSession && !session()) { hadSession = false; document.dispatchEvent(new CustomEvent('jd:auth')); say('Tu sesión se cerró por inactividad.'); if (onGuarded('staff')) go('acceso'); } }, 20000);

  /* ---- menú lateral: bloque de acceso ---- */
  function initials(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function paintAuth() {
    var s = session(), box = $('#jdAuthBox'); if (s) hadSession = true;
    if (box) box.innerHTML = s
      ? '<div class="jd-user"><span class="jd-avatar" aria-hidden="true">' + esc(initials(s.name)) + '</span><div><b>' + esc(s.name) + '</b><small>' + esc(s.role) + ' · sesión activa</small></div></div>' +
        '<nav class="jd-links" aria-label="Área del personal"><a href="' + HREF.panel + '" data-nav="panel">Panel de pedidos y contactos</a><a href="' + HREF.historial + '">Historial de pedidos</a></nav>' +
        '<button type="button" class="btn btn-outline-primary w-100 mt-2" data-logout>Cerrar sesión</button><p class="small-note mt-2 mb-0">La sesión se cierra sola tras 20 minutos sin usarla.</p>'
      : '<p class="small-note mb-2">El panel de pedidos y contactos es solo para el equipo de Juchari Digital.</p><a class="btn btn-primary w-100" href="' + HREF.acceso + '">Iniciar sesión</a>';
    var c = client(), cb = $('#jdCBox'); if (c) hadClient = true;
    if (cb) cb.innerHTML = c
      ? '<div class="jd-user"><span class="jd-avatar cl" aria-hidden="true">' + esc(initials(c.nombre)) + '</span><div><b>' + esc(c.nombre) + '</b><small>Cliente · sesión activa</small></div></div><nav class="jd-links" aria-label="Cuenta de cliente"><a href="' + HREF.descargas + '">Descargar las apps</a></nav><button type="button" class="btn btn-outline-primary w-100 mt-2" data-clogout>Cerrar sesión de cliente</button>'
      : '<p class="small-note mb-2">Crea tu cuenta gratis para descargar las dos apps de demostración.</p><div class="d-grid gap-2"><a class="btn btn-primary" href="' + HREF.cuenta + '">Crear cuenta o iniciar sesión</a></div>';
    $$('[data-cbar]').forEach(function (b) { b.innerHTML = c ? '<span>Sesión de <b>' + esc(c.nombre) + '</b></span><button type="button" class="btn btn-outline-primary btn-sm" data-clogout>Cerrar sesión</button>' : ''; });
    var cf = $('#cForms'), ca = $('#cAlready'); if (cf && ca) { cf.hidden = !!c; ca.hidden = !c; if (c) $('#cAlreadyName').textContent = c.nombre; }
    var pu = $('#pUsers'); if (pu && !pu.hidden) renderUsers(pu);
    $$('[data-auth-bar]').forEach(function (b) { b.innerHTML = s ? '<span>Sesión de <b>' + esc(s.name) + '</b> · ' + esc(s.role) + '</span><button type="button" class="btn btn-outline-primary btn-sm" data-logout>Cerrar sesión</button>' : ''; });
    var f = $('#jdLogin'), al = $('#jdAlready'); if (f && al) { f.hidden = !!s; al.hidden = !s; if (s) { $('#jdAlreadyName').textContent = s.name + ' (' + s.role + ')'; } }
    var dot = $('#jdMenuBtn'); if (dot) dot.classList.toggle('on', !!s);
  }
  document.addEventListener('jd:auth', paintAuth); document.addEventListener('jd:route', paintAuth);
  document.addEventListener('click', function (e) {
    var clo = e.target.closest && e.target.closest('[data-clogout]'); if (clo) { var oc2 = window.bootstrap && window.bootstrap.Offcanvas.getInstance($('#jdMenu')); if (oc2) oc2.hide(); clogout('Cerraste la sesión de cliente.'); return; }
    var lo = e.target.closest && e.target.closest('[data-logout]');
    var a = lo || (e.target.closest && e.target.closest('#jdMenu a[href]')); if (a && window.bootstrap) { var oc = window.bootstrap.Offcanvas.getInstance($('#jdMenu')); if (oc) oc.hide(); }
    if (lo) logout('Cerraste la sesión.');
  });
  paintAuth();

  /* ---- menú lateral: herramientas ---- */
  var menu = $('#jdMenu');
  function paintTools() {
    var dark = document.documentElement.getAttribute('data-bs-theme') === 'dark', tb = $('.jd-theme-toggle'); if (tb) tb.textContent = dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
    var on = navigator.onLine; $$('.jd-status').forEach(function (s) { s.dataset.state = on ? 'online' : 'offline'; s.textContent = on ? 'En línea' : 'Sin conexión: lo ya visitado sigue disponible'; });
  }
  if (menu) { menu.addEventListener('show.bs.offcanvas', paintTools); addEventListener('online', paintTools); addEventListener('offline', paintTools); paintTools(); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.jd-theme-toggle')) { var b = $('#themeBtn'); if (b) b.click(); setTimeout(paintTools, 30); } });

  /* ---- formularios de cuenta de cliente ---- */
  (function () {
    var reg = $('#cReg'), log = $('#cLog'); if (!reg || !log) return;
    var R = {
      cRNombre: function (v) { return v.trim().length >= 3 && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(v) ? '' : 'Escribe tu nombre completo, por ejemplo: Ana Torres Ruiz.'; },
      cRCorreo: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Escribe un correo como nombre@correo.com.'; },
      cRTel: function (v) { return !v.trim() || v.replace(/\D/g, '').length === 10 ? '' : 'Si lo escribes, usa 10 dígitos, por ejemplo: 443 123 4567.'; },
      cRPass: function (v) { return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : 'Usa al menos 8 caracteres, con letras y números.'; },
      cRPass2: function (v) { return v && v === $('#cRPass').value ? '' : 'Las contraseñas no coinciden.'; },
      cRAcepto: function () { return $('#cRAcepto').checked ? '' : 'Marca la casilla para continuar.'; },
      cLCorreo: function (v) { return v.trim() ? '' : 'Escribe tu correo.'; },
      cLPass: function (v) { return v ? '' : 'Escribe tu contraseña.'; },
    };
    var quiet = false, tick = 0;
    function chk(id, force) { var el = $('#' + id), v = el.type === 'checkbox' ? '' : el.value, m = R[id](v); el.classList.toggle('is-invalid', !!m); $('#e-' + id).textContent = m; el.setAttribute('aria-invalid', !!m); return !m; }
    Object.keys(R).forEach(function (id) { var el = $('#' + id); el.addEventListener('blur', function () { chk(id, false); }); el.addEventListener('input', function () { if (el.classList.contains('is-invalid')) { el.classList.remove('is-invalid'); $('#e-' + id).textContent = ''; el.setAttribute('aria-invalid', 'false'); } }); el.addEventListener('focus', function () { if (quiet) return; el.classList.remove('is-invalid'); $('#e-' + id).textContent = ''; el.setAttribute('aria-invalid', 'false'); var g = el.form && $('.cerr', el.form); if (g) g.textContent = ''; }); });
    $$('[data-show]').forEach(function (b) { b.addEventListener('click', function () { var t = $('#' + b.dataset.show), on = t.type === 'password'; t.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Ocultar' : 'Mostrar'; }); });
    $$('[data-ctab]').forEach(function (b) { b.addEventListener('click', function () { var r = b.dataset.ctab === 'reg'; reg.hidden = !r; log.hidden = r; $$('[data-ctab]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }); });
    function after(c) { var n = SPA ? sget(NEXT) : new URLSearchParams(location.search).get('next'); sset(NEXT, null); say('Bienvenido, ' + c.nombre.split(' ')[0] + '.'); go('descargas'); }
    function submit(form, ids, run, btn, label, errBox) {
      form.addEventListener('submit', function (e) {
        e.preventDefault(); var bad = ids.filter(function (id) { return !chk(id, true); });
        if (bad.length) { quiet = true; $('#' + bad[0]).focus(); setTimeout(function () { quiet = false; }, 0); return; }
        btn.textContent = 'Un momento…'; errBox.textContent = '';
        run().then(function (r) { btn.textContent = label; if (r.ok) { form.reset(); after(r.client); return; } if (r.dup) { errBox.textContent = 'Ya existe una cuenta con ese correo. Inicia sesión con ella.'; $('[data-ctab=log]').click(); $('#cLCorreo').value = $('#cRCorreo').value; return; } if (r.locked) { errBox.textContent = 'Demasiados intentos. Espera ' + r.locked + ' s para volver a intentar.'; return; } errBox.textContent = 'Correo o contraseña incorrectos.' + (r.left < 5 ? ' Te quedan ' + r.left + (r.left === 1 ? ' intento.' : ' intentos.') : ''); quiet = true; $('#cLPass').focus(); setTimeout(function () { quiet = false; }, 0); })
          .catch(function () { btn.textContent = label; errBox.textContent = 'Este navegador no permite verificar la contraseña de forma segura (necesita una página segura, con https).'; });
      });
    }
    submit(reg, ['cRNombre', 'cRCorreo', 'cRTel', 'cRPass', 'cRPass2', 'cRAcepto'], function () { return register({ nombre: $('#cRNombre').value, correo: $('#cRCorreo').value, tel: $('#cRTel').value, negocio: $('#cRNegocio').value, pass: $('#cRPass').value }); }, $('#cRGo'), 'Crear mi cuenta', $('#cRErr'));
    submit(log, ['cLCorreo', 'cLPass'], function () { return clogin($('#cLCorreo').value, $('#cLPass').value); }, $('#cLGo'), 'Entrar', $('#cLErr'));
  })();

  /* ---- formulario de acceso ---- */
  var form = $('#jdLogin'); if (!form) return;
  var U = $('#jdUser'), P = $('#jdPass'), err = $('#jdLoginErr'), btn = $('#jdGo'), quiet = false, tick = 0;
  function chk(el, force) { var m = el.value.trim() ? '' : (force ? (el === U ? 'Escribe tu usuario.' : 'Escribe tu contraseña.') : ''); el.classList.toggle('is-invalid', !!m); $('#e-' + el.id).textContent = m; return !m; }
  [U, P].forEach(function (el) { el.addEventListener('blur', function () { if (el.dataset.touched || el.value) chk(el, true); el.dataset.touched = '1'; }); el.addEventListener('input', function () { if (el.classList.contains('is-invalid')) { el.classList.remove('is-invalid'); $('#e-' + el.id).textContent = ''; } }); el.addEventListener('focus', function () { if (quiet) return; el.classList.remove('is-invalid'); $('#e-' + el.id).textContent = ''; err.textContent = ''; }); });
  $('#jdShow').addEventListener('click', function (e) { var on = P.type === 'password'; P.type = on ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Ocultar' : 'Mostrar'; });
  function lockMsg(sec) { clearInterval(tick); function u() { sec--; if (sec <= 0) { clearInterval(tick); err.textContent = 'Ya puedes intentarlo de nuevo.'; return; } err.textContent = 'Demasiados intentos. Espera ' + sec + ' s para volver a intentar.'; } err.textContent = 'Demasiados intentos. Espera ' + sec + ' s para volver a intentar.'; tick = setInterval(u, 1000); }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var a = chk(U, true), b = chk(P, true);
    if (!a || !b) { quiet = true; (a ? P : U).focus(); setTimeout(function () { quiet = false; }, 0); return; }
    btn.textContent = 'Verificando…'; err.textContent = '';
    login(U.value, P.value).then(function (r) {
      btn.textContent = 'Entrar';
      if (r.ok) { P.value = ''; var n = SPA ? sget(NEXT) : new URLSearchParams(location.search).get('next'); sset(NEXT, null); say('Bienvenido, ' + r.user.name.split(' ')[0] + '.'); go(n === 'historial' ? 'historial' : 'panel'); return; }
      if (r.locked) { lockMsg(r.locked); return; }
      err.textContent = 'Usuario o contraseña incorrectos.' + (r.left < 5 ? ' Te quedan ' + r.left + (r.left === 1 ? ' intento.' : ' intentos.') : ''); quiet = true; P.focus(); P.select(); setTimeout(function () { quiet = false; }, 0);
    }).catch(function () { btn.textContent = 'Entrar'; err.textContent = 'Este navegador no permite verificar la contraseña de forma segura (necesita una página segura, con https).'; });
  });
})();
