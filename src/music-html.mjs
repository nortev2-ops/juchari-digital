const back = '<a class="mx-back" href="@nosotros">← Volver a Juchari Digital</a>';

/* Las 10 bandas del ecualizador: [etiqueta visible, nombre accesible completo] */
const BANDS = [['31', 'Banda de 31 Hz'], ['62', 'Banda de 62 Hz'], ['125', 'Banda de 125 Hz'], ['250', 'Banda de 250 Hz'], ['500', 'Banda de 500 Hz'], ['1k', 'Banda de 1 kHz'], ['2k', 'Banda de 2 kHz'], ['4k', 'Banda de 4 kHz'], ['8k', 'Banda de 8 kHz'], ['16k', 'Banda de 16 kHz']];
const bandsHtml = BANDS.map(([f, n], i) => `<div class="mx-band"><output id="mxBv${i}" class="mx-bv mono" for="mxB${i}">0</output><div class="mx-bslide"><input type="range" id="mxB${i}" data-band="${i}" min="-12" max="12" step="0.5" value="0" aria-label="${n}" aria-orientation="vertical" orient="vertical"></div><label class="mx-bf" for="mxB${i}"><span aria-hidden="true">${f}</span><span class="visually-hidden">${n}</span></label></div>`).join('');

export const MUSIC = `
<div class="mx" data-bs-theme="dark">
<div class="mx-bg" aria-hidden="true"><div class="mx-sun"></div><div class="mx-grid"></div></div>
<div class="mx-wrap">
  <header class="mx-top">
    ${back.replace('mx-back', 'mx-back btn-neon cyan btn btn-sm')}
    <h1 class="mx-logo" aria-label="Neón Beat"><span>NEÓN</span> <span class="flick">BEAT</span></h1>
    <nav class="mx-tabs" aria-label="Secciones de Neón Beat">
      <button type="button" data-mx-tab="player" class="on">Reproductor</button>
      <button type="button" data-mx-tab="store">Tienda</button>
      <button type="button" data-mx-tab="cart">Carrito <span class="mx-badge" data-mx-badge hidden>0</span></button>
      <button type="button" data-mx-tab="orders">Pedidos</button>
    </nav>
    <button type="button" class="jd-lang-app" data-lang-toggle>EN</button>
  </header>

  <section data-mx-view="player" aria-labelledby="mxH1">
    <h2 id="mxH1" class="visually-hidden">Reproductor</h2>
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="mx-stage"><div class="mx-screen"><div id="mxHost"></div><canvas id="mxViz" class="mx-viz" aria-hidden="true"></canvas><div class="mx-idle" aria-hidden="true"><div class="eq big"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p>Pega un enlace de YouTube o carga música de tu dispositivo</p></div></div></div>
        <audio id="mxAudio" preload="metadata"></audio>
        <p id="mxMsg" class="mx-msg" role="status" hidden></p>
        <div class="mx-now"><div><b id="mxNow">Nada en reproducción</b><small id="mxBy">Pega un enlace de YouTube o carga música de tu dispositivo para empezar</small></div><a id="mxOpen" class="btn btn-neon btn-sm cyan" href="#" target="_blank" rel="noopener" hidden>Abrir en YouTube</a></div>
        <div class="mx-seek" id="mxSeek" role="slider" tabindex="0" aria-label="Posición de la canción" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0:00 / 0:00"><i id="mxBar"></i></div>
        <div class="mx-ctrl">
          <button type="button" id="mxShuf" class="btn btn-neon btn-sm" aria-pressed="false" aria-label="Mezclar">⤮</button>
          <button type="button" id="mxPrev" class="btn btn-neon" aria-label="Anterior">⏮</button>
          <button type="button" id="mxPlay" class="btn btn-neon pink big" aria-label="Reproducir">▶</button>
          <button type="button" id="mxNext" class="btn btn-neon" aria-label="Siguiente">⏭</button>
          <button type="button" id="mxRep" class="btn btn-neon btn-sm" aria-label="Repetir: apagado" data-mode="off">↻</button>
          <span id="mxTime" class="mono mx-time">0:00 / 0:00</span>
          <label class="mx-vol"><span class="visually-hidden">Volumen</span><input type="range" id="mxVol" min="0" max="100" value="80"></label>
          <button type="button" id="mxMute" class="btn btn-neon btn-sm" aria-pressed="false">Silenciar</button>
        </div>
        <p id="mxQueueP" class="mx-queue" hidden>Siguiente: <b id="mxQueueName"></b></p>
        <div class="mx-extra">
          <div><label class="form-label" for="mxSpeed">Velocidad</label><select class="form-select" id="mxSpeed" aria-describedby="mxSpeedHelp"><option value="0.75">0.75×</option><option value="1" selected>1× (normal)</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select><p class="mx-help" id="mxSpeedHelp">Solo para música de tu dispositivo.</p></div>
          <div><label class="form-label" for="mxSleep">Temporizador para dormir</label><select class="form-select" id="mxSleep" aria-describedby="mxSleepInfo"><option value="0" selected>Apagado</option><option value="15">En 15 minutos</option><option value="30">En 30 minutos</option><option value="60">En 60 minutos</option><option value="end">Al terminar esta canción</option></select><p class="mx-help" id="mxSleepInfo" hidden><span id="mxSleepL1">Pausa programada a las</span><span id="mxSleepL2" hidden>Se pausará al terminar la canción actual.</span> <b id="mxSleepAt" class="mono"></b></p></div>
        </div>
        <p class="mx-help mx-keys">Atajos de teclado: Espacio reproduce o pausa, las flechas izquierda y derecha mueven 5 segundos, N pasa a la siguiente, P a la anterior y M silencia.</p>

        <section class="mx-panel mx-block mx-eq" id="mxEq" aria-labelledby="mxEqT">
          <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap"><h3 id="mxEqT" class="m-0">Ecualizador</h3>
            <label class="form-check form-switch mx-eqon m-0"><input class="form-check-input" type="checkbox" role="switch" id="mxEqOn" checked><span class="form-check-label">Ecualizador activado</span></label></div>
          <p id="mxEqLock" class="mx-eqlock" hidden><span aria-hidden="true">🔒</span> Con el plan gratis usas los ajustes predefinidos. El ajuste manual de las 10 bandas y el preamplificador son del plan Pro. <button type="button" class="btn btn-neon btn-sm" id="mxEqUp">Ver plan Pro</button></p>
          <p id="mxEqNote" class="mx-eqnote" data-kind="none">Carga o elige una canción de tu dispositivo para usar el ecualizador y ver el espectro.</p>
          <div class="mx-eqtools">
            <div><label class="form-label" for="mxPreset">Ajuste predefinido</label><select class="form-select" id="mxPreset"><option value="plano">Plano</option><option value="bajos">Bajos potentes</option><option value="agudos">Agudos brillantes</option><option value="rock">Rock</option><option value="pop">Pop</option><option value="electro">Electrónica</option><option value="voz">Voz y podcast</option><option value="loud">Loudness</option><option value="custom">Personalizado</option></select></div>
            <button type="button" class="btn btn-neon cyan" id="mxEqReset">Restablecer</button>
          </div>
          <div class="mx-pre"><label class="form-label" for="mxPre">Preamplificador</label><input type="range" id="mxPre" min="-12" max="12" step="0.5" value="0"><output id="mxPreV" class="mono" for="mxPre">0 dB</output></div>
          <div class="mx-bands" role="group" aria-label="Bandas del ecualizador, de graves a agudos, en decibeles">${bandsHtml}</div>
          <p class="mx-help mx-bunit">Cada banda va de −12 a +12 dB. Usa las flechas del teclado para afinarla.</p>

          <div class="mx-dl">
            <h4>Guardar la canción con el ecualizador</h4>
            <p class="mx-help m-0">Crea un archivo WAV nuevo con tu ajuste aplicado. El original no cambia. El WAV pesa unos 10 MB por minuto en estéreo a 44.1 kHz y solo se procesan canciones de hasta 10 minutos.</p>
            <p class="mx-help m-0">Tamaño aproximado del WAV: <b id="mxDlSize" class="mono">—</b></p>
            <button type="button" class="btn btn-neon pink" id="mxDl">Descargar con ecualizador <span class="jd-lock" data-pro-lock>Pro</span></button>
            <div class="mx-prog" id="mxDlProg" hidden><i id="mxDlBar"></i></div>
            <p id="mxDlSt" class="mx-dlst" role="status" aria-live="polite"></p>
          </div>
        </section>

        <section class="mx-panel mx-block mx-local" id="mxLocal" aria-labelledby="mxLocT">
          <h3 id="mxLocT">Música de tu dispositivo</h3>
          <div class="mx-drop" id="mxDrop"><input type="file" id="mxFiles" accept="audio/*,.mp3,.mpeg,.mpga,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac,.webm" multiple class="visually-hidden" aria-describedby="mxLocHelp"><p class="m-0"><b>Arrastra tus archivos de audio aquí</b></p><label for="mxFiles" class="btn btn-neon cyan mt-2" id="mxPick" tabindex="0">Elegir archivos</label></div>
          <p class="mx-help" id="mxLocHelp">Formatos: mp3, wav, ogg, m4a o aac, flac y webm, según lo que admita tu navegador. Máximo 40 MB por archivo. Se guardan solo en este dispositivo y no se suben a ningún servidor.</p>
          <ul id="mxLocalLog" class="mx-log" aria-live="polite"></ul>
          <p class="mx-help m-0">Espacio que ocupan tus canciones: <b id="mxStoreVal" class="mono">0 MB</b></p>
          <p class="mx-help m-0" id="mxPersistInfo"></p>
          <button type="button" class="btn btn-neon btn-sm mt-2" id="mxPersistBtn" hidden>Proteger mis canciones</button>
        </section>
        <form id="mxAdd" class="mx-add" novalidate>
          <h3>Guardar un enlace de YouTube</h3>
          <div class="row g-2">
            <div class="col-12"><label class="form-label" for="mxUrl">Enlace del video</label><input class="form-control" id="mxUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/watch?v=…" aria-describedby="mxUrlErr"><p class="mx-err" id="mxUrlErr" role="alert"></p></div>
            <div class="col-md-8"><label class="form-label" for="mxName">Nombre (opcional)</label><input class="form-control" id="mxName" type="text" maxlength="80" autocomplete="off" placeholder="Si lo dejas vacío, uso el título de YouTube"></div>
            <div class="col-md-4 d-grid align-items-end"><button class="btn btn-neon pink" id="mxAddBtn" type="submit">Guardar enlace</button></div>
          </div>
          <p class="mx-help">Acepta youtube.com, youtu.be, music.youtube.com y Shorts. Los enlaces se guardan en este dispositivo.</p>
        </form>
        <section class="mx-panel mx-block" aria-labelledby="mxExT">
          <h3 id="mxExT">Canciones de ejemplo</h3>
          <p class="mx-help mt-0">Ocho videos de YouTube de synthwave y música electrónica libre, para que pruebes la biblioteca y las listas sin buscar nada.</p>
          <button type="button" class="btn btn-neon pink" id="mxExBtn">Agregar canciones de ejemplo</button>
          <p class="mx-help" id="mxExNote">Son enlaces a videos de terceros en YouTube: la música pertenece a sus autores (Scott Buckley, con licencia CC BY 4.0, y Kevin MacLeod de incompetech.com), que la comparten con licencias que piden darles crédito. Revisa los términos de cada una antes de usarla en tus proyectos. Algunos videos pueden no permitir reproducirse dentro de esta página; en ese caso, ábrelos en YouTube.</p>
        </section>
      </div>
      <div class="col-lg-5">
        <div class="mx-panel">
          <h3>Listas</h3>
          <div id="mxLists" class="mx-lists"></div>
          <form id="mxNewList" class="mx-newlist" novalidate><label class="visually-hidden" for="mxListName">Nombre de la nueva lista</label><input class="form-control" id="mxListName" maxlength="40" autocomplete="off" placeholder="Nueva lista…" aria-describedby="mxListErr"><button class="btn btn-neon cyan" type="submit">Crear</button></form>
          <p class="mx-err" id="mxListErr" role="alert"></p>
        </div>
        <div class="mx-panel mt-3">
          <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap"><h3 id="mxListTitle" class="m-0">Todas las canciones</h3><span id="mxCount" class="mono small"></span></div>
          <div class="mx-libtools"><div><label class="visually-hidden" for="mxLibQ">Buscar en la biblioteca</label><input class="form-control" id="mxLibQ" type="search" placeholder="Buscar en la biblioteca…" autocomplete="off"></div><div><label class="visually-hidden" for="mxLibSort">Ordenar la biblioteca</label><select class="form-select" id="mxLibSort"><option value="added">Orden en que las agregué</option><option value="title">Título de la A a la Z</option><option value="kind">Primero las de mi dispositivo</option></select></div></div>
          <div class="d-flex gap-2 my-2"><button class="btn btn-neon pink btn-sm" id="mxPlayList" type="button">▶ Reproducir lista</button><button class="btn btn-neon btn-sm" id="mxDelList" type="button" hidden>Eliminar lista</button></div>
          <ul id="mxSongs" class="mx-songs"></ul>
        </div>
      </div>
    </div>
  </section>

  <section data-mx-view="store" hidden aria-labelledby="mxH2">
    <div class="mx-banner"><h2 id="mxH2">Tienda <span class="flick">retro</span></h2><p>Tienda de demostración de Juchari Digital: los productos son ficticios y no se cobra ni se envía nada.</p></div>
    <div class="mx-tools">
      <div class="mx-search"><label class="visually-hidden" for="mxQ">Buscar productos</label><input class="form-control" id="mxQ" type="search" placeholder="Buscar vinilos, audífonos, teclado…" autocomplete="off"></div>
      <div><label class="visually-hidden" for="mxSort">Ordenar</label><select class="form-select" id="mxSort"><option value="dest">Favoritos primero</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></div>
    </div>
    <div id="mxCats" class="mx-chips" role="group" aria-label="Categorías"></div>
    <p id="mxFound" class="mono small my-2" aria-live="polite"></p>
    <div id="mxGrid" class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3"></div>
  </section>

  <section data-mx-view="cart" hidden aria-labelledby="mxH3">
    <div class="mx-banner"><h2 id="mxH3">Tu carrito</h2><p id="mxUnits">0 artículos</p></div>
    <ul id="mxCartRows" class="mx-rows"></ul>
    <div class="mx-sum"><span>Total</span><b class="mx-price big" id="mxTotal">$0</b></div>
    <div class="d-flex gap-2 flex-wrap"><button class="btn btn-neon pink" id="mxCheckout" type="button">Hacer pedido de demostración</button><button class="btn btn-neon" id="mxEmpty" type="button">Vaciar carrito</button><button class="btn btn-neon cyan" type="button" data-mx-tab="store">Seguir comprando</button></div>
  </section>

  <section data-mx-view="orders" hidden aria-labelledby="mxH4">
    <div class="mx-banner"><h2 id="mxH4">Pedidos de demostración</h2><p>Se guardan solo en este dispositivo.</p></div>
    <ul id="mxOrders" class="mx-orders"></ul>
    <button class="btn btn-neon mt-3" id="mxClearOrders" type="button">Borrar historial</button>
  </section>
  <footer class="mx-foot">Neón Beat es una app de demostración de Juchari Digital. Los videos pertenecen a sus autores en YouTube y la música de tu dispositivo se queda en tu dispositivo.</footer>
</div>
</div>`;

