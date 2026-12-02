/* Neón Beat: reproductor de YouTube + tienda de música de demostración. Base propia: juchari-musica. */
(function () {
  'use strict';
  const root = document.querySelector('.mx'); if (!root) return;
  const K = window.JDKit, esc = K.esc, say = K.say, money = K.money;
  const $ = (s, c) => (c || document).querySelector(s), $$ = (s, c) => Array.from((c || root).querySelectorAll(s));
  const DB = K.open('juchari-musica', ['songs', 'lists', 'cart', 'orders', 'tracks'], 2);
  const S = { songs: [], lists: [], cart: [], orders: [], view: 'player', listId: 'all', cur: null, queue: [], shuffle: false, repeat: 'off', playing: false, cat: 'todos', q: '', sort: 'dest', lq: '', lsort: 'added', sleepEnd: false, muted: false, speed: 1 };
  const audio = $('#mxAudio'), MAXMB = 40, MAXSEC = 600;
  const PREF = 'jd-mx-prefs';
  const prefGet = () => { try { return JSON.parse(localStorage.getItem(PREF)) || {}; } catch (e) { return {}; } };
  const prefSet = (o) => { try { localStorage.setItem(PREF, JSON.stringify(Object.assign(prefGet(), o))); } catch (e) {} };

  /* ---------- catálogo ficticio ---------- */
  const ICON = {
    vinilo: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="1.8" fill="currentColor"/></svg>',
    cassette: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="52" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="16" y="22" width="32" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="28" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="28" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 50l4-10h16l4 10" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>',
    audio: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x="8" y="36" width="10" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="46" y="36" width="10" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
    instrumento: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="18" width="54" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 18v30M27 18v30M38 18v30M49 18v30" stroke="currentColor" stroke-width="2"/><path d="M12 18v16h8V18M34 18v16h8V18" fill="currentColor"/></svg>',
    merch: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 10 8 18l6 12 8-4v28h20V26l8 4 6-12-14-8c-2 5-6 7-10 7s-8-2-10-7Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  };
  const CATS = [['todos', 'Todo'], ['vinilo', 'Vinilos'], ['cassette', 'Cassettes'], ['audio', 'Audio'], ['instrumento', 'Instrumentos'], ['merch', 'Ropa y extras']];
  const CAT = [
    ['v1', 'vinilo', 'Vinilo «Autopista de Neón»', 'Edición de ejemplo en color magenta, 12 pulgadas.', 549, 1],
    ['v2', 'vinilo', 'Vinilo «Noches de Arcade»', 'Sintetizadores y baterías electrónicas. Disco ficticio.', 499, 0],
    ['c1', 'cassette', 'Cassette «Cinta Mixta 84»', 'Lado A y lado B, para el walkman que tienes en un cajón.', 149, 1],
    ['c2', 'cassette', 'Pack de 5 cassettes vírgenes', 'Para grabar tu propia mezcla, como antes.', 229, 0],
    ['a1', 'audio', 'Audífonos Retro Estudio', 'Diadema acolchada, cable desmontable.', 1299, 1],
    ['a2', 'audio', 'Bocina Boombox Mini', 'Bluetooth, 8 horas de batería (dato de ejemplo).', 899, 0],
    ['a3', 'audio', 'Reproductor de cassette portátil', 'Radio AM/FM y salida de audífonos.', 699, 0],
    ['i1', 'instrumento', 'Teclado sintetizador de 37 teclas', 'Sonidos de bajo, pad y lead para empezar.', 2499, 1],
    ['i2', 'instrumento', 'Ukulele soprano', 'Madera clara, funda incluida.', 899, 0],
    ['m1', 'merch', 'Playera «Neón Beat»', 'Algodón, estampado que brilla bajo luz negra.', 349, 0],
    ['m2', 'merch', 'Cable jack 3 m', 'Para conectar tu teclado o tu guitarra.', 119, 0],
  ].map(([id, cat, name, desc, price, hot]) => ({ id, cat, name, desc, price, hot }));
  const prod = (id) => CAT.find((p) => p.id === id);

  /* ---------- enlaces de YouTube ---------- */
  function ytId(u) {
    u = (u || '').trim(); if (/^[\w-]{11}$/.test(u)) return u;
    try {
      const x = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u), h = x.hostname.replace(/^(www|m|music)\./, ''); let m = null;
      if (h === 'youtu.be') m = x.pathname.slice(1).split('/')[0];
      else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
        if (x.pathname === '/watch') m = x.searchParams.get('v');
        else { const p = x.pathname.split('/'); if (['embed', 'shorts', 'live', 'v'].includes(p[1])) m = p[2]; }
      }
      return m && /^[\w-]{11}$/.test(m) ? m : null;
    } catch (e) { return null; }
  }
  async function fetchTitle(id) {
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 5000);
      const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { signal: c.signal });
      clearTimeout(t); if (!r.ok) return null; const j = await r.json(); return { title: j.title, author: j.author_name };
    } catch (e) { return null; }
  }
  const thumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

  /* ---------- carga de datos ---------- */
  async function load() {
    [S.songs, S.lists, S.cart, S.orders] = await Promise.all(['songs', 'lists', 'cart', 'orders'].map((s) => DB.all(s).catch(() => [])));
    S.songs.sort((a, b) => a.id - b.id); S.orders.sort((a, b) => b.id - a.id);
    paintAll(); paintStore2();
  }

  /* ---------- pestañas ---------- */
  function view(v) {
    S.view = v;
    $$('[data-mx-view]').forEach((s) => { s.hidden = s.dataset.mxView !== v; });
    $$('[data-mx-tab]').forEach((b) => { const on = b.dataset.mxTab === v; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  }
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-mx-tab]'); if (t) { view(t.dataset.mxTab); scrollTo(0, 0); } });

  /* ---------- reproductor ---------- */
  /* Control del reproductor SIN cargar el script externo de YouTube: el iframe oficial se maneja con postMessage
     (el mismo protocolo que usa su API), así funciona aunque la página no pueda descargar scripts de youtube.com. */
  let yt = null, tick = null, frameWin = null, watchdog = null, got = false;
  const st = { t: 0, d: 0, s: -1 }, YT_ORIGIN = 'https://www.youtube-nocookie.com';
  function cmd(func, args) { if (frameWin) { try { frameWin.postMessage(JSON.stringify({ event: 'command', func, args: args || [] }), YT_ORIGIN); } catch (e) {} } }
  const shim = { getDuration: () => st.d, getCurrentTime: () => st.t, getPlayerState: () => st.s, pauseVideo: () => cmd('pauseVideo'), playVideo: () => cmd('playVideo'), stopVideo: () => cmd('stopVideo'), setVolume: (v) => cmd('setVolume', [v]), seekTo: (t) => { cmd('seekTo', [t, true]); st.t = t; } };
  window.addEventListener('message', (e) => {
    if (e.origin !== YT_ORIGIN || !frameWin || e.source !== frameWin) return;
    let d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } } if (!d || !d.event) return;
    got = true; clearTimeout(watchdog); if (S.msgKind === 'wait') setMsg('');
    if (d.event === 'onError') return onErr({ data: d.info });
    if (d.event === 'onStateChange') return onState({ data: d.info });
    const i = d.info || {};
    if (i.currentTime != null) st.t = i.currentTime; if (i.duration) st.d = i.duration;
    if (i.playerState != null && i.playerState !== st.s) { st.s = i.playerState; onState({ data: i.playerState }); }
  });
  const ash = { getDuration: () => (isFinite(audio.duration) ? audio.duration : 0), getCurrentTime: () => audio.currentTime || 0, getPlayerState: () => (audio.paused ? 2 : 1), pauseVideo: () => audio.pause(), playVideo: () => { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }, stopVideo: () => audio.pause(), setVolume: (v) => { audio.volume = Math.max(0, Math.min(1, v / 100)); }, seekTo: (t) => { try { audio.currentTime = Math.max(0, t); } catch (e) {} } };
  const cur = () => S.songs.find((x) => x.id === S.cur);
  function setMsg(t, kind) { if (!t) S.msgKind = ''; const m = $('#mxMsg'); m.textContent = t || ''; m.dataset.kind = kind || ''; m.hidden = !t; }
  function setPlaying(on) { S.playing = on; $('.mx-stage').classList.toggle('playing', on); const b = $('#mxPlay'); b.setAttribute('aria-label', on ? 'Pausar' : 'Reproducir'); b.innerHTML = on ? '❚❚' : '▶'; }
  function openLink(id) { return `<a class="btn btn-neon btn-sm cyan" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Abrir en YouTube</a>`; }

  function stopYT() { clearTimeout(watchdog); frameWin = null; const f = $('#mxHost iframe'); if (f) f.remove(); }
  function stopLocal() { try { audio.pause(); } catch (e) {} }
  function play(id) {
    const s = S.songs.find((x) => x.id === id); if (!s) return;
    S.cur = id; setMsg(''); if (!S.queue.includes(id)) S.queue = queueFor();
    if (s.kind === 'local') { stopYT(); paintNow(); paintSongs(); return playLocal(s); }
    stopLocal(); $('.mx-stage').classList.remove('local'); eqNote(); paintNow(); paintSongs(); vizStop(); setSession(s); updDl();
    const host = $('#mxHost'); $('.mx-stage').classList.add('loaded'); st.t = 0; st.d = 0; st.s = -1; got = false; clearTimeout(watchdog);
    const q = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, enablejsapi: 1 }); if (/^https?:$/.test(location.protocol)) q.set('origin', location.origin);
    host.innerHTML = `<iframe title="Reproductor de YouTube: ${esc(s.title)}" src="${YT_ORIGIN}/embed/${s.vid}?${q}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    const f = host.firstChild; frameWin = f.contentWindow; yt = shim;
    const hello = () => { try { frameWin.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT_ORIGIN); } catch (e) {} };
    f.addEventListener('load', () => { hello(); let n = 0; const iv = setInterval(() => { if (got || ++n > 8) clearInterval(iv); else hello(); }, 600); });
    setPlaying(true); startTick();
    watchdog = setTimeout(() => { if (!got) { S.msgKind = 'wait'; setMsg('YouTube no ha respondido. Si ves el video, puedes seguir; si ves un error o una pantalla en blanco, este visor lo está bloqueando o el dueño no permite incrustarlo: ábrelo en YouTube. En la PWA instalada con conexión funciona completo.', 'info'); $('#mxMsg').insertAdjacentHTML('beforeend', ' ' + openLink(s.vid)); } }, 9000);
  }
  function onState(e) { const st = e.data; if (st === 1) setPlaying(true); else if (st === 2 || st === -1 || st === 5) setPlaying(false); else if (st === 0) { setPlaying(false); next(true); } }
  function onErr(e) {
    const c = e.data, s = cur(); setPlaying(false);
    const why = { 2: 'El enlace no es válido.', 5: 'Tu navegador no pudo reproducir este video.', 100: 'El video fue eliminado o es privado.', 101: 'El dueño no permite reproducirlo fuera de YouTube.', 150: 'El dueño no permite reproducirlo fuera de YouTube.', 153: 'YouTube no pudo verificar el origen de la página (error 153).' }[c] || 'YouTube no pudo reproducirlo.';
    setMsg(`${why} (código ${c}). Puedes abrirlo en YouTube o pasar al siguiente.`, 'err'); $('#mxMsg').insertAdjacentHTML('beforeend', ' ' + (s ? openLink(s.vid) : ''));
  }
  function startTick() { clearInterval(tick); tick = setInterval(() => { if (!yt || !yt.getDuration) return; const d = yt.getDuration() || 0, t = yt.getCurrentTime() || 0; $('#mxBar').style.width = (d ? (t / d) * 100 : 0) + '%'; $('#mxTime').textContent = fmt(t) + ' / ' + fmt(d); $('#mxSeek').setAttribute('aria-valuenow', Math.round(d ? (t / d) * 100 : 0)); $('#mxSeek').setAttribute('aria-valuetext', fmt(t) + ' / ' + fmt(d)); }, 500); }
  const fmt = (s) => { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function baseSongs() { return S.listId === 'all' ? S.songs.slice() : (S.lists.find((l) => l.id === S.listId) || { songIds: [] }).songIds.map((i) => S.songs.find((x) => x.id === i)).filter(Boolean); }
  function queueFor() {
    let a = baseSongs(); const q = S.lq.trim().toLowerCase();
    if (q) a = a.filter((x) => (x.title + ' ' + (x.author || '')).toLowerCase().includes(q));
    if (S.lsort === 'title') a.sort((x, y) => x.title.localeCompare(y.title, 'es'));
    else if (S.lsort === 'kind') a.sort((x, y) => (y.kind === 'local') - (x.kind === 'local'));
    return a.map((x) => x.id);
  }
  function next(auto) {
    if (auto && S.sleepEnd) { sleepOff(); setPlaying(false); say('Temporizador: la música se detuvo al terminar la canción.'); return; }
    const q = S.queue.length ? S.queue : queueFor(); if (!q.length) return;
    if (auto && S.repeat === 'one') return play(S.cur);
    let i = q.indexOf(S.cur);
    if (S.shuffle && q.length > 1) { let n; do { n = Math.floor(Math.random() * q.length); } while (n === i); return play(q[n]); }
    if (i + 1 >= q.length) { if (auto && S.repeat === 'off') return; i = -1; }
    play(q[i + 1]);
  }
  function prev() { const q = S.queue.length ? S.queue : queueFor(); if (!q.length) return; if (yt && yt.getCurrentTime && yt.getCurrentTime() > 4) return yt.seekTo(0); const i = q.indexOf(S.cur); play(q[(i <= 0 ? q.length : i) - 1]); }

  $('#mxPlay').addEventListener('click', () => {
    if (!S.cur) { const q = queueFor(); if (q.length) { S.queue = q; play(q[0]); } else say('Agrega un enlace de YouTube primero.'); return; }
    if (yt && yt.getPlayerState) { S.playing ? yt.pauseVideo() : yt.playVideo(); }
  });
  $('#mxNext').addEventListener('click', () => next(false)); $('#mxPrev').addEventListener('click', prev);
  $('#mxShuf').addEventListener('click', (e) => { S.shuffle = !S.shuffle; e.currentTarget.setAttribute('aria-pressed', S.shuffle); e.currentTarget.classList.toggle('on', S.shuffle); });
  $('#mxRep').addEventListener('click', (e) => { S.repeat = { off: 'all', all: 'one', one: 'off' }[S.repeat]; const b = e.currentTarget; b.dataset.mode = S.repeat; b.classList.toggle('on', S.repeat !== 'off'); b.setAttribute('aria-label', 'Repetir: ' + { off: 'apagado', all: 'toda la lista', one: 'una canción' }[S.repeat]); b.textContent = S.repeat === 'one' ? '↻1' : '↻'; });
  $('#mxVol').addEventListener('input', (e) => { const v = +e.target.value; ash.setVolume(v); cmd('setVolume', [v]); prefSet({ vol: v }); });
  $('#mxSeek').addEventListener('click', (e) => { if (!yt || !yt.getDuration) return; const r = e.currentTarget.getBoundingClientRect(); yt.seekTo(((e.clientX - r.left) / r.width) * yt.getDuration(), true); });
  $('#mxSeek').addEventListener('keydown', (e) => { if (!yt || !yt.getCurrentTime) return; if (e.key === 'ArrowRight') yt.seekTo(yt.getCurrentTime() + 5, true); if (e.key === 'ArrowLeft') yt.seekTo(Math.max(0, yt.getCurrentTime() - 5), true); });

  /* pausar al salir de la app */
  document.addEventListener('jd:route', (e) => { if (e.detail !== 'musica') { try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {} stopLocal(); vizStop(); const f = $('#mxHost iframe'); if (f) { f.remove(); setPlaying(false); } } });

  /* ---------- agregar enlaces ---------- */
  const F = { url: $('#mxUrl'), name: $('#mxName') }, urlErr = $('#mxUrlErr');
  function urlCheck(force) {
    const v = F.url.value.trim(); let m = '';
    if (!v) m = force ? 'Pega un enlace de YouTube, por ejemplo https://www.youtube.com/watch?v=… o https://youtu.be/…' : '';
    else if (!ytId(v)) m = 'Ese enlace no parece de un video de YouTube. Prueba con youtube.com/watch?v=… o youtu.be/…';
    else if (S.songs.some((x) => x.vid === ytId(v))) m = 'Ese video ya está en tu biblioteca.';
    F.url.classList.toggle('is-invalid', !!m); urlErr.textContent = m; F.url.setAttribute('aria-invalid', !!m); return !m;
  }
  F.url.addEventListener('blur', () => urlCheck(false));
  let quietU = false;
  F.url.addEventListener('focus', () => { if (!quietU && F.url.classList.contains('is-invalid')) { F.url.classList.remove('is-invalid'); urlErr.textContent = ''; } });
  $('#mxAdd').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!urlCheck(true)) { quietU = true; F.url.focus(); setTimeout(() => { quietU = false; }, 0); return; }
    const vid = ytId(F.url.value), btn = $('#mxAddBtn'); btn.textContent = 'Guardando…';
    const info = await fetchTitle(vid);
    const row = { vid, title: F.name.value.trim() || (info && info.title) || 'Video ' + vid, author: (info && info.author) || '', added: new Date().toISOString() };
    try { row.id = await DB.put('songs', row); S.songs.push(row); } catch (x) { btn.textContent = 'Guardar enlace'; say('No se pudo guardar en este navegador.'); return; }
    F.url.value = ''; F.name.value = ''; btn.textContent = 'Guardar enlace';
    say(info ? 'Enlace guardado: ' + row.title : 'Enlace guardado. No pude leer el título (sin conexión o bloqueado); puedes ponerle nombre al agregarlo.');
    paintAll(); if (!S.cur) { S.queue = queueFor(); play(row.id); }
  });

  /* ---------- biblioteca y listas ---------- */
  function paintSongs() {
    const ids = queueFor(), box = $('#mxSongs'), list = S.lists.find((l) => l.id === S.listId);
    $('#mxCount').textContent = ids.length + (ids.length === 1 ? ' canción' : ' canciones');
    $('#mxListTitle').textContent = list ? list.name : 'Todas las canciones';
    $('#mxDelList').hidden = !list;
    if (!ids.length) { box.innerHTML = `<li class="mx-empty">${S.lq.trim() && baseSongs().length ? 'Ninguna canción coincide con tu búsqueda.' : S.songs.length ? 'Esta lista aún no tiene canciones. Usa «+ Lista» en cualquier canción.' : 'Aún no hay canciones. Pega un enlace de YouTube o carga música de tu dispositivo.'}</li>`; return; }
    box.innerHTML = ids.map((id) => { const s = S.songs.find((x) => x.id === id), on = id === S.cur; return `<li class="mx-song${on ? ' on' : ''}" data-id="${id}"><button type="button" class="mx-thumb${s.kind === 'local' ? ' note' : ''}" data-act="play" aria-label="Reproducir ${esc(s.title)}">${s.kind === 'local' ? NOTE : `<img src="${thumb(s.vid)}" alt="" width="96" height="54" loading="lazy" onerror="this.style.visibility='hidden'">`}<span aria-hidden="true">${on && S.playing ? '❚❚' : '▶'}</span></button><div class="mx-meta"><b>${esc(s.title)}${s.kind === 'local' ? '<span class="mx-tag">Mi dispositivo</span>' : ''}</b><small>${s.kind === 'local' ? esc(fmtMB(s.size) + (s.dur ? ' · ' + fmt(s.dur) : '')) : esc(s.author || 'YouTube')}</small></div><div class="mx-acts"><button type="button" class="btn btn-neon btn-sm" data-act="lists">+ Lista</button><button type="button" class="btn btn-neon btn-sm pink" data-act="del" aria-label="Quitar ${esc(s.title)}">✕</button></div></li>`; }).join('');
  }
  function paintLists() {
    const mk = (id, n, c) => `<button type="button" class="mx-list${S.listId === id ? ' on' : ''}" data-list="${id}">${esc(n)}<small>${c}</small></button>`;
    $('#mxLists').innerHTML = mk('all', 'Todas', S.songs.length) + S.lists.map((l) => mk(l.id, l.name, l.songIds.filter((i) => S.songs.some((x) => x.id === i)).length)).join('');
  }
  function paintNow() {
    const s = cur(); $('#mxNow').textContent = s ? s.title : 'Nada en reproducción'; $('#mxBy').textContent = s ? (s.kind === 'local' ? 'Música de tu dispositivo' : (s.author || 'YouTube')) : 'Pega un enlace de YouTube o carga música de tu dispositivo para empezar';
    const a = $('#mxOpen'); a.hidden = !s || s.kind === 'local'; if (s && s.kind !== 'local') a.href = 'https://www.youtube.com/watch?v=' + s.vid;
    updQueue();
  }
  root.addEventListener('click', async (e) => {
    const li = e.target.closest('.mx-song'), act = e.target.closest('[data-act]');
    if (li && act) {
      const id = +li.dataset.id;
      if (act.dataset.act === 'play') { S.queue = queueFor(); play(id); }
      if (act.dataset.act === 'del') confirmBox('Quitar canción', 'Se quitará de tu biblioteca y de todas las listas. Si es un video, seguirá en YouTube; si es un archivo de tu dispositivo, se borra de este navegador (el original en tu equipo no se toca).', 'Sí, quitar', async () => { const gone = S.songs.find((x) => x.id === id); await DB.del('songs', id); if (gone && gone.kind === 'local') await DB.del('tracks', gone.trackId).catch(() => {}); S.songs = S.songs.filter((x) => x.id !== id); for (const l of S.lists) if (l.songIds.includes(id)) { l.songIds = l.songIds.filter((i) => i !== id); await DB.put('lists', l); } if (S.cur === id) { S.cur = null; if (yt && yt.stopVideo) yt.stopVideo(); stopLocal(); vizStop(); setPlaying(false); $('.mx-stage').classList.remove('loaded', 'local'); eqNote(); updDl(); } S.queue = []; paintAll(); say('Canción quitada.'); });
      if (act.dataset.act === 'lists') openListModal(id);
    }
    const l = e.target.closest('[data-list]'); if (l) { S.listId = l.dataset.list === 'all' ? 'all' : +l.dataset.list; S.queue = []; paintLists(); paintSongs(); }
  });
  $('#mxNewList').addEventListener('submit', async (e) => {
    e.preventDefault(); const i = $('#mxListName'), n = i.value.trim();
    if (!n) { i.classList.add('is-invalid'); $('#mxListErr').textContent = 'Escribe un nombre para la lista.'; return; }
    if (S.lists.length >= 2 && !JD_PLAN.gate('El plan gratis permite 2 listas de reproducción. Con Pro creas las que quieras.')) return;
    if (S.lists.some((x) => x.name.toLowerCase() === n.toLowerCase())) { i.classList.add('is-invalid'); $('#mxListErr').textContent = 'Ya tienes una lista con ese nombre.'; return; }
    const row = { name: n, songIds: [], created: new Date().toISOString() }; row.id = await DB.put('lists', row); S.lists.push(row); i.value = ''; S.listId = row.id; S.queue = []; paintAll(); say('Lista «' + n + '» creada.');
  });
  $('#mxListName').addEventListener('focus', (e) => { e.target.classList.remove('is-invalid'); $('#mxListErr').textContent = ''; });
  $('#mxDelList').addEventListener('click', () => { const l = S.lists.find((x) => x.id === S.listId); if (!l) return; confirmBox('Eliminar lista', `Se eliminará «${l.name}». Las canciones siguen en tu biblioteca.`, 'Sí, eliminar', async () => { await DB.del('lists', l.id); S.lists = S.lists.filter((x) => x.id !== l.id); S.listId = 'all'; S.queue = []; paintAll(); say('Lista eliminada.'); }); });
  $('#mxPlayList').addEventListener('click', () => { const q = queueFor(); if (!q.length) { say('Esta lista no tiene canciones todavía.'); return; } S.queue = q; play(q[0]); });

  /* modal: agregar a listas */
  let listSong = null;
  function openListModal(id) {
    listSong = id; const s = S.songs.find((x) => x.id === id); $('#mxLmSong').textContent = s.title;
    $('#mxLmBody').innerHTML = S.lists.length ? S.lists.map((l) => `<label class="mx-check"><input type="checkbox" class="form-check-input" data-lid="${l.id}"${l.songIds.includes(id) ? ' checked' : ''}> <span>${esc(l.name)}</span></label>`).join('') : '<p class="mx-empty m-0">Aún no tienes listas. Crea una en la columna «Listas» y vuelve a intentarlo.</p>';
    K.modal('mxListModal').show();
  }
  document.getElementById('mxListModal').addEventListener('change', async (e) => {
    const c = e.target.closest('[data-lid]'); if (!c) return; const l = S.lists.find((x) => x.id === +c.dataset.lid);
    l.songIds = c.checked ? l.songIds.concat(listSong) : l.songIds.filter((i) => i !== listSong); await DB.put('lists', l); paintLists(); paintSongs();
  });

  /* confirmación */
  let okFn = null;
  function confirmBox(t, p, label, fn) { $('#mxCfT').textContent = t; $('#mxCfP').textContent = p; $('#mxCfOk').textContent = label; okFn = fn; K.modal('mxConfirm').show(); }
  document.getElementById('mxCfOk').addEventListener('click', async () => { K.modal('mxConfirm').hide(); if (okFn) { const f = okFn; okFn = null; await f(); } });

  /* ---------- tienda ---------- */
  function paintStore() {
    $('#mxCats').innerHTML = CATS.map(([k, n]) => `<button type="button" class="mx-chip${S.cat === k ? ' on' : ''}" data-cat="${k}" aria-pressed="${S.cat === k}">${n}</button>`).join('');
    let a = CAT.filter((p) => (S.cat === 'todos' || p.cat === S.cat) && (!S.q || (p.name + ' ' + p.desc).toLowerCase().includes(S.q)));
    if (S.sort === 'asc') a.sort((x, y) => x.price - y.price); else if (S.sort === 'desc') a.sort((x, y) => y.price - x.price); else a.sort((x, y) => y.hot - x.hot);
    $('#mxFound').textContent = a.length + (a.length === 1 ? ' producto' : ' productos');
    $('#mxGrid').innerHTML = a.length ? a.map((p) => { const n = (S.cart.find((c) => c.id === p.id) || {}).qty || 0; return `<div class="col"><article class="mx-card h-100"><div class="mx-ico ${p.cat}">${ICON[p.cat]}${p.hot ? '<span class="mx-hot">Favorito</span>' : ''}</div><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="mx-buy"><b class="mx-price">${money(p.price)}</b><button type="button" class="btn btn-neon pink btn-sm" data-add="${p.id}">${n ? 'Agregar otro (' + n + ')' : 'Agregar'}</button></div></article></div>`; }).join('') : '<div class="col-12"><p class="mx-empty">Nada coincide con tu búsqueda. Prueba otra palabra o «Todo».</p></div>';
  }
  $('#mxCats').addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (c) { S.cat = c.dataset.cat; paintStore(); } });
  $('#mxQ').addEventListener('input', (e) => { S.q = e.target.value.trim().toLowerCase(); paintStore(); });
  $('#mxSort').addEventListener('change', (e) => { S.sort = e.target.value; paintStore(); });
  $('#mxGrid').addEventListener('click', async (e) => { const b = e.target.closest('[data-add]'); if (!b) return; await addCart(b.dataset.add, 1); say('«' + prod(b.dataset.add).name + '» agregado al carrito.'); });
  async function addCart(id, d) {
    let it = S.cart.find((c) => c.id === id);
    if (!it) { if (d < 0) return; it = { id, qty: 0 }; S.cart.push(it); }
    it.qty += d; if (it.qty <= 0) { S.cart = S.cart.filter((c) => c.id !== id); await DB.del('cart', id); } else await DB.put('cart', it);
    paintStore(); paintCart();
  }
  const total = () => S.cart.reduce((t, c) => t + prod(c.id).price * c.qty, 0), units = () => S.cart.reduce((t, c) => t + c.qty, 0);
  function paintCart() {
    const n = units(); $$('[data-mx-badge]').forEach((b) => { b.textContent = n; b.hidden = !n; });
    const box = $('#mxCartRows');
    box.innerHTML = S.cart.length ? S.cart.map((c) => { const p = prod(c.id); return `<li class="mx-row"><div class="mx-ico sm ${p.cat}">${ICON[p.cat]}</div><div class="mx-meta"><b>${esc(p.name)}</b><small>${money(p.price)} c/u</small></div><div class="mx-qty"><button type="button" class="btn btn-neon btn-sm" data-q="${c.id}" data-d="-1" aria-label="Quitar uno de ${esc(p.name)}">−</button><b class="mono" aria-live="polite">${c.qty}</b><button type="button" class="btn btn-neon btn-sm" data-q="${c.id}" data-d="1" aria-label="Agregar uno de ${esc(p.name)}">+</button></div><b class="mx-price">${money(p.price * c.qty)}</b></li>`; }).join('') : '<li class="mx-empty">Tu carrito está vacío. Ve a la tienda y elige algo.</li>';
    $('#mxTotal').textContent = money(total()); $('#mxUnits').textContent = n + (n === 1 ? ' artículo' : ' artículos');
  }
  $('#mxCartRows').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) addCart(b.dataset.q, +b.dataset.d); });
  $('#mxEmpty').addEventListener('click', () => { if (!S.cart.length) return; confirmBox('Vaciar carrito', 'Se quitarán todos los artículos del carrito.', 'Sí, vaciar', async () => { await DB.clear('cart'); S.cart = []; paintStore(); paintCart(); }); });
  $('#mxCheckout').addEventListener('click', () => { if (!S.cart.length) { say('Agrega algo al carrito primero.'); return; } $('#mxCoSum').textContent = units() + ' artículo(s) · ' + money(total()); K.modal('mxCoModal').show(); });

  /* pedido (demostración): valida al salir del campo */
  let quiet = false;
  const co = { name: $('#mxCoName'), via: $('#mxCoVia') };
  function coCheck(el, force) { const v = el.value.trim(); let m = ''; if (el === co.name) { if (!v && force) m = 'Escribe tu nombre.'; else if (v && v.length < 3) m = 'Escribe tu nombre completo.'; } else if (!v) { if (force) m = 'Déjanos un correo o un teléfono de 10 dígitos.'; } else if (!/^\S+@\S+\.\S+$/.test(v) && v.replace(/\D/g, '').length !== 10) m = 'Usa un correo como nombre@dominio.com o un teléfono de 10 dígitos.'; el.classList.toggle('is-invalid', !!m); document.getElementById(el.id + 'Err').textContent = m; return !m; }
  Object.values(co).forEach((el) => { el.addEventListener('blur', () => coCheck(el, el === co.name ? false : false)); el.addEventListener('focus', () => { if (quiet) return; el.classList.remove('is-invalid'); document.getElementById(el.id + 'Err').textContent = ''; }); });
  document.getElementById('mxCoForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const a = coCheck(co.name, true), b = coCheck(co.via, true); if (!a || !b) { quiet = true; (a ? co.via : co.name).focus(); setTimeout(() => { quiet = false; }, 0); return; }
    const row = { name: co.name.value.trim(), contact: co.via.value.trim(), items: S.cart.map((c) => ({ id: c.id, name: prod(c.id).name, qty: c.qty, price: prod(c.id).price })), total: total(), date: new Date().toISOString() };
    row.id = await DB.put('orders', row); row.code = 'NB-' + String(row.id).padStart(4, '0'); await DB.put('orders', row);
    S.orders.unshift(row); await DB.clear('cart'); S.cart = []; co.name.value = ''; co.via.value = ''; K.modal('mxCoModal').hide(); paintStore(); paintCart(); paintOrders(); view('orders'); say('Pedido ' + row.code + ' guardado en este dispositivo. Es una demostración: no se cobró ni se enviará nada.');
  });
  function paintOrders() {
    $('#mxOrders').innerHTML = S.orders.length ? S.orders.map((o) => `<li class="mx-order"><div class="d-flex justify-content-between gap-2 flex-wrap"><b class="mx-code">${esc(o.code || 'NB-' + o.id)}</b><span class="mono small">${new Date(o.date).toLocaleString(JD_I18N.loc(), { dateStyle: 'medium', timeStyle: 'short' })}</span></div><p class="m-0">${esc(o.name)} · ${esc(o.contact)}</p><ul class="mx-items">${o.items.map((i) => `<li>${i.qty} × ${esc(i.name)}<span class="mono">${money(i.qty * i.price)}</span></li>`).join('')}</ul><div class="d-flex justify-content-between"><span>Total</span><b class="mx-price">${money(o.total)}</b></div></li>`).join('') : '<li class="mx-empty">Aún no hay pedidos. Cuando termines una compra de demostración aparecerá aquí.</li>';
  }
  $('#mxClearOrders').addEventListener('click', () => { if (!S.orders.length) return; confirmBox('Borrar pedidos', 'Se borrará el historial de pedidos de demostración de este dispositivo.', 'Sí, borrar', async () => { await DB.clear('orders'); S.orders = []; paintOrders(); say('Historial borrado.'); }); });


  /* ---------- canciones de ejemplo: enlaces a videos de música libre en los canales oficiales de sus autores ---------- */
  const SAMPLES = [
    ['ooTc7sJfSek', 'Neon (synthwave)', 'Scott Buckley'],
    ['07TMAIFU23E', 'Twilight Echo (synthwave)', 'Scott Buckley'],
    ['Z-bi29z4Z1k', 'Pixelland', 'Kevin MacLeod'],
    ['EgnDGb4OqUM', 'Universal', 'Kevin MacLeod'],
    ['HNyT5c_awhM', 'The Lift', 'Kevin MacLeod'],
    ['5j8D6lOUM3U', 'Mighty Like Us', 'Kevin MacLeod'],
    ['Yy-NyPTRYU8', 'Exit the Premises', 'Kevin MacLeod'],
    ['NXJAcAf7ais', 'Ultra Polka', 'Kevin MacLeod'],
  ];
  $('#mxExBtn').addEventListener('click', async () => {
    let added = 0; const ids = [];
    for (const [vid, title, author] of SAMPLES) {
      let s = S.songs.find((x) => x.vid === vid);
      if (!s) { s = { vid, title, author, added: new Date().toISOString() }; s.id = await DB.put('songs', s); S.songs.push(s); added++; }
      ids.push(s.id);
    }
    let l = S.lists.find((x) => x.name === 'Synthwave de ejemplo');
    if (!l) { l = { name: 'Synthwave de ejemplo', songIds: [], created: new Date().toISOString() }; l.id = await DB.put('lists', l); S.lists.push(l); }
    l.songIds = Array.from(new Set(l.songIds.concat(ids))); await DB.put('lists', l);
    S.listId = l.id; S.queue = []; paintAll();
    say(added ? 'Se agregaron ' + added + ' canciones de ejemplo a la lista «Synthwave de ejemplo».' : 'Las canciones de ejemplo ya estaban en tu biblioteca.');
  });

  /* =====================================================================
     ETAPA 2: música de tu dispositivo, ecualizador, descarga y extras
     ===================================================================== */
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.5" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="16" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const fmtMB = (n) => ((n || 0) / 1048576).toFixed(n && n < 10485760 ? 1 : 0).replace(/\.0$/, '') + ' MB';
  const fmtDb = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' dB';
  const safeName = (t) => String(t).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'cancion';

  /* ---- ecualizador (Web Audio) ---- */
  const FREQS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const PRESETS = { plano: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bajos: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0], agudos: [0, 0, 0, 0, 0, 1, 2, 4, 5, 6], rock: [4, 3, 2, -1, -2, -1, 2, 3, 4, 4], pop: [-1, 0, 2, 3, 3, 2, 0, -1, -1, -2], electro: [5, 4, 1, 0, -2, 2, 1, 1, 4, 5], voz: [-4, -3, -2, 0, 3, 4, 4, 2, 0, -2], loud: [5, 3, 0, -1, -1, -1, 0, -1, 3, 4] };
  const autoPre = (g) => -Math.round(Math.max(0, ...g)) / 2;
  const EQ = { on: true, pre: 0, g: PRESETS.plano.slice(), preset: 'plano' };
  { const sv = prefGet().eq; if (sv && Array.isArray(sv.g) && sv.g.length === 10 && sv.g.every((x) => typeof x === 'number' && x >= -12 && x <= 12)) { EQ.g = sv.g.slice(); EQ.on = sv.on !== false; EQ.pre = Math.max(-12, Math.min(12, +sv.pre || 0)); EQ.preset = sv.preset === 'custom' || PRESETS[sv.preset] ? sv.preset : 'custom'; } }
  const filterType = (i) => (i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking');
  let AC = null, chain = null, analyser = null, acFail = false;
  function ensureAudio() {
    if (AC) return AC; if (acFail) return null;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) { acFail = true; return null; }
    try {
      AC = new C(); const src = AC.createMediaElementSource(audio), pre = AC.createGain();
      const fs = FREQS.map((f, i) => { const b = AC.createBiquadFilter(); b.type = filterType(i); b.frequency.value = f; if (b.type === 'peaking') b.Q.value = 1.4; return b; });
      analyser = AC.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.78;
      let n = src; n.connect(pre); n = pre; fs.forEach((f) => { n.connect(f); n = f; }); n.connect(analyser); analyser.connect(AC.destination);
      chain = { pre, fs }; applyEq();
    } catch (e) { AC = null; acFail = true; return null; }
    return AC;
  }
  function applyEq() {
    if (!chain) return; const t = AC.currentTime;
    chain.pre.gain.setTargetAtTime(Math.pow(10, (EQ.on ? EQ.pre : 0) / 20), t, 0.015);
    chain.fs.forEach((f, i) => f.gain.setTargetAtTime(EQ.on ? EQ.g[i] : 0, t, 0.015));
  }
  function eqUi() {
    $('#mxEqOn').checked = EQ.on; $('#mxPreset').value = EQ.preset; $('#mxPre').value = EQ.pre; $('#mxPreV').textContent = fmtDb(EQ.pre);
    EQ.g.forEach((v, i) => { const r = $('#mxB' + i); r.value = v; r.setAttribute('aria-valuetext', fmtDb(v)); $('#mxBv' + i).textContent = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); });
    $('#mxPre').setAttribute('aria-valuetext', fmtDb(EQ.pre));
  }
  /* Plan gratis: ajuste manual del ecualizador bloqueado (los ajustes predefinidos sí funcionan) */
  function planUi() { const p = JD_PLAN.isPro(); $$('[data-band]').forEach((r) => { r.disabled = !p; }); $('#mxPre').disabled = !p; $('#mxEq').classList.toggle('locked', !p);
    const l = $('#mxEqLock'); if (l) l.hidden = p; document.querySelectorAll('[data-pro-lock]').forEach((e) => { e.hidden = p; }); }
  const eqSave = () => prefSet({ eq: { on: EQ.on, pre: EQ.pre, g: EQ.g, preset: EQ.preset } });
  function eqNote() {
    const n = $('#mxEqNote'), s = cur(); let k = 'none', t = 'Carga o elige una canción de tu dispositivo para usar el ecualizador y ver el espectro.';
    if (s && s.kind !== 'local') { k = 'yt'; t = 'El ecualizador no se aplica a videos de YouTube: su audio llega protegido dentro del reproductor de YouTube y el navegador no permite modificarlo. Elige una canción de tu dispositivo.'; }
    else if (s && acFail) { k = 'yt'; t = 'Este navegador no permite procesar el audio, así que el ecualizador no está disponible.'; }
    else if (s) { k = 'ok'; t = EQ.on ? 'Ecualizador aplicado a «' + s.title + '».' : 'Ecualizador apagado: suena el audio original de «' + s.title + '».'; }
    n.dataset.kind = k; n.textContent = t;
  }
  $('#mxEqOn').addEventListener('change', (e) => { EQ.on = e.target.checked; applyEq(); eqSave(); eqNote(); });
  $('#mxPreset').addEventListener('change', (e) => { const v = e.target.value; EQ.preset = v; if (PRESETS[v]) { EQ.g = PRESETS[v].slice(); EQ.pre = autoPre(EQ.g); } eqUi(); applyEq(); eqSave(); });
  $('#mxEqReset').addEventListener('click', () => { EQ.preset = 'plano'; EQ.g = PRESETS.plano.slice(); EQ.pre = 0; EQ.on = true; eqUi(); applyEq(); eqSave(); eqNote(); say('Ecualizador restablecido.'); });
  $('#mxPre').addEventListener('input', (e) => { EQ.pre = +e.target.value; $('#mxPreV').textContent = fmtDb(EQ.pre); e.target.setAttribute('aria-valuetext', fmtDb(EQ.pre)); applyEq(); eqSave(); });
  $$('[data-band]').forEach((r) => r.addEventListener('input', () => { const i = +r.dataset.band; EQ.g[i] = +r.value; EQ.preset = 'custom'; $('#mxPreset').value = 'custom'; $('#mxBv' + i).textContent = (EQ.g[i] > 0 ? '+' : EQ.g[i] < 0 ? '−' : '') + Math.abs(EQ.g[i]); r.setAttribute('aria-valuetext', fmtDb(EQ.g[i])); applyEq(); eqSave(); }));

  /* ---- espectro de neón ---- */
  let vt = 0; const reduceMo = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function vizStop() { clearTimeout(vt); vt = 0; }
  function vizStart() {
    if (vt || !analyser) return; const cv = $('#mxViz'), c = cv.getContext('2d'), data = new Uint8Array(analyser.frequencyBinCount), N = 44;
    const loop = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      analyser.getByteFrequencyData(data); c.clearRect(0, 0, w, h);
      const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#27f3ff'); g.addColorStop(0.55, '#a06bff'); g.addColorStop(1, '#ff3fd8');
      c.fillStyle = g; c.shadowColor = '#ff3fd8'; c.shadowBlur = 10 * dpr; const bw = w / N;
      for (let i = 0; i < N; i++) { const v = data[Math.min(data.length - 1, Math.floor(Math.pow(i / N, 1.5) * (data.length - 6)) + 1)] / 255; const bh = Math.max(2 * dpr, v * h * 0.86); c.fillRect(i * bw + bw * 0.14, h - bh, bw * 0.72, bh); }
      vt = setTimeout(loop, reduceMo.matches ? 250 : 33);
    };
    loop();
  }

  /* ---- reproducir un archivo local ---- */
  let objUrl = null;
  async function playLocal(s) {
    const t = await DB.get('tracks', s.trackId).catch(() => null);
    if (S.cur !== s.id) return;
    if (!t || !t.blob) { setPlaying(false); setMsg('No encontré este archivo en el navegador. Quítalo de la biblioteca y vuelve a cargarlo.', 'err'); return; }
    $('.mx-stage').classList.add('loaded', 'local');
    if (objUrl) URL.revokeObjectURL(objUrl); objUrl = URL.createObjectURL(t.blob);
    audio.src = objUrl; audio.playbackRate = S.speed; audio.volume = (+$('#mxVol').value || 0) / 100; audio.muted = S.muted;
    yt = ash; startTick(); setSession(s); updDl(); eqNote();
    const ac = ensureAudio(); if (ac && ac.state === 'suspended') { try { await ac.resume(); } catch (e) {} }
    eqNote();
    try { await audio.play(); } catch (e) { setPlaying(false); setMsg('El navegador no dejó iniciar la reproducción sola. Presiona ▶.', 'info'); }
  }
  audio.addEventListener('play', () => { const s = cur(); if (!s || s.kind !== 'local') return; setPlaying(true); vizStart(); });
  audio.addEventListener('pause', () => { const s = cur(); if (!s || s.kind !== 'local' || audio.ended) return; setPlaying(false); vizStop(); });
  audio.addEventListener('ended', () => { const s = cur(); if (!s || s.kind !== 'local') return; setPlaying(false); vizStop(); next(true); });
  audio.addEventListener('error', () => { const s = cur(); if (!s || s.kind !== 'local' || !audio.getAttribute('src')) return; setPlaying(false); setMsg('No pude reproducir este archivo: tu navegador no reconoce su formato o está dañado.', 'err'); });

  /* ---- cargar música del dispositivo ---- */
  function probe(f) {
    return new Promise((res) => {
      const a = new Audio(), u = URL.createObjectURL(f); let done = false;
      const end = (v) => { if (done) return; done = true; clearTimeout(tm); URL.revokeObjectURL(u); a.removeAttribute('src'); res(v); };
      const tm = setTimeout(() => end(null), 7000);
      a.preload = 'metadata'; a.onloadedmetadata = () => end(isFinite(a.duration) ? a.duration : 0); a.onerror = () => end(null); a.src = u;
    });
  }
  const FREE_LOCAL = 5;
  async function importFiles(files) {
    const log = $('#mxLocalLog'); log.innerHTML = '';
    const add = (t, bad) => { const li = document.createElement('li'); if (bad) li.className = 'err'; li.textContent = t; log.appendChild(li); };
    let ok = 0, first = null, limited = false;
    for (const f of Array.from(files)) {
      const nm = '«' + f.name + '»: ';
      if (!/^audio\//.test(f.type) && !/\.(mp3|mpeg|mpga|wav|ogg|oga|opus|m4a|aac|flac|webm)$/i.test(f.name)) { add(nm + 'no es un archivo de audio.', 1); continue; }
      if (!f.size) { add(nm + 'el archivo está vacío.', 1); continue; }
      if (f.size > MAXMB * 1048576) { add(nm + 'pesa ' + fmtMB(f.size) + ' y el máximo es ' + MAXMB + ' MB.', 1); continue; }
      if (S.songs.some((x) => x.kind === 'local' && x.fname === f.name && x.size === f.size)) { add(nm + 'ya estaba en tu biblioteca.'); continue; }
      if (!JD_PLAN.isPro() && S.songs.filter((x) => x.kind === 'local').length >= FREE_LOCAL) { add(nm + 'no se agregó: el plan gratis permite ' + FREE_LOCAL + ' canciones de tu dispositivo.', 1); if (!limited) { limited = true; JD_PLAN.show('El plan gratis permite ' + FREE_LOCAL + ' canciones de tu dispositivo. Con Pro no hay límite.'); } continue; }
      const dur = await probe(f); if (dur === null) { add(nm + 'tu navegador no pudo leer este formato.', 1); continue; }
      try {
        const tid = await DB.put('tracks', { name: f.name, type: f.type, size: f.size, blob: f });
        const row = { kind: 'local', trackId: tid, fname: f.name, title: f.name.replace(/^[0-9a-f]{8}-/i, '').replace(/(\.(mp3|mpeg|mpga|wav|ogg|oga|opus|m4a|aac|flac|webm))+$/i, '').replace(/_+/g, ' ').trim() || f.name, author: 'Mi dispositivo', size: f.size, dur: dur || 0, added: new Date().toISOString() };
        row.id = await DB.put('songs', row); S.songs.push(row); ok++; if (!first) first = row.id; add(nm + 'agregada (' + fmtMB(f.size) + (dur ? ', ' + fmt(dur) : '') + ').');
      } catch (e) { add(nm + 'no pude guardarla en este navegador (puede que no haya espacio).', 1); }
    }
    S.queue = []; paintAll(); paintStore2();
    if (ok) { say(ok + (ok === 1 ? ' canción agregada' : ' canciones agregadas') + ' desde tu dispositivo.'); if (!S.cur) { S.queue = queueFor(); play(first); } }
  }
  $('#mxFiles').addEventListener('change', (e) => { const f = e.target.files; if (f && f.length) importFiles(Array.from(f)); e.target.value = ''; });
  $('#mxPick').addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('#mxFiles').click(); } });
  { const d = $('#mxDrop'); ['dragenter', 'dragover'].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.add('over'); })); ['dragleave', 'drop'].forEach((ev) => d.addEventListener(ev, (e) => { e.preventDefault(); d.classList.remove('over'); })); d.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files; if (f && f.length) importFiles(Array.from(f)); }); }

  async function paintStore2() {
    const total = S.songs.filter((x) => x.kind === 'local').reduce((t, x) => t + (x.size || 0), 0); $('#mxStoreVal').textContent = fmtMB(total);
    const info = $('#mxPersistInfo'), btn = $('#mxPersistBtn'); let t = '';
    if (DB.memoryOnly) { info.textContent = 'Este navegador no permite guardar datos: tus canciones durarán solo mientras no cierres la página.'; btn.hidden = true; return; }
    try {
      if (navigator.storage && navigator.storage.persisted) {
        const p = await navigator.storage.persisted(); btn.hidden = p || !navigator.storage.persist;
        t = p ? 'Tus canciones están protegidas: el navegador no las borrará aunque se llene el espacio.' : 'Si el dispositivo se queda sin espacio, el navegador podría borrar estas canciones.';
        if (navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e.quota) t += ' Espacio disponible aproximado: ' + fmtMB(Math.max(0, e.quota - (e.usage || 0))) + '.'; }
      }
    } catch (e) {}
    info.textContent = t;
  }
  $('#mxPersistBtn').addEventListener('click', async () => { try { const ok = await navigator.storage.persist(); say(ok ? 'Listo: tus canciones quedaron protegidas.' : 'El navegador no concedió la protección. Si instalas la app, suele aceptarla.'); } catch (e) { say('No se pudo pedir la protección.'); } paintStore2(); });

  /* ---- descargar con el ecualizador (render sin conexión → WAV) ---- */
  let dlBusy = false;
  const dlSt = $('#mxDlSt'), dlProg = $('#mxDlProg'), dlBar = $('#mxDlBar');
  const dlMsg = (t) => { dlSt.textContent = t; };
  const dlP = (p, t) => { dlProg.hidden = false; dlBar.style.width = Math.round(p) + '%'; if (t) dlMsg(t); };
  function updDl() { const s = cur(), z = $('#mxDlSize'); z.textContent = s && s.kind === 'local' && s.dur ? (s.dur > MAXSEC ? 'demasiado larga (máximo 10 min)' : '≈ ' + fmtMB(s.dur * 44100 * 4)) : '—'; }
  async function encodeWav(buf, onp) {
    const n = buf.length, sr = buf.sampleRate, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, bytes = n * 4, h = new DataView(new ArrayBuffer(44));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); h.setUint32(4, 36 + bytes, true); w(8, 'WAVE'); w(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 2, true); h.setUint32(24, sr, true); h.setUint32(28, sr * 4, true); h.setUint16(32, 4, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, bytes, true);
    const parts = [h.buffer], CH = 1 << 16; let clipped = 0;
    for (let o = 0; o < n; o += CH) {
      const m = Math.min(CH, n - o), a = new Int16Array(m * 2);
      for (let i = 0; i < m; i++) { let l = L[o + i], r = R[o + i]; if (l > 1 || l < -1) { clipped++; l = l > 1 ? 1 : -1; } if (r > 1 || r < -1) { clipped++; r = r > 1 ? 1 : -1; } a[2 * i] = l < 0 ? l * 32768 : l * 32767; a[2 * i + 1] = r < 0 ? r * 32768 : r * 32767; }
      parts.push(a.buffer); onp(o / n); await new Promise((r) => setTimeout(r, 0));
    }
    return { blob: new Blob(parts, { type: 'audio/wav' }), clipped };
  }
  $('#mxDl').addEventListener('click', async () => {
    if (dlBusy) return; if (!JD_PLAN.gate('Descargar el audio con tu ecualización es una función del plan Pro.')) return; const s = cur();
    if (!s || s.kind !== 'local') { dlMsg('Primero elige y reproduce una canción de tu dispositivo; el ecualizador solo funciona con esas.'); return; }
    if (s.dur && s.dur > MAXSEC) { dlMsg('Esta canción dura más de 10 minutos. Para no saturar la memoria de tu dispositivo solo proceso canciones de hasta 10 minutos.'); return; }
    dlBusy = true; $('#mxDl').setAttribute('aria-busy', 'true');
    try {
      dlP(5, 'Leyendo el archivo…'); const t = await DB.get('tracks', s.trackId); if (!t || !t.blob) throw new Error('no encontré el archivo en el navegador');
      const ab = await t.blob.arrayBuffer(); dlP(20, 'Decodificando el audio…');
      const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC) throw new Error('este navegador no puede procesar audio sin conexión');
      const buf = await new OC(2, 1, 44100).decodeAudioData(ab);
      if (buf.duration > MAXSEC + 1) throw new Error('la canción dura más de 10 minutos');
      dlP(40, 'Aplicando el ecualizador…');
      const off = new OC(2, buf.length, 44100), src = off.createBufferSource(), pre = off.createGain(); src.buffer = buf; pre.gain.value = Math.pow(10, (EQ.on ? EQ.pre : 0) / 20);
      let n = src; n.connect(pre); n = pre;
      FREQS.forEach((f, i) => { const b = off.createBiquadFilter(); b.type = filterType(i); b.frequency.value = f; if (b.type === 'peaking') b.Q.value = 1.4; b.gain.value = EQ.on ? EQ.g[i] : 0; n.connect(b); n = b; });
      n.connect(off.destination); src.start(); const out = await off.startRendering();
      dlP(70, 'Creando el archivo WAV…'); const r = await encodeWav(out, (p) => { dlBar.style.width = Math.round(70 + p * 28) + '%'; });
      dlP(100, 'Guardando…'); const name = safeName(s.title) + ' (ecualizado).wav', res = await K.save(r.blob, name);
      const warn = r.clipped ? ' Algunos picos se recortaron: si se oye distorsión, baja el preamplificador y vuelve a descargar.' : '';
      if (res === 'declined') dlMsg('Cancelaste la descarga. No se guardó nada.');
      else if (res === 'zipped') dlMsg('Listo: «' + name + '» (' + fmtMB(r.blob.size) + ') se guardó dentro de un .zip, porque este visor solo permite ciertos tipos de archivo. Descomprímelo para usar el WAV.' + warn);
      else dlMsg('Listo: se guardó «' + name + '» (' + fmtMB(r.blob.size) + '). Tu canción original no cambió.' + warn);
    } catch (e) { dlMsg('No se pudo crear el archivo: ' + ((e && e.message) || 'error desconocido') + '.'); }
    finally { dlBusy = false; $('#mxDl').removeAttribute('aria-busy'); setTimeout(() => { if (!dlBusy) dlProg.hidden = true; }, 1800); }
  });

  /* ---- velocidad, silencio, temporizador, cola, búsqueda ---- */
  $('#mxSpeed').addEventListener('change', (e) => { S.speed = +e.target.value; audio.playbackRate = S.speed; prefSet({ speed: S.speed }); });
  $('#mxMute').addEventListener('click', (e) => { S.muted = !S.muted; audio.muted = S.muted; cmd(S.muted ? 'mute' : 'unMute'); e.currentTarget.setAttribute('aria-pressed', S.muted); });
  let sleepT = 0;
  function sleepOff() { clearTimeout(sleepT); S.sleepEnd = false; $('#mxSleep').value = '0'; $('#mxSleepInfo').hidden = true; }
  $('#mxSleep').addEventListener('change', (e) => {
    const v = e.target.value, info = $('#mxSleepInfo'); clearTimeout(sleepT); S.sleepEnd = false;
    if (v === '0') { info.hidden = true; return; } info.hidden = false;
    if (v === 'end') { S.sleepEnd = true; $('#mxSleepL1').hidden = true; $('#mxSleepL2').hidden = false; $('#mxSleepAt').textContent = ''; return; }
    const ms = +v * 60000; $('#mxSleepL1').hidden = false; $('#mxSleepL2').hidden = true; $('#mxSleepAt').textContent = new Date(Date.now() + ms).toLocaleTimeString(JD_I18N.loc(), { hour: '2-digit', minute: '2-digit' });
    sleepT = setTimeout(() => { try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {} stopLocal(); sleepOff(); say('Temporizador: música pausada. ¡Buenas noches!'); }, ms);
  });
  function updQueue() {
    const p = $('#mxQueueP'), q = S.queue.length ? S.queue : queueFor(), i = q.indexOf(S.cur);
    if (S.cur == null || S.shuffle || S.repeat === 'one' || i < 0 || q.length < 2 || (i + 1 >= q.length && S.repeat === 'off')) { p.hidden = true; return; }
    const n = S.songs.find((x) => x.id === q[(i + 1) % q.length]); $('#mxQueueName').textContent = n ? n.title : ''; p.hidden = !n;
  }
  $('#mxShuf').addEventListener('click', () => { prefSet({ shuffle: S.shuffle }); updQueue(); });
  $('#mxRep').addEventListener('click', () => { prefSet({ repeat: S.repeat }); updQueue(); });
  $('#mxLibQ').addEventListener('input', (e) => { S.lq = e.target.value; S.queue = []; paintSongs(); updQueue(); });
  $('#mxLibSort').addEventListener('change', (e) => { S.lsort = e.target.value; S.queue = []; paintSongs(); updQueue(); });

  /* ---- teclado y controles del sistema ---- */
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.app !== 'musica' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('.modal.show')) return;
    const t = e.target, tag = t && t.tagName; if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;
    const role = t && t.getAttribute ? t.getAttribute('role') : null, k = e.key;
    if (k === ' ') { if (tag === 'BUTTON' || tag === 'A' || role === 'slider' || role === 'button') return; e.preventDefault(); $('#mxPlay').click(); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { if (role === 'slider' || !yt || !yt.getCurrentTime) return; e.preventDefault(); yt.seekTo(Math.max(0, yt.getCurrentTime() + (k === 'ArrowRight' ? 5 : -5))); }
    else if (k === 'n' || k === 'N') next(false); else if (k === 'p' || k === 'P') prev(); else if (k === 'm' || k === 'M') $('#mxMute').click();
  });
  function setSession(s) { try { if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.kind === 'local' ? 'Mi dispositivo' : (s.author || 'YouTube'), album: 'Neón Beat' }); } catch (e) {} }
  try { const ms = navigator.mediaSession; if (ms) { const h = (n, f) => { try { ms.setActionHandler(n, f); } catch (e) {} }; h('play', () => { if (yt && yt.playVideo) yt.playVideo(); }); h('pause', () => { if (yt && yt.pauseVideo) yt.pauseVideo(); }); h('nexttrack', () => next(false)); h('previoustrack', prev); } } catch (e) {}

  /* ---- recordar preferencias ---- */
  (function restore() {
    const p = prefGet();
    if (typeof p.vol === 'number') { $('#mxVol').value = p.vol; audio.volume = p.vol / 100; }
    if (p.speed) { S.speed = +p.speed; $('#mxSpeed').value = String(p.speed); }
    if (p.shuffle) { S.shuffle = true; const b = $('#mxShuf'); b.setAttribute('aria-pressed', 'true'); b.classList.add('on'); }
    if (p.repeat === 'all' || p.repeat === 'one') { S.repeat = p.repeat; const b = $('#mxRep'); b.dataset.mode = S.repeat; b.classList.add('on'); b.setAttribute('aria-label', 'Repetir: ' + (S.repeat === 'one' ? 'una canción' : 'toda la lista')); b.textContent = S.repeat === 'one' ? '↻1' : '↻'; }
    JD_PLAN.init({ key: 'jd-plan-neon', name: 'Neón Beat', host: '.mx-top', cls: 'mx-modal', dark: true, btn: 'btn-neon cyan', btnMain: 'btn-neon pink',
      free: ['Reproductor y canciones de ejemplo', 'Hasta 5 canciones de tu dispositivo', '2 listas de reproducción', 'Ecualizador con ajustes predefinidos'],
      pro: ['Canciones de tu dispositivo sin límite', 'Listas de reproducción sin límite', 'Ecualizador manual de 10 bandas y preamplificador', 'Descarga del audio con tu ecualización'] });
    $('#mxEqUp').addEventListener('click', () => JD_PLAN.show('El ajuste manual del ecualizador es del plan Pro.')); document.addEventListener('jd:plan', planUi); planUi();
    eqUi(); eqNote(); updDl();
  })();

  function paintAll() { paintLists(); paintSongs(); paintNow(); paintStore(); paintCart(); paintOrders(); }
  view('player'); load();
})();
