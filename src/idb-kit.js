/* Mini capa de IndexedDB para las apps de demostración.
   Cada app abre su PROPIA base (juchari-musica, juchari-gestor). Si el navegador no permite IndexedDB
   (modo privado, visor restringido) los datos viven en memoria hasta cerrar la página. */
(function () {
  'use strict';
  function open(name, stores, version) {
    const mem = {}; stores.forEach((s) => { mem[s] = { rows: [], seq: 0 }; });
    let dbp = null, memOnly = false;
    function db() {
      if (dbp) return dbp;
      dbp = new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error('sin IndexedDB'));
        let q; try { q = indexedDB.open(name, version || 1); } catch (e) { return rej(e); }
        q.onupgradeneeded = () => stores.forEach((s) => { if (!q.result.objectStoreNames.contains(s)) q.result.createObjectStore(s, { keyPath: 'id', autoIncrement: true }); });
        q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); q.onblocked = () => rej(new Error('bloqueada'));
      });
      dbp.catch(() => { memOnly = true; });
      return dbp;
    }
    function run(store, mode, fn, fallback) {
      return db().then((d) => new Promise((res, rej) => {
        const t = d.transaction(store, mode); let r;
        try { r = fn(t.objectStore(store)); } catch (e) { return rej(e); }
        t.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
        t.onerror = t.onabort = () => rej(t.error || new Error('transacción cancelada'));
      }), () => fallback(mem[store]));
    }
    return {
      get memoryOnly() { return memOnly; },
      all: (s) => run(s, 'readonly', (o) => o.getAll(), (m) => m.rows.slice()),
      get: (s, id) => run(s, 'readonly', (o) => o.get(id), (m) => m.rows.find((x) => x.id === id)),
      put: (s, row) => run(s, 'readwrite', (o) => o.put(row), (m) => {
        if (row.id == null) row.id = ++m.seq; else if (typeof row.id === 'number') m.seq = Math.max(m.seq, row.id);
        const i = m.rows.findIndex((x) => x.id === row.id); if (i < 0) m.rows.push(row); else m.rows[i] = row; return row.id;
      }),
      del: (s, id) => run(s, 'readwrite', (o) => o.delete(id), (m) => { m.rows = m.rows.filter((x) => x.id !== id); }),
      clear: (s) => run(s, 'readwrite', (o) => o.clear(), (m) => { m.rows = []; }),
    };
  }
  window.JDKit = {
    open,
    esc: (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    say(msg) {
      if (window.JD_I18N) msg = window.JD_I18N.t(msg);
      const el = document.getElementById('toast'), te = document.getElementById('toastEl'); if (!el) return;
      el.textContent = msg; if (window.bootstrap && te) window.bootstrap.Toast.getOrCreateInstance(te, { delay: 3800 }).show();
    },
    money: (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n || 0),
    modal: (id) => window.bootstrap.Modal.getOrCreateInstance(document.getElementById(id)),
  };

  /* Guardar archivos generados. En el visor de Claude solo se permiten ciertas extensiones (no .wav), por eso un .wav se entrega dentro de un .zip;
     en la PWA instalada o abierta en un navegador se descarga directo. */
  function crc32(u8) { let c, crc = -1; if (!crc32.t) { crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc32.t[n] = c; } } for (let i = 0; i < u8.length; i++) crc = (crc >>> 8) ^ crc32.t[(crc ^ u8[i]) & 255]; return (crc ^ -1) >>> 0; }
  async function zipOne(blob, name) {
    const data = new Uint8Array(await blob.arrayBuffer()), nm = new TextEncoder().encode(name), crc = crc32(data), n = data.length;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true); c.setUint16(28, nm.length, true);
    const cdOff = 30 + nm.length + n, e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, 1, true); e.setUint16(10, 1, true); e.setUint32(12, 46 + nm.length, true); e.setUint32(16, cdOff, true);
    return new Blob([h, nm, data, c, nm, e], { type: 'application/zip' });
  }
  window.JDKit.save = async function (blob, name) {
    try {
      const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
      if (dl) {
        const ok = /\.(csv|txt|json|md|zip|png|jpg|jpeg|webp|svg|pdf|html)$/i.test(name);
        const b = ok ? blob : await zipOne(blob, name), n = ok ? name : name + '.zip';
        await dl.save({ filename: n, data: b }); return ok ? 'saved' : 'zipped';
      }
    } catch (e) { if (e && e.code === 'declined') return 'declined'; if (e && e.code && !/unavailable|not_granted|capability/.test(e.code)) throw e; }
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); return 'saved';
  };
})();