export const MUSIC_MODALS = `
<div class="modal fade mx-modal" id="mxListModal" tabindex="-1" aria-labelledby="mxLmT" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">
  <div class="modal-header"><h2 class="modal-title h5" id="mxLmT">Agregar a listas</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>
  <div class="modal-body"><p class="mb-2"><b id="mxLmSong"></b></p><div id="mxLmBody" class="d-grid gap-2"></div></div>
  <div class="modal-footer"><button type="button" class="btn btn-neon cyan" data-bs-dismiss="modal">Listo</button></div></div></div></div>
<div class="modal fade mx-modal" id="mxConfirm" tabindex="-1" aria-labelledby="mxCfT" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">
  <div class="modal-header"><h2 class="modal-title h5" id="mxCfT"></h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>
  <div class="modal-body"><p class="m-0" id="mxCfP"></p></div>
  <div class="modal-footer"><button type="button" class="btn btn-neon cyan" data-bs-dismiss="modal">Volver</button><button type="button" class="btn btn-neon pink" id="mxCfOk">Confirmar</button></div></div></div></div>
<div class="modal fade mx-modal" id="mxCoModal" tabindex="-1" aria-labelledby="mxCoT" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><form class="modal-content" id="mxCoForm" novalidate>
  <div class="modal-header"><h2 class="modal-title h5" id="mxCoT">Pedido de demostración</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>
  <div class="modal-body d-grid gap-3"><p class="m-0 mono" id="mxCoSum"></p>
    <div><label class="form-label" for="mxCoName">Nombre</label><input class="form-control" id="mxCoName" autocomplete="name" maxlength="60" aria-describedby="mxCoNameErr"><p class="mx-err" id="mxCoNameErr" role="alert"></p></div>
    <div><label class="form-label" for="mxCoVia">Correo o teléfono</label><input class="form-control" id="mxCoVia" autocomplete="email" maxlength="60" aria-describedby="mxCoViaErr"><p class="mx-err" id="mxCoViaErr" role="alert"></p></div>
    <p class="mx-help m-0">No pedimos pago ni dirección: es una prueba de cómo funcionaría el flujo.</p></div>
  <div class="modal-footer"><button type="button" class="btn btn-neon cyan" data-bs-dismiss="modal">Volver</button><button type="submit" class="btn btn-neon pink">Guardar pedido</button></div></form></div></div>`;

