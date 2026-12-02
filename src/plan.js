/* Plan gratis / Pro SIMULADO para las apps de muestra. No hay cobro, ni tarjeta, ni servidor:
   solo guarda "pro" en este navegador para demostrar cómo se limitarían las funciones. */
(function () {
  'use strict';
  var K = window.JDKit, cfg = null, mem = {};
  function get() { try { return localStorage.getItem(cfg.key); } catch (e) { return mem[cfg.key] || null; } }
  function set(v) { try { if (v) localStorage.setItem(cfg.key, v); else localStorage.removeItem(cfg.key); } catch (e) { if (v) mem[cfg.key] = v; else delete mem[cfg.key]; } }
  function isPro() { return get() === 'pro'; }
  function li(a) { return a.map(function (t) { return '<li>' + t + '</li>'; }).join(''); }
  var modal, chip;
  function build() {
    var d = document.createElement('div'); d.className = 'modal fade ' + cfg.cls; d.id = 'jdPlanModal'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'jdPlanT'); d.setAttribute('aria-hidden', 'true');
    if (cfg.dark) d.setAttribute('data-bs-theme', 'dark');
    d.innerHTML = '<div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content">' +
      '<div class="modal-header"><h2 class="modal-title h5" id="jdPlanT">Planes de ' + cfg.name + '</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>' +
      '<div class="modal-body"><p class="jd-plan-why" id="jdPlanWhy" role="status"></p>' +
      '<div class="row g-3"><div class="col-sm-6"><div class="jd-plan-col" id="jdColFree"><h3>Gratis</h3><p class="jd-plan-price">$0</p><ul>' + li(cfg.free) + '</ul></div></div>' +
      '<div class="col-sm-6"><div class="jd-plan-col pro" id="jdColPro"><h3>Pro</h3><p class="jd-plan-price">$99 MXN <small>/ mes (ficticio)</small></p><ul>' + li(cfg.pro) + '</ul></div></div></div>' +
      '<p class="jd-plan-note">Simulación académica: no se cobra nada y no se piden datos de pago ni de tarjeta. Al activar Pro solo se guarda una marca en este navegador.</p></div>' +
      '<div class="modal-footer"><button type="button" class="btn ' + cfg.btn + '" data-bs-dismiss="modal">Cerrar</button><button type="button" class="btn ' + cfg.btnMain + '" id="jdPlanGo">Activar Pro (simulado)</button></div></div></div>';
    document.body.appendChild(d); modal = d;
    d.querySelector('#jdPlanGo').addEventListener('click', function () {
      var b = this; if (b.getAttribute('aria-busy')) return;
      if (isPro()) { set(null); paint(); K.say('Volviste al plan gratis.'); return; }
      b.setAttribute('aria-busy', 'true'); b.textContent = 'Procesando…';
      setTimeout(function () { b.removeAttribute('aria-busy'); set('pro'); paint(); K.say('Plan Pro activado (simulación). Ya no hay límites.'); K.modal('jdPlanModal').hide(); }, 900);
    });
  }
  function paint() {
    var p = isPro();
    if (chip) { chip.textContent = p ? 'Plan Pro ✓' : 'Plan gratis · Mejorar'; chip.classList.toggle('pro', p); }
    if (modal) {
      modal.querySelector('#jdPlanGo').textContent = p ? 'Volver al plan gratis' : 'Activar Pro (simulado)';
      modal.querySelector('#jdColPro').classList.toggle('on', p); modal.querySelector('#jdColFree').classList.toggle('on', !p);
    }
    document.dispatchEvent(new CustomEvent('jd:plan', { detail: { pro: p } }));
  }
  function show(why) {
    modal.querySelector('#jdPlanWhy').textContent = why || (isPro() ? 'Tienes el plan Pro (simulado).' : 'Compara los planes. Todo es una demostración.');
    paint(); K.modal('jdPlanModal').show();
  }
  /* gate(motivo): true si puede continuar; si no, abre la ventana de planes con el motivo. */
  function gate(why) { if (isPro()) return true; show(why); return false; }
  window.JD_PLAN = {
    isPro: isPro, gate: gate, show: show,
    init: function (o) {
      cfg = o; build();
      var host = document.querySelector(o.host);
      chip = document.createElement('button'); chip.type = 'button'; chip.className = 'jd-plan-chip'; chip.addEventListener('click', function () { show(); });
      if (host) { var lb = host.querySelector('[data-lang-toggle]'); host.insertBefore(chip, lb); } paint();
    }
  };
})();
