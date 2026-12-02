import { SERVICES, bySlug } from './services.mjs';
import { SOFT, NEEDS, needLabel, SOFT_SERVICE } from './soft.mjs';
import { scene } from './art.mjs';
import { APPS, MUSIC, GESTOR } from './apps.mjs';
import { DATA, pct, stat as dStat, fig as dFig, srcTag as dSrc, lineChart, donut, pictogram, groupedBars, waffle, michoacanSchema, businessScene } from './datos-art.mjs';
export { SERVICES };

export const SLOGAN = ['Que lo digital', 'trabaje a favor', 'de tu negocio.'];
// nav: aparece en el menú. parent: a qué entrada del menú pertenece.
export const PAGES = [
  { id: 'inicio', file: 'index.html', label: 'Inicio', nav: 1 },
  { id: 'nosotros', file: 'nosotros.html', label: 'Nosotros', nav: 1 },
  { id: 'servicios', file: 'servicios.html', label: 'Servicios', nav: 1 },
  { id: 'datos', file: 'diagnostico.html', label: 'Datos', nav: 1 },
  { id: 'contacto', file: 'contacto.html', label: 'Contacto', nav: 1 },
  { id: 'acceso', file: 'acceso.html', label: 'Acceso del personal' },
  { id: 'cuenta', file: 'cuenta.html', label: 'Cuenta de cliente' },
  { id: 'descargas', file: 'descargas.html', label: 'Descargar las apps', guard: 'client' },
  { id: 'panel', file: 'panel.html', label: 'Panel del personal', guard: 'staff' },
  { id: 'historial', file: 'historial.html', label: 'Historial', parent: 'panel', guard: 'staff' },
  ...SERVICES.map(s => ({ id: s.id, file: `servicio-${s.id}.html`, label: s.name, parent: 'servicios' })),
];
export const SVC_NAMES = SERVICES.map(s => s.name);

const band = (inner, cls = '') => `<section class="band ${cls}"><div class="wrap">${inner}</div></section>`;
const tag = (t, c = '') => `<span class="tag ${c}">${t}</span>`;
const head = (eyebrow, h, lede) => `<header class="head rise"><p class="eyebrow">${eyebrow}</p><h2>${h}</h2>${lede ? `<p class="lede">${lede}</p>` : ''}</header>`;
const pageHead = (eyebrow, h, lede, sub, back) => `<section class="pagehead"><div class="wrap">${back ? `<a class="back rise" href="@${back[0]}">← ${back[1]}</a>` : ''}<p class="eyebrow rise">${eyebrow}</p><h1 class="h1-sub rise" style="--d:.07s">${h}</h1><p class="lede rise" style="--d:.14s">${lede}</p>${sub ? `<nav class="subnav rise" style="--d:.2s" aria-label="En esta página">${sub.map(([id, l]) => `<button type="button" data-scroll="${id}">${l}</button>`).join('')}</nav>` : ''}<div class="tri" aria-hidden="true"></div></div></section>`;
const card = (inner, cls = '') => `<div class="col"><article class="card h-100 lift reveal ${cls}"><div class="card-body d-grid gap-2 align-content-start">${inner}</div></article></div>`;
const steps = (items) => `<ol class="steps">${items.map(([b, s]) => `<li class="reveal"><b>${b}</b><span>${s}</span></li>`).join('')}</ol>`;
const bar = (l, v, alt) => `<div class="mb-3 reveal"><div class="d-flex justify-content-between gap-3"><span>${l}</span><b class="mono">${v}%</b></div><div class="progress" role="progressbar" aria-label="${l}" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar fill${alt ? ' alt' : ''}" style="width:${v}%"></div></div></div>`;
const cta = (t, l, id, svc) => `<div class="cta reveal"><p>${t}</p><a class="btn btn-primary btn-lg" href="@${id}"${svc ? ` data-service="${svc}"` : ''}>${l}</a></div>`;
const carousel = (id, slides, label) => `<div id="car-${id}" class="carousel slide jd-car" aria-roledescription="carrusel" aria-label="${label}">
  <div class="carousel-indicators">${slides.map((_, i) => `<button type="button" data-bs-target="#car-${id}" data-bs-slide-to="${i}"${i ? '' : ' class="active" aria-current="true"'} aria-label="Imagen ${i + 1} de ${slides.length}"></button>`).join('')}</div>
  <div class="carousel-inner">${slides.map(([k, t, d], i) => `<div class="carousel-item${i ? '' : ' active'}"><figure class="m-0">${scene(k)}<figcaption><b>${t}</b><span>${d}</span></figcaption></figure></div>`).join('')}</div>
  <button class="carousel-control-prev" type="button" data-bs-target="#car-${id}" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Anterior</span></button>
  <button class="carousel-control-next" type="button" data-bs-target="#car-${id}" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Siguiente</span></button>
</div>`;
const svcCard = (s) => `<div class="col"><article class="card h-100 lift reveal svc-card"><div class="thumb">${scene(s.thumb)}</div><div class="card-body d-grid gap-2 align-content-start">${tag('Servicio 0' + s.n)}<h3><a class="stretched-link" href="@${s.id}">${s.name}</a></h3><p class="m-0">${s.short}</p><span class="more" aria-hidden="true">Conocer más →</span></div></article></div>`;
const others = (cur) => `<div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">${SERVICES.filter(s => s.id !== cur).map(svcCard).join('')}</div>`;

const svcPage = (s) => `
${pageHead('Servicio 0' + s.n, s.name, s.lede, [['incluye', 'Qué incluye'], ['beneficios', 'Beneficios'], ['proceso', 'Proceso'], ['preguntas', 'Preguntas']], ['servicios', 'Todos los servicios'])}
${band(`<div class="row g-4 g-lg-5 align-items-center">
  <div class="col-lg-5">${head('El problema', 'Por qué existe este servicio.')}<p class="mt-3 reveal">${s.problem}</p></div>
  <div class="col-lg-7 reveal">${carousel(s.id, s.slides, 'Imágenes de ' + s.name)}</div></div>`)}
${band(`<div id="incluye" class="scroll-t"></div>${head('Qué incluye', 'Lo que haremos contigo.', 'El alcance exacto se confirma en la cotización.')}
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">${s.incluye.map(([t, d]) => card(`<h3>${t}</h3><p class="m-0">${d}</p>`, 'incl')).join('')}</div>`, 'tint')}
${band(`<div id="beneficios" class="scroll-t"></div><div class="row g-4 g-lg-5">
  <div class="col-lg-6">${head('Beneficios', 'Lo que ganas.')}<ul class="list ben mt-3 reveal">${s.benef.map(b => `<li>${b}</li>`).join('')}</ul></div>
  <div class="col-lg-6">${head('Para quién', 'Es para ti si…')}<ul class="list mt-3 reveal">${s.para.map(b => `<li>${b}</li>`).join('')}</ul></div></div>`)}
${band(`<div id="proceso" class="scroll-t"></div><div class="row g-4 g-lg-5"><div class="col-lg-5">${head('Proceso', 'Cuatro pasos, con tu revisión en cada uno.')}</div><div class="col-lg-7">${steps(s.proceso)}</div></div>`, 'tint')}
${band(`<div id="preguntas" class="scroll-t"></div><div class="row g-4 g-lg-5"><div class="col-lg-5">${head('Preguntas frecuentes', 'Antes de escribirnos.')}</div>
  <div class="col-lg-7"><div class="accordion accordion-flush reveal" id="faq-${s.id}">${s.faq.map(([q, a], i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#fq-${s.id}-${i}" aria-expanded="false" aria-controls="fq-${s.id}-${i}">${q}</button></h3><div id="fq-${s.id}-${i}" class="accordion-collapse collapse" data-bs-parent="#faq-${s.id}"><div class="accordion-body">${a}</div></div></div>`).join('')}</div></div></div>
  ${cta('¿Te interesa ' + s.name.toLowerCase() + '? Cuéntanos tu caso y te enviamos una cotización formal.', 'Cotizar este servicio', 'contacto', s.name)}
  <div class="d-grid gap-3 mt-2">${head('Más servicios', 'También te pueden interesar.')}${others(s.id)}</div>`)}`;


const appCard = (a) => `<div class="col"><article class="card h-100 appcard reveal"><div class="card-body d-grid gap-3 align-content-start">
  <div><span class="tag">${a.tag}</span><h3 class="mt-1">${a.name}</h3><p class="m-0 fw-semibold">${a.kind}</p></div>
  <div><p class="tag mb-1">Para qué sirve</p><p class="m-0">${a.para}</p></div>
  <div class="accordion accordion-flush" id="acc-${a.id}">
    <div class="accordion-item"><h4 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#acc-${a.id}-1" aria-expanded="false" aria-controls="acc-${a.id}-1">Cómo funciona</button></h4><div id="acc-${a.id}-1" class="accordion-collapse collapse" data-bs-parent="#acc-${a.id}"><div class="accordion-body"><ol class="m-0 ps-3">${a.como.map(x => `<li>${x}</li>`).join('')}</ol></div></div></div>
    <div class="accordion-item"><h4 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#acc-${a.id}-2" aria-expanded="false" aria-controls="acc-${a.id}-2">Cómo se hizo</button></h4><div id="acc-${a.id}-2" class="accordion-collapse collapse" data-bs-parent="#acc-${a.id}"><div class="accordion-body"><ul class="m-0 ps-3">${a.hecho.map(x => `<li>${x}</li>`).join('')}</ul></div></div></div>
  </div>
  <p class="small-note m-0">${a.nota}</p>
  <a class="btn btn-primary btn-lg" href="@descargas">Descargar ${a.name}</a>
</div></article></div>`;

const sw = bySlug.software;
export const CONTENT = {
inicio: `
<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <p class="eyebrow rise">Morelia, Michoacán · Servicios digitales</p>
    <h1 class="slogan">${SLOGAN.map((l, i) => `<span class="rise" style="--d:${.08 + i * .1}s">${i === 1 ? `<em>${l}</em>` : l}</span>`).join('')}</h1>
    <p class="lede rise" style="--d:.4s">Creamos, implementamos y enseñamos a usar tecnología para negocios y personas de Morelia. Tecnología que impulsa nuestra comunidad.</p>
    <div class="d-flex flex-wrap gap-2 rise" style="--d:.5s">
      <a class="btn btn-light btn-lg" href="@contacto">Pedir cotización</a>
      <a class="btn btn-outline-light btn-lg" href="@servicios">Ver servicios</a>
      <button class="btn btn-outline-light btn-lg install" type="button" id="installBtn">Instalar app</button>
    </div>
  </div>
  <div class="hero-logo rise" style="--d:.3s"><img src="{{img:logo-full-dark.png}}" width="720" height="265" alt="Juchari Digital"></div>
</div><div class="tri" aria-hidden="true"></div></section>
${band(`<div class="row g-4 g-lg-5">
    <div class="col-lg-5">${head('Empieza por aquí', '¿Qué parte de tu negocio necesita moverse?', 'Primero señalamos el trabajo que se está haciendo difícil; después elegimos la herramienta que corresponda.')}</div>
    <div class="col-lg-7"><ol class="needs reveal">
      <li><a href="@web"><span class="n">01</span><b>Que me encuentren</b><small>Una página clara explica qué haces, dónde estás y cómo hablar contigo.</small><i aria-hidden="true">→</i></a></li>
      <li><a href="@software"><span class="n">02</span><b>Que el proceso avance</b><small>Una app web ordena registros, citas, inventario o tareas repetidas.</small><i aria-hidden="true">→</i></a></li>
      <li><a href="@marketing"><span class="n">03</span><b>Que el mensaje llegue</b><small>Presencia digital regular, útil y fácil de revisar.</small><i aria-hidden="true">→</i></a></li>
      <li><a href="@capacitacion"><span class="n">04</span><b>Que yo y mi equipo aprendamos</b><small>Capacitación para cualquier persona, y ayuda para usar bien lo que ya existe.</small><i aria-hidden="true">→</i></a></li>
    </ol></div></div>`, 'tint')}
${band(`${head('Lo que hacemos', 'Seis formas de que lo digital trabaje para ti.', 'Elige una tarjeta para ver qué incluye, sus beneficios y cómo trabajamos.')}
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">${SERVICES.map(svcCard).join('')}</div>`)}
${band(`<div class="row g-4 g-lg-5 align-items-center"><div class="col-lg-5">${head('Así se ve', 'Tecnología que se entiende y se usa.', 'Ejemplos de lo que armamos con y para los negocios.')}</div>
  <div class="col-lg-7 reveal">${carousel('inicio', [['site', 'Tu sitio, en cualquier pantalla', 'Presentación clara con precios y datos al día.'], ['catalog', 'Pedidos sin enredos', 'Catálogo y pedido completo desde el teléfono.'], ['calendar', 'Citas y reservaciones', 'Agenda en línea con horarios disponibles.'], ['training', 'Aprender sin prisa', 'Capacitación paciente para cualquier persona.']], 'Ejemplos de nuestro trabajo')}</div></div>`, 'tint')}
${band(`<div class="row g-4 g-lg-5 align-items-center">
    <div class="col-lg-5">${head('Hecho en Michoacán', 'Lo hecho a mano también merece lo digital.', 'Barro, madera, comida, costura: oficios que viven de la confianza. Un buen dato en línea los hace más fáciles de encontrar.')}</div>
    <div class="col-lg-7"><div class="photos reveal">
      <figure class="photo"><img src="{{img:taller-ceramica.jpg}}" width="720" height="1080" loading="lazy" alt="Artesano pintando con pincel una vasija de barro en su taller"></figure>
      <figure class="photo"><img src="{{img:cuencos-artesanales.jpg}}" width="960" height="640" loading="lazy" alt="Cuencos de barro apilados en un estante de madera"><figcaption>Imágenes ilustrativas (Pexels). No corresponden a clientes de Juchari Digital.</figcaption></figure>
    </div></div></div>`)}
${band(`<div class="row g-4 g-lg-5 align-items-center">
    <div class="col-lg-5">${head('Por qué lo hacemos', 'Los negocios no encuentran lo básico: precios y datos al día.', 'Lo vimos en nuestra encuesta de 200 respuestas en Morelia.')}</div>
    <div class="col-lg-7"><div class="row stats g-0 reveal">
      <div class="col-4"><b data-count="70" data-suffix="%">70%</b><span>quiere un sitio web</span></div>
      <div class="col-4"><b data-count="62" data-suffix="%">62%</b><span>topa con información desactualizada</span></div>
      <div class="col-4"><b data-count="46.5" data-suffix="%" data-dec="1">46.5%</b><span>no encuentra precios</span></div>
    </div><p class="small-note mt-3 mb-0">60.5% de la muestra tiene entre 18 y 24 años; no representa a toda la ciudad. <a href="@datos">Ver el análisis</a> · <a href="@nosotros">Conocer el proyecto</a></p></div>
  </div>`)}
${band(`<div class="row g-4">
    <div class="col-lg-5">${head('Para quién', 'Pensado para negocios chicos y para quien quiere aprender.')}</div>
    <div class="col-lg-7"><ul class="list reveal">
      <li><b>Micro y pequeños comercios:</b> presencia web, datos al día y herramientas que sí se usan.</li>
      <li><b>Emprendedores:</b> identidad digital y sitio de presentación.</li>
      <li><b>Negocios que venden productos:</b> catálogos, pedidos y cobros digitales.</li>
      <li><b>Negocios activos en redes:</b> orden en contenidos y consultas.</li>
      <li><b>Cualquier persona que quiera aprender:</b> capacitación práctica, segura y a su ritmo.</li>
    </ul></div></div>
  ${cta('Cuéntanos qué necesita tu negocio. Te respondemos con un diagnóstico y una cotización formal.', 'Pedir cotización', 'contacto')}`, 'tint')}`,

nosotros: `
${pageHead('Nosotros', 'Un proyecto local, hecho para la gente de aquí.', 'Juchari Digital es una iniciativa de servicios tecnológicos que apoya a personas, emprendedores y negocios de Morelia a usar mejor la tecnología: creando, implementando y enseñando.', [['origen', 'Cómo nació'], ['porque', 'Por qué'], ['principios', 'Principios'], ['objetivos', 'Objetivos'], ['apps', 'Apps de demostración'], ['equipo', 'Equipo']])}
${band(`<div id="origen" class="scroll-t"></div>
  ${head('Cómo nació', 'De una pregunta a un plan de negocio.')}
  <ol class="timeline">
    <li class="reveal"><span class="tl-dot"></span><h3>La pregunta</h3><p>Como proyecto de emprendimiento de Tecnologías de la Información (UTM, grupo 10C), nos preguntamos cómo acercar la tecnología a los negocios y a las personas de Morelia que más la necesitan.</p></li>
    <li class="reveal"><span class="tl-dot"></span><h3>La encuesta</h3><p>Preguntamos a 200 personas sobre su uso de tecnología, sus dificultades y las herramientas que les serían útiles. El resultado orientó qué servicios ofrecer primero.</p></li>
    <li class="reveal"><span class="tl-dot"></span><h3>Los servicios</h3><p>Partimos de desarrollo web, tiendas virtuales, marketing digital y capacitación. Después sumamos algo que vimos clave: ayudar a implementar tecnología que ya existe en el mercado, y crear software cuando no hay una herramienta adecuada.</p></li>
    <li class="reveal"><span class="tl-dot"></span><h3>El plan</h3><p>Planeamos recursos, equipo, costos, política de precios y estrategia comercial, con estimaciones que se validan con cotizaciones reales.</p></li>
    <li class="reveal"><span class="tl-dot"></span><h3>Lo que sigue</h3><p>Validar con negocios reales, ampliar la muestra a más personas mayores y medir resultados antes de crecer.</p></li>
  </ol>`)}
${band(`<div id="porque" class="scroll-t"></div>
  <div class="row g-4 g-lg-5">
    <div class="col-lg-6">${head('Por qué existimos', 'La tecnología abre oportunidades, pero no todos pueden aprovecharlas.')}
      <p class="mt-3 reveal">Algunos negocios no tienen presencia digital, no saben cómo promocionarse en internet o no cuentan con asesoría para elegir y usar las herramientas que ya existen. Y hay personas, de cualquier edad, que necesitan acompañamiento paciente para sentirse seguras con la tecnología.</p>
      <p class="small-note mt-3 mb-0 reveal">Estas necesidades se siguen validando con negocios y usuarios de Morelia.</p></div>
    <div class="col-lg-6"><ul class="list reveal">
      <li><b>Falta de presencia digital</b> en algunos negocios locales.</li>
      <li><b>Dificultad para promocionar</b> productos y servicios en internet.</li>
      <li><b>Herramientas sin usar</b> o mal elegidas, que no resuelven procesos comerciales.</li>
      <li><b>Necesidad de capacitación</b> accesible para quien no comprende la tecnología.</li>
    </ul><blockquote class="quote reveal mt-4 mb-0">Creemos que la tecnología debe ser una herramienta accesible para todos.</blockquote></div>
  </div>`, 'tint')}
${band(`<div id="principios" class="scroll-t"></div>
  ${head('Nuestros principios', 'Seis valores que guían cada decisión.')}
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
    ${[['Compromiso comunitario', 'Trabajamos con y para Morelia: negocios locales primero.'], ['Innovación orientada a personas', 'Una herramienta nueva solo vale si alguien la puede usar.'], ['Responsabilidad social', 'Medimos el efecto de lo que hacemos, no solo las ventas.'], ['Honestidad', 'Cotizamos por escrito y decimos con claridad qué sí y qué no.'], ['Accesibilidad e inclusión', 'Lenguaje sencillo y ritmo propio para cada persona.'], ['Aprendizaje continuo', 'Evaluamos, corregimos y mejoramos con lo que aprendemos.']].map(([t, d], i) => card(`<span class="num">0${i + 1}</span><h3>${t}</h3><p class="m-0">${d}</p>`)).join('')}
  </div>
  <div class="row g-3 mt-2">
    <div class="col-md-6"><div class="mv reveal"><span class="tag">Misión</span><p>Ofrecer soluciones tecnológicas accesibles y adaptadas a las necesidades de la comunidad, impulsando la digitalización de los negocios y el aprendizaje tecnológico de las personas.</p></div></div>
    <div class="col-md-6"><div class="mv reveal"><span class="tag">Visión</span><p>Ser un proyecto reconocido en Morelia por contribuir al desarrollo digital comunitario con servicios tecnológicos confiables y capacitación cercana.</p></div></div>
  </div>`)}
${band(`<div id="objetivos" class="scroll-t"></div>
  <div class="row g-4 g-lg-5">
    <div class="col-lg-5">${head('Objetivos', 'Qué queremos lograr.')}
      <div class="goal reveal mt-3"><span class="tag">Objetivo general</span><p>Contribuir a que los negocios y las personas de Morelia aprovechen las herramientas digitales para crecer y ganar autonomía.</p></div></div>
    <div class="col-lg-7"><p class="tag mb-2 reveal">Objetivos específicos · metas esperadas, no resultados comprobados</p>
    ${steps([['Mayor presencia digital', 'Visibilidad web formal para negocios que dependían solo del entorno físico.'], ['Aprovechamiento de herramientas', 'Gestión, comunicación y cobro electrónico en uso real, con tecnología creada o ya existente.'], ['Expansión comercial', 'Acceso a nuevos clientes en Morelia y sus alrededores.'], ['Habilidades prácticas para todas las personas', 'Menos rezago tecnológico y más autonomía en gestiones cotidianas.'], ['Soluciones con contexto local', 'Tecnología con pertinencia cultural y sensibilidad social.']])}</div>
  </div>`, 'tint')}
${band(`<div id="apps" class="scroll-t"></div>
  ${head('Apps de demostración', 'Dos programas que puedes descargar y probar.', 'Así mostramos lo que sabemos hacer: una tienda con reproductor de música y un gestor para llevar clientes, contactos, archivos y registros. Para descargarlos creas una cuenta de cliente gratis; cada app funciona por sí sola y guarda sus datos en tu dispositivo.')}
  <div class="row row-cols-1 row-cols-lg-2 g-3">${APPS.map(appCard).join('')}</div>`, 'tint')}
${band(`<div id="equipo" class="scroll-t"></div>
  ${head('Equipo', 'Dos responsables y un puesto de apoyo.')}
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${card(`<span class="avatar">JV</span><h3>Jorge Luis Venegas García</h3>${tag('Dirección tecnológica')}<p class="m-0">Desarrollo, infraestructura, respaldos y seguridad de cada proyecto.</p>`)}
    ${card(`<span class="avatar a2">JR</span><h3>Jonathan Yael Rosas Benavides</h3>${tag('Dirección administrativa-comercial')}<p class="m-0">Clientes, cotizaciones, contratos y seguimiento comercial.</p>`)}
    ${card(`<span class="avatar a3">+</span><h3>Especialista digital</h3>${tag('Puesto propuesto')}<p class="m-0">Persona por definir, sujeta a contratación y capacidad financiera.</p>`)}
  </div>
  ${cta('Proyecto académico de Tecnologías de la Información, UTM, grupo 10C. ¿Quieres trabajar con nosotros?', 'Escríbenos', 'contacto')}`)}`,

musica: MUSIC,
gestor: GESTOR,

servicios: `
${pageHead('Servicios', 'Creamos, implementamos y enseñamos.', 'Seis servicios que se combinan según lo que necesite tu negocio. Cada proyecto se cotiza según alcance, horas, herramientas y mantenimiento, y los montos finales se acuerdan por escrito antes de empezar.', [['lineas', 'Servicios'], ['como', 'Cómo trabajamos'], ['reglas', 'Reglas']])}
${band(`<div id="lineas" class="scroll-t"></div>
  <h2 class="visually-hidden">Nuestros servicios</h2>
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">${SERVICES.map(svcCard).join('')}</div>
  <p class="note reveal">Las tarifas están pendientes de validación con cotizaciones reales, por eso no se publican precios de web, tienda ni marketing.</p>`)}
${band(`<div class="row g-4 g-lg-5 align-items-center"><div class="col-lg-5">${head('Criterio', 'No todo reto necesita una aplicación nueva.', 'Antes de construir, comparamos tu proceso con lo que ya existe.')}</div>
  <div class="col-lg-7"><ol class="needs reveal">
    <li><a href="@web"><span class="n">Si falta explicar</span><b>Una página clara</b><small>Qué haces, horarios, ubicación y contacto.</small><i aria-hidden="true">→</i></a></li>
    <li><a href="@implementacion"><span class="n">Si falta organizar</span><b>Una herramienta que ya existe</b><small>La elegimos, instalamos y te enseñamos a usarla.</small><i aria-hidden="true">→</i></a></li>
    <li><a href="@software"><span class="n">Si falta operar</span><b>Una app a la medida</b><small>Solo cuando ninguna herramienta resuelve tu caso.</small><i aria-hidden="true">→</i></a></li>
  </ol></div></div>`, 'tint')}
${band(`<div id="como" class="scroll-t"></div>
  <div class="row g-4 g-lg-5"><div class="col-lg-5">${head('Cómo trabajamos', 'De la primera visita a la entrega.', 'Cuatro etapas documentadas, con alcance, fechas y cambios acordados por escrito.')}</div>
  <div class="col-lg-7">${steps([['Levantamiento de necesidades', 'Visita o llamada para entender el negocio y diagnosticar carencias.'], ['Alcance, calendario y cotización', 'Propuesta formal con portafolio y condiciones de pago.'], ['Desarrollo, implementación y revisión', 'Avances revisados contigo antes de publicar o dejar en uso.'], ['Entrega, capacitación y cobro', 'Firma de conformidad, credenciales ordenadas y soporte según lo contratado.']])}</div></div>`, 'tint')}
${band(`<div id="reglas" class="scroll-t"></div>
  ${head('Reglas del servicio', 'Cuatro compromisos por escrito.')}
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3">
    ${card(`${tag('Transparencia')}<p class="m-0">Cotizaciones, alcance, fechas, cambios y condiciones de pago acordados por escrito.</p>`)}
    ${card(`${tag('Privacidad')}<p class="m-0">Confidencialidad, acceso limitado a la información y autorización antes de publicar contenidos.</p>`)}
    ${card(`${tag('Seguridad')}<p class="m-0">Respaldos, autenticación multifactor cuando sea viable y accesos documentados.</p>`)}
    ${card(`${tag('Acompañamiento')}<p class="m-0">Capacitación paciente y revisión de satisfacción después de la entrega.</p>`)}
  </div>
  ${cta('Cuéntanos qué necesitas y armamos la propuesta.', 'Pedir cotización', 'contacto')}`)}`,

software: `
${pageHead('Servicio 06', 'Software del tamaño de tu negocio.', 'Cuando no existe una herramienta que resuelva tu caso, la desarrollamos contigo. Se instala en el teléfono, funciona sin conexión y se construye por etapas.', [['soluciones', 'Soluciones'], ['pwa', 'Por qué app web'], ['tamanos', 'Tamaños'], ['entrega', 'Cómo se entrega']], ['servicios', 'Todos los servicios'])}
${band(`<div class="row g-4 g-lg-5 align-items-center"><div class="col-lg-5">${head('Vista rápida', 'Herramientas sencillas que reemplazan la libreta.', 'Si ya existe una herramienta que te sirve, primero te ayudamos a implementarla: ese es nuestro servicio 05.')}<p class="mt-3"><a href="@implementacion">Ver implementación de tecnología existente →</a></p></div>
  <div class="col-lg-7 reveal">${carousel('software', sw.slides, 'Imágenes de software para microempresas')}</div></div>`)}
${band(`<div id="soluciones" class="scroll-t"></div>
  ${head('Soluciones', 'Elige por lo que necesitas resolver.')}
  <div class="chips reveal" role="group" aria-label="Filtrar soluciones">${NEEDS.map(([k, l], i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-filter="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
  <p class="small-note mt-2" id="filterCount" aria-live="polite">Mostrando las 7 soluciones.</p>
  <div class="row row-cols-1 row-cols-md-2 g-3 mt-1" id="softGrid">
  ${SOFT.map(s => `<div class="col" data-need="${s.need}"><article class="card h-100 lift reveal"><div class="card-body d-grid gap-3 align-content-start">
    <div class="d-flex justify-content-between align-items-baseline gap-2"><h3>${s.name}</h3>${tag(needLabel[s.need])}</div>
    <p class="m-0">${s.what}</p>
    <ul class="list ben">${s.ben.map(b => `<li>${b}</li>`).join('')}</ul>
    <p class="small-note m-0"><b>Para:</b> ${s.para}.</p>
    <a class="btn btn-outline-primary align-self-start" href="@contacto" data-service="${SOFT_SERVICE}" data-soft="${s.name}">Me interesa</a>
  </div></article></div>`).join('')}
  </div>`, 'tint')}
${band(`<div id="pwa" class="scroll-t"></div>
  <div class="row g-4 g-lg-5 align-items-center"><div class="col-lg-5">${head('Por qué una app web instalable', 'Una app sin tienda de apps ni costo de app nativa.', 'Usamos PWA: la misma tecnología de esta página.')}</div>
  <div class="col-lg-7"><div class="row row-cols-1 row-cols-sm-2 g-3">
    ${card(`<h3>Se instala en el teléfono</h3><p class="m-0">Un toque y queda en la pantalla de inicio, sin descargar de una tienda.</p>`)}
    ${card(`<h3>Funciona sin conexión</h3><p class="m-0">Sigue abierta aunque falle el internet en el local.</p>`)}
    ${card(`<h3>Una sola versión</h3><p class="m-0">Sirve en Android, iPhone y computadora; se actualiza sola.</p>`)}
    ${card(`<h3>Más accesible</h3><p class="m-0">Una app web cuesta menos de mantener que dos apps nativas.</p>`)}
  </div><p class="note mt-3 reveal">Importante: una solicitud guardada sin conexión no es un pedido ni una cita confirmados. La confirmación necesita internet y un sistema que la reciba; la app lo avisa con claridad.</p></div></div>`)}
${band(`<div id="tamanos" class="scroll-t"></div>
  ${head('Tamaños', 'Empieza pequeño y crece por módulos.')}
  <div class="row row-cols-1 row-cols-lg-3 g-3">
    ${card(`${tag('Herramienta sencilla')}<h3>Desde $8,000 <small>antes de IVA</small></h3><p class="m-0">Una solución: catálogo, citas, formulario o automatización básica. Alcance validado en cotización.</p>`)}
    ${card(`${tag('Sistema por módulos')}<h3>Cotización tras diagnóstico</h3><p class="m-0">Varias soluciones conectadas: por ejemplo catálogo, inventario y ventas.</p>`)}
    ${card(`${tag('A la medida')}<h3>Cotización tras diagnóstico</h3><p class="m-0">Un proceso propio de tu negocio, construido por etapas con tu revisión.</p>`)}
  </div>
  <p class="note reveal mt-3">Precio inicial de referencia del plan del proyecto, sujeto a validación con cotizaciones reales. El IVA se desglosa por separado.</p>`, 'tint')}
${band(`<div id="entrega" class="scroll-t"></div>
  <div class="row g-4 g-lg-5"><div class="col-lg-5">${head('Cómo se entrega', 'Cinco pasos, con tu revisión en cada uno.')}</div>
  <div class="col-lg-7">${steps([['Diagnóstico', 'Entendemos cómo trabajas hoy y qué te quita tiempo.'], ['Prototipo', 'Te mostramos pantallas antes de construir.'], ['Pruebas contigo', 'Lo usas con datos reales y ajustamos.'], ['Entrega y capacitación', 'Te enseñamos a usarlo, con ritmo propio.'], ['Soporte', 'Mantenimiento y respaldos según lo contratado.']])}</div></div>
  ${cta('Cuéntanos cómo llevas hoy tus pedidos, citas o inventario y te proponemos el tamaño adecuado.', 'Pedir diagnóstico', 'contacto', SOFT_SERVICE)}
  <div class="d-grid gap-3 mt-2">${head('Más servicios', 'También te pueden interesar.')}${others('software')}</div>`)}`,

datos: `
${pageHead('Datos', 'Lo que dicen las cifras oficiales y lo que contestaron 200 personas.', 'Reunimos datos de INEGI y de organismos del sector, y los ponemos junto a nuestra encuesta propia en Morelia. Cada cifra trae su fuente y su año.', [['resumen', 'Resumen'], ['conectividad', 'Conectividad'], ['morelia', 'Morelia y su economía'], ['mipymes', 'Negocios y tecnología'], ['comercio', 'Comercio electrónico'], ['encuesta', 'Nuestra encuesta'], ['significado', 'Qué significa'], ['metodologia', 'Metodología'], ['fuentes', 'Fuentes']])}

${band(`<div id="resumen" class="scroll-t"></div>
  ${head('Resumen', 'Cuatro cifras para entender el contexto.', 'Casi todas las personas ya usan internet; la mayoría de los negocios pequeños todavía no lo aprovecha. Ahí trabajamos.')}
  <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
    ${dStat('86.1%', 'de las personas de 6 años y más en México usan internet (104.9 millones).', 'Nacional · INEGI, ENDUTIH 2025 · [1]')}
    ${dStat(pct(DATA.mich.internet, DATA.mich.unidades) + '%', 'de las unidades económicas de Michoacán usó internet en sus actividades (cálculo propio con cifras del Censo).', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [5]', 'alt')}
    ${dStat('97.2%', 'de las unidades económicas de Michoacán son micro: tienen de 0 a 10 personas.', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [5]')}
    ${dStat('849,053', 'habitantes tiene el municipio de Morelia.', 'Morelia · INEGI, Censo de Población y Vivienda 2020 · [9]')}
  </div>
  <p class="small-note m-0">Los números entre corchetes remiten a la lista de <button type="button" class="btn btn-link p-0 align-baseline small-note" data-scroll="fuentes">Fuentes</button>. Los años cambian según la fuente y se indican siempre.</p>`)}

${band(`<div id="conectividad" class="scroll-t"></div>
  ${head('Conectividad', 'México ya está conectado, pero no todos igual.', 'Datos nacionales de la encuesta del INEGI sobre uso de tecnologías en los hogares (ENDUTIH).')}
  <div class="row g-4 align-items-start">
    <div class="col-lg-7">${dFig(lineChart(), 'Usuarios de internet en México, 2015 a 2025', 'Porcentaje de la población de 6 años y más.', 'Nacional · INEGI, ENDUTIH (serie 2015-2024 en [3]; 2025 en [1])')}</div>
    <div class="col-lg-5 d-grid gap-3">
      ${dFig(donut(DATA.internet2025, '86.1%', 'Personas que usan internet en México, 2025', '86.1 por ciento de la población de 6 años y más usa internet; el resto, 13.9 por ciento, no.'), 'Quién usa internet', '', 'Nacional · INEGI, ENDUTIH 2025 · [1]')}
      <ul class="dkey"><li><i></i>Usan internet</li><li><i class="g"></i>No lo usan</li></ul>
    </div></div>
  <div class="row g-4">
    <div class="col-lg-6"><div class="dfig reveal"><div class="dfig-t"><b>Uso de internet por edad, 2025</b><span>Porcentaje de cada grupo de edad.</span></div>
      ${bar('15 a 24 años', 97.6)}${bar('25 a 34 años', 96.5)}${bar('35 a 44 años', 94.3)}${bar('65 a 74 años', 57.8, 1)}${bar('75 años y más', 30.3, 1)}
      <p class="dfig-s">${dSrc('Nacional · INEGI, ENDUTIH 2025 (Reporte de resultados) · [2]')}</p><p class="small-note m-0">El reporte no publica en su texto los grupos de 45 a 64 años, por eso no aparecen.</p></div></div>
    <div class="col-lg-6"><div class="dfig reveal"><div class="dfig-t"><b>Ciudad y campo, 2025</b><span>Porcentaje de personas que usan internet.</span></div>
      ${bar('Zona urbana', 88.9)}${bar('Zona rural', 75.2, 1)}
      <p class="m-0">La brecha en compras por internet entre zonas urbanas y rurales fue de <b>20.9 puntos porcentuales</b> (ENDUTIH 2025).</p>
      <p class="dfig-s">${dSrc('Nacional · INEGI, ENDUTIH 2025 · [1] [2]')}</p></div></div></div>
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${dStat('78.3%', 'de los hogares tenía internet en 2025; en 2015 era 39.1%.', 'Nacional · INEGI, ENDUTIH 2025 · [1]')}
    ${dStat('84.6%', 'de las personas de 6 años y más usó teléfono celular en 2025.', 'Nacional · INEGI, ENDUTIH 2025 · [1]')}
    ${dStat('97.3%', 'de quienes usan internet se conectan con un teléfono inteligente.', 'Nacional · INEGI, ENDUTIH 2025 · [2]')}
  </div>
  <div class="row g-4">
    <div class="col-lg-6"><div class="dfig reveal"><div class="dfig-t"><b>¿Por qué 20 millones de personas no usan internet?</b><span>Razones principales, 2024 (personas de 6 años y más que no lo usan).</span></div>
      ${bar('No sabe utilizarlo', 56.1, 1)}${bar('No le interesa o no lo necesita', 16.5, 1)}${bar('Falta de recursos económicos', 10.8, 1)}
      <p class="dfig-s">${dSrc('Nacional · INEGI, Estadísticas a propósito del Día Mundial de Internet (ENDUTIH 2024) · [3]')}</p><p class="small-note m-0">Hay otras razones menores que este resumen no detalla.</p></div></div>
    <div class="col-lg-6 d-grid gap-3 align-content-start"><div class="note reveal"><b>Michoacán.</b> La prensa local reportó que 82.5% de la población del estado usa internet (3,776,256 personas), con base en la ENDUTIH 2024.<br>${dSrc('Michoacán · MiMorelia.com, 6 de mayo de 2025 · [11]')} No pudimos abrir el tabulado oficial del INEGI, así que tomamos esta cifra como referencia y no como dato oficial verificado.</div>
      <div class="note reveal"><b>Lo importante para nosotros.</b> La razón principal de no usar internet es no saber usarlo: más que falta de señal, falta confianza y capacitación.</div></div></div>`, 'tint')}

${band(`<div id="morelia" class="scroll-t"></div>
  ${head('Morelia y su economía', 'Una ciudad grande dentro de un estado de micronegocios.', 'Lo que sabemos con fuentes oficiales sobre Morelia y Michoacán.')}
  <div class="row g-4 align-items-center">
    <div class="col-lg-6">${dFig(michoacanSchema(), 'Morelia dentro de Michoacán', 'Esquema ilustrativo: no es un mapa.', 'Esquema ilustrativo de Juchari Digital, sin datos')}</div>
    <div class="col-lg-6">
      <div class="row row-cols-1 row-cols-sm-2 g-3 align-items-start">
        ${dStat('4,748,846', 'habitantes en Michoacán de Ocampo.', 'Michoacán · INEGI, Censo 2020 · [9]')}
        ${dStat('849,053', 'habitantes en el municipio de Morelia.', 'Morelia · INEGI, Censo 2020 · [9]')}
        ${dStat('260,631', 'unidades económicas privadas y paraestatales en Michoacán.', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [5]')}
        ${dStat('832,096', 'personas ocupadas en esas unidades.', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [5]')}
      </div></div></div>
  <div class="row g-4">
    <div class="col-lg-6">${dFig(waffle(DATA.moreliaUnidades, 'Morelia: 18.0% de las unidades económicas de Michoacán', 'Cuadrícula de 100 cuadros con 18 llenos, que representan el 18.0 por ciento.'), 'Morelia concentra 18.0% de las unidades económicas del estado', 'Cada cuadro vale 1%.', 'Morelia · INEGI, Censos Económicos 2024 (datos de 2023) · [7]')}</div>
    <div class="col-lg-6">${dFig(waffle(DATA.moreliaPersonal, 'Morelia: 24.1% del personal ocupado de Michoacán', 'Cuadrícula de 100 cuadros con 24 llenos, que representan 24.1 por ciento redondeado.', 'c-orange'), 'y 24.1% del personal ocupado', 'Cada cuadro vale 1% (24.1% se dibuja con 24 cuadros).', 'Morelia · INEGI, Censos Económicos 2024 (datos de 2023) · [7]')}</div></div>
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${dStat('28.7%', 'del valor agregado censal bruto de Michoacán se genera en Morelia.', 'Morelia · INEGI, Censos Económicos 2024 (datos de 2023) · [7]')}
    ${dStat('43.0%', 'de las unidades económicas de Michoacán son comercios al por menor (tiendas, abarrotes, etc.).', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [7]')}
    ${dStat('67.9%', 'de las unidades económicas de Michoacán eran informales en 2023 (65.2% en 2018).', 'Michoacán · INEGI, Censos Económicos 2024 · [5]', 'alt')}
  </div>
  <p class="note reveal mt-3"><b>Sin dato verificado.</b> No encontramos en las fuentes abiertas el número de unidades económicas de Morelia por sector ni por tamaño, ni cuántas usan internet. Por eso mostramos a Morelia solo con su peso dentro del estado.</p>`)}

${band(`<div id="mipymes" class="scroll-t"></div>
  ${head('Negocios y tecnología', 'Casi todos son micro, y muy pocos usan internet para trabajar.', 'Datos de los Censos Económicos 2024 del INEGI (referidos al año 2023).')}
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${dStat('95.4%', 'de las unidades económicas de México son micro y dan trabajo a 41.4% del personal.', 'Nacional · INEGI, Censos Económicos 2024 (datos de 2023) · [6]')}
    ${dStat('97.2%', 'en Michoacán son micro, con 64.1% del personal ocupado.', 'Michoacán · INEGI, Censos Económicos 2024 (datos de 2023) · [5]')}
    ${dStat('5.5%', 'de las unidades económicas del país vendió por internet; entre las micro, 4.4%.', 'Nacional · INEGI, Estadísticas a propósito del Día de las Mipymes (2023) · [8]', 'alt')}
  </div>
  <div class="row g-4 align-items-start">
    <div class="col-lg-7">${dFig(groupedBars(), 'Uso de internet y ventas por internet, según tamaño del negocio', 'Porcentaje de unidades económicas de cada tamaño, 2023.', 'Nacional · INEGI, Estadísticas a propósito del Día de las Mipymes · [8]')}</div>
    <div class="col-lg-5 d-grid gap-3">
      <div class="dfig reveal"><div class="dfig-t"><b>De cada 10 negocios micro…</b><span>…solo unos 2 usaron internet (23.5%).</span></div>${pictogram('shop', 23.5, 'De cada 10 negocios micro, 2.35 usaron internet', 'Diez tiendas dibujadas; dos y un tercio de ellas están coloreadas, para representar 23.5 por ciento.').replace('class="dchart picto"', 'class="dchart picto shops"')}<p class="dfig-s">${dSrc('Nacional · INEGI, Día de las Mipymes (2023) · [8]')}</p></div>
      <div class="dfig reveal"><div class="dfig-t"><b>En Michoacán, cerca de 2 de cada 10</b><span>${pct(DATA.mich.internet, DATA.mich.unidades)}% de las unidades usó internet; a nivel nacional, ${pct(DATA.nac.internet, DATA.nac.unidades)}%.</span></div>${pictogram('shop', pct(DATA.mich.internet, DATA.mich.unidades), 'Unidades económicas de Michoacán que usaron internet', 'Diez tiendas dibujadas; poco más de dos están coloreadas, para representar 21.8 por ciento.').replace('class="dchart picto"', 'class="dchart picto shops"')}<p class="dfig-s">${dSrc('Cálculo propio: 56,725 de 260,631 (Mich.) y 1,444,950 de 5,468,180 (nac.) · [5] [6]')}</p></div>
    </div></div>
  <div class="row row-cols-1 g-3">
    ${card(`<h3>Herramientas digitales en Michoacán</h3><p class="m-0">51,201 unidades usaron herramientas digitales en 2023. Las más frecuentes fueron los buscadores (82.5%) y los repositorios (59.7%). ${dSrc('Michoacán · Censos Económicos 2024 · [5]')}</p>`)}
  </div>
  <p class="note reveal mt-3"><b>Cómo leerlo.</b> Los porcentajes por tamaño son nacionales; para Michoacán solo tenemos el total y el dato de micro como proporción de unidades. Los años coinciden (2023), pero los números salen de comunicados distintos del INEGI.</p>`, 'tint')}

${band(`<div id="comercio" class="scroll-t"></div>
  ${head('Comercio electrónico y redes sociales', 'Se compra y se platica en línea, desde el teléfono.', 'Mezclamos datos oficiales del INEGI con un estudio de la industria. Los distinguimos con una etiqueta.')}
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${dStat('37.3%', 'de las personas que usan internet compraron algo en línea en 2025 (35.8% en 2024).', 'Oficial · Nacional · INEGI, ENDUTIH 2025 y 2024 · [2] [4]')}
    ${dStat('90.6%', 'de quienes usan teléfono inteligente usan mensajería instantánea; 80.4% usa redes sociales.', 'Oficial · Nacional · INEGI, ENDUTIH 2025 · [2]')}
    ${dStat('$941 mil millones', 'de pesos fue el valor del comercio electrónico minorista en 2025 (+19.2% frente a 2024).', 'Sector · Nacional · AMVO, Estudio de Venta Online 2026 · [10]', 'alt')}
  </div>
  <div class="row g-4">
    <div class="col-lg-6"><div class="dfig reveal"><div class="dfig-t"><b>¿Qué compran en línea?</b><span>Productos más comprados por quienes compraron, 2025.</span></div>
      ${bar('Artículos de uso e higiene personal', 78.7)}${bar('Artículos para el hogar', 50.6)}${bar('Transporte por plataforma', 38.2)}
      <p class="dfig-s">${dSrc('Oficial · Nacional · INEGI, ENDUTIH 2025 · [2]')}</p></div></div>
    <div class="col-lg-6 d-grid gap-3 align-content-start">
      ${card(`<h3>77.2 millones de compradores digitales</h3><p class="m-0">Según la AMVO, en 2025 había 77.2 millones de personas que compraron en línea, el doble que en 2018. Equivale a 88.2% de las personas de 18 años o más que usan internet. ${dSrc('Sector · AMVO, Estudio de Venta Online 2026 · [10]')}</p>`)}
      ${card(`<h3>Las redes sociales influyen en la compra</h3><p class="m-0">La AMVO reporta que las redes sociales son la fuente de información más influyente para decidir una compra, por encima de los buscadores. ${dSrc('Sector · AMVO, Estudio de Venta Online 2026 · [10]')}</p>`)}
    </div></div>
  <p class="note reveal mt-3"><b>Sin dato verificado.</b> No pudimos confirmar una cifra de cuántos negocios venden por WhatsApp. Lo que sí está medido es que 9 de cada 10 personas con teléfono inteligente usan mensajería, por eso la incluimos en nuestras propuestas.</p>`)}

${band(`<div id="encuesta" class="scroll-t"></div>
  ${head('Nuestra encuesta', 'Lo que contestaron 200 personas en Morelia.', 'Encuesta propia procesada en Excel y Jamovi. 84.5% usa internet siempre y 60.5% tiene entre 18 y 24 años. No es oficial ni representa a toda la ciudad.')}
  <p class="m-0">${tag('Datos propios')} ${dSrc('Juchari Digital, encuesta propia, n = 200, Morelia')}</p>
  <div id="uso" class="scroll-t"></div>
  <div class="row g-4 g-lg-5">
  <div class="col-lg-6"><h3 class="h3x mb-4">Herramientas que considera útiles</h3>${bar('Sitio web', 70)}${bar('Redes sociales', 68)}${bar('Pedidos o reservaciones', 58)}</div>
  <div class="col-lg-6"><h3 class="h3x mb-4">Dificultades más citadas</h3>${bar('Información desactualizada', 62, 1)}${bar('No encuentra precios', 46.5, 1)}</div></div>
  <div class="note reveal"><b>Compárala con lo oficial.</b> En nuestra muestra 84.5% usa internet siempre; a nivel nacional, 86.1% lo usa (ENDUTIH 2025). Son preguntas distintas, pero ambas dicen que la gente ya está en línea. Lo que falla es lo que encuentra al buscar.</div>
  <div id="spearman" class="scroll-t"></div>
  <div class="d-grid gap-2"><h3 class="h3x">Correlaciones de Spearman (n = 200)</h3><p class="lede m-0">Muestran qué va junto, no qué causa qué. Sirven para ordenar prioridades.</p></div>
  <div class="table-responsive reveal"><table class="table table-hover align-middle mb-0">
    <thead><tr><th scope="col">Variables</th><th scope="col">ρ</th><th scope="col">Lectura</th></tr></thead>
    <tbody>
      <tr><td>Facilidad para aprender y familiaridad digital</td><td class="mono">0.726</td><td><span class="badge text-bg-primary">Positiva fuerte</span></td></tr>
      <tr><td>Encontrar información y satisfacción</td><td class="mono">0.539</td><td><span class="badge text-bg-primary">Positiva moderada</span></td></tr>
      <tr><td>Buscar negocios en línea e importancia de lo digital</td><td class="mono">0.418</td><td><span class="badge text-bg-primary">Positiva moderada</span></td></tr>
      <tr><td>Facilidad para aprender e interés en IA</td><td class="mono">0.315</td><td><span class="badge text-bg-secondary">Positiva débil a moderada</span></td></tr>
      <tr><td>Facilidad para aprender y dificultades frecuentes</td><td class="mono">−0.349</td><td><span class="badge text-bg-danger">Negativa débil a moderada</span></td></tr>
    </tbody></table></div>
  <p class="small-note mt-2 mb-0">Todas con p &lt; .001.</p>`, 'tint')}

${band(`<div id="significado" class="scroll-t"></div>
  ${head('Qué significa para Juchari Digital', 'Cada dato apunta a un servicio.', 'Esta tabla une lo que encontramos con lo que ofrecemos. Es nuestra interpretación, no una conclusión de las fuentes.')}
  ${dFig(businessScene(), 'Un negocio local, conectado', 'Ilustración: tienda, teléfono, ubicación, carrito y señal de internet.', 'Ilustración original de Juchari Digital')}
  <div class="table-responsive reveal"><table class="table table-hover align-top mb-0 dtable">
    <thead><tr><th scope="col">Dato</th><th scope="col">Qué nos dice</th><th scope="col">Servicio que lo atiende</th></tr></thead>
    <tbody>
      <tr><td><b>97.2%</b> de unidades de Michoacán son micro; solo <b>23.5%</b> de las micro usa internet</td><td>Hay un gran espacio para negocios pequeños que aún no tienen presencia en línea.</td><td><a href="@web">Desarrollo web</a></td></tr>
      <tr><td><b>37.3%</b> de los usuarios compró en línea (2025); comercio electrónico de <b>$941 mil millones</b></td><td>Comprar por internet ya es normal; falta que los negocios locales puedan recibir pedidos y cobros.</td><td><a href="@tienda">Tiendas virtuales</a></td></tr>
      <tr><td><b>90.6%</b> usa mensajería y <b>80.4%</b> redes sociales (usuarios de teléfono inteligente)</td><td>Los clientes están en el teléfono; conviene mostrar productos y responder ahí.</td><td><a href="@marketing">Marketing digital</a></td></tr>
      <tr><td><b>56.1%</b> de quienes no usan internet dice que no sabe usarlo</td><td>La barrera es de aprendizaje y confianza, no solo de acceso.</td><td><a href="@capacitacion">Capacitación tecnológica</a></td></tr>
      <tr><td><b>20.9</b> puntos de brecha urbano-rural en compras en línea</td><td>No todas las zonas aprovechan igual; los apoyos deben ser sencillos y con acompañamiento.</td><td><a href="@capacitacion">Capacitación tecnológica</a></td></tr>
      <tr><td>Solo <b>4.4%</b> de las micro vendió por internet (2023)</td><td>Hay herramientas que ya existen pero no se usan bien; ayudamos a elegirlas e instalarlas.</td><td><a href="@implementacion">Implementación de tecnología existente</a></td></tr>
      <tr><td>Nuestra encuesta: <b>62%</b> halla información desactualizada y <b>46.5%</b> no encuentra precios</td><td>Falta una herramienta simple para mantener catálogo, precios y pedidos al día.</td><td><a href="@software">Software para microempresas</a></td></tr>
    </tbody></table></div>`)}

${band(`<div id="metodologia" class="scroll-t"></div>
  ${head('Metodología y límites', 'Qué es oficial, qué es propio y qué no se puede concluir.')}
  <div class="row row-cols-1 row-cols-md-3 g-3">
    ${card(`${tag('Oficial')}<h3>Datos del INEGI</h3><p class="m-0">ENDUTIH 2025 y 2024, Censos Económicos 2024 (datos de 2023) y Censo de Población 2020. Son encuestas y censos del gobierno; cada cifra va con su año.</p>`)}
    ${card(`${tag('Sector')}<h3>Datos de la industria</h3><p class="m-0">El Estudio de Venta Online 2026 de la AMVO es de una asociación de empresas de comercio electrónico. Es útil, pero no es una estadística oficial.</p>`)}
    ${card(`${tag('Propio')}<h3>Nuestra encuesta</h3><p class="m-0">200 personas en Morelia. No se eligieron al azar, así que no representan a toda la ciudad.</p>`)}
  </div>
  <div class="row g-4 g-lg-5"><div class="col-lg-6"><h3 class="h3x mb-3">Lo que sí podemos decir</h3><ul class="list ben reveal"><li>La mayoría de las personas en México ya usa internet y celular.</li><li>Casi todos los negocios son micro y pocos usan internet o venden en línea.</li><li>En nuestra muestra, lo básico (precios y datos al día) es lo que más se echa de menos.</li></ul></div>
  <div class="col-lg-6"><h3 class="h3x mb-3">Lo que no podemos decir</h3><ul class="list reveal"><li>Que los datos de nuestra encuesta valgan para toda Morelia.</li><li>Cuántos negocios de Morelia usan internet: no hay dato verificado.</li><li>Que una cifra nacional sea igual en Michoacán o Morelia.</li><li>Que internet cause más ventas: los datos muestran relación, no causa.</li></ul></div></div>
  <div class="note reveal"><b>Límites de la encuesta.</b> Solo 38 de 200 participantes tienen 45 años o más y el diseño de la muestra no permite generalizar a toda la ciudad. El resultado de edad y dificultades pide revisión. El siguiente paso es validar con negocios reales y ampliar la muestra en personas mayores.</div>
  <div class="note reveal"><b>Cuidado con los años.</b> ENDUTIH es de 2025 (y 2024 donde se indica); los Censos Económicos describen 2023; el Censo de Población es de 2020. No sumamos ni restamos cifras de años distintos.</div>`, 'tint')}

${band(`<div id="fuentes" class="scroll-t"></div>
  ${head('Fuentes', 'Documentos que abrimos y leímos.', 'Los enlaces llevan a la fuente original. Las cifras de la página salen solo de estos documentos.')}
  <ol class="dsrc reveal">
    <li><b>Encuesta Nacional sobre Disponibilidad y Uso de Tecnologías de la Información en los Hogares (ENDUTIH) 2025. Comunicado de prensa 32/26</b><span>INEGI · 16 de junio de 2026 · datos de 2025</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/endutih/ENDUTIH_25.pdf" target="_blank" rel="noopener">inegi.org.mx · ENDUTIH_25.pdf</a></li>
    <li><b>ENDUTIH 2025. Reporte de resultados 19/26</b><span>INEGI · 16 de junio de 2026 · datos de 2025</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/endutih/ENDUTIH_25_RR.pdf" target="_blank" rel="noopener">inegi.org.mx · ENDUTIH_25_RR.pdf</a></li>
    <li><b>Estadísticas a propósito del Día Mundial de Internet. Comunicado de prensa 25/26</b><span>INEGI · 13 de mayo de 2026 · ENDUTIH 2024, serie 2015-2024</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/aproposito/2026/EAP_Internet26.pdf" target="_blank" rel="noopener">inegi.org.mx · EAP_Internet26.pdf</a></li>
    <li><b>ENDUTIH 2024. Reporte de resultados 9/25</b><span>INEGI · 6 de mayo de 2025 · datos de 2024 (compras en línea 2024)</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/endutih/ENDUTIH_24_RR.pdf" target="_blank" rel="noopener">inegi.org.mx · ENDUTIH_24_RR.pdf</a></li>
    <li><b>Censos Económicos 2024. Resultados definitivos: Michoacán. Comunicado de prensa 95/25</b><span>INEGI · 24 de julio de 2025 · datos de 2023</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/ce/CE_2024_Def_Mich.pdf" target="_blank" rel="noopener">inegi.org.mx · CE_2024_Def_Mich.pdf</a></li>
    <li><b>Censos Económicos 2024. Resultados definitivos nacionales. Comunicado de prensa 79/25</b><span>INEGI · 24 de julio de 2025 · datos de 2023</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/ce/CE2024_def.pdf" target="_blank" rel="noopener">inegi.org.mx · CE2024_def.pdf</a></li>
    <li><b>Censos Económicos 2024. Resumen de Michoacán de Ocampo (participación de Morelia y sectores)</b><span>INEGI · datos de 2023</span><a href="https://www.inegi.org.mx/contenidos/programas/ce/2024/doc/mmich_ce24.pdf" target="_blank" rel="noopener">inegi.org.mx · mmich_ce24.pdf</a></li>
    <li><b>Estadísticas a propósito del Día de las Micro, Pequeñas y Medianas Empresas (mipymes). Comunicado de prensa 71/25</b><span>INEGI · 25 de junio de 2025 · datos de 2023 (resultados oportunos de los Censos Económicos 2024)</span><a href="https://www.inegi.org.mx/contenidos/saladeprensa/aproposito/2025/EAP_MIPYMES_25.pdf" target="_blank" rel="noopener">inegi.org.mx · EAP_MIPYMES_25.pdf</a></li>
    <li><b>Censo de Población y Vivienda 2020. Presentación de resultados: Michoacán de Ocampo</b><span>INEGI · 2021 · datos de 2020</span><a href="https://www.inegi.org.mx/contenidos/programas/ccpv/2020/doc/cpv2020_pres_res_mich.pdf" target="_blank" rel="noopener">inegi.org.mx · cpv2020_pres_res_mich.pdf</a></li>
    <li><b>Estudio de Venta Online 2026 (versión pública)</b><span>Asociación Mexicana de Venta Online (AMVO) · marzo de 2026 · datos de 2025 · copia alojada por Produ; no es una fuente oficial</span><a href="https://images.produ.com/wp-content/uploads/2026/03/12132700/AMVO_Estudio-de-Venta-Online-2026-Prensa-1_compressed.pdf" target="_blank" rel="noopener">images.produ.com · AMVO Estudio de Venta Online 2026</a></li>
    <li><b>En Michoacán, 82.5% de la población usa Internet, revela encuesta del Inegi</b><span>MiMorelia.com · 6 de mayo de 2025 · nota de prensa sobre la ENDUTIH 2024; fuente secundaria</span><a href="https://mimorelia.com/noticias/michoacan/en-michoac%C3%A1n-825-de-la-poblaci%C3%B3n-usa-internet-revela-encuesta-del-inegi" target="_blank" rel="noopener">mimorelia.com · nota</a></li>
  </ol>
  ${cta('¿Quieres que tu negocio aparezca donde ya está tu cliente? Hablemos.', 'Pedir cotización', 'contacto')}`)}`,

contacto: `
${pageHead('Contacto', 'Cuéntanos qué necesita tu negocio.', 'Llena lo básico. Guardamos tu solicitud y armamos un resumen que puedes copiar y enviarnos; con eso preparamos el diagnóstico y la cotización.')}
${band(`
<div class="row g-4 g-lg-5">
  <div class="col-lg-7">
  <form id="brief" novalidate aria-describedby="formHelp">
    <p id="formHelp" class="small-note">Los campos con <span class="req" aria-hidden="true">*</span> son obligatorios. Es una demostración: tu solicitud se guarda en este dispositivo y no se envía a ningún servidor.</p>
    <div class="progress-steps" aria-live="polite"><div class="progress" role="progressbar" aria-label="Avance del formulario" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="formProg"><div class="progress-bar" style="width:0"></div></div><span class="small-note" id="formProgTxt">0 de 4 requeridos</span></div>

    <fieldset class="fs"><legend>1 · Quién eres</legend>
      <div class="field"><label class="form-label" for="nombre">Nombre completo <span class="req" aria-hidden="true">*</span></label><input class="form-control" id="nombre" name="nombre" type="text" autocomplete="name" required aria-describedby="e-nombre"><div class="invalid-feedback" id="e-nombre" role="alert"></div></div>
      <div class="row g-3">
        <div class="col-sm-5 field"><label class="form-label" for="via">¿Cómo prefieres que te contactemos? <span class="req" aria-hidden="true">*</span></label><select class="form-select" id="via" name="via"><option value="WhatsApp">WhatsApp</option><option value="Llamada">Llamada</option><option value="Correo">Correo</option></select></div>
        <div class="col-sm-7 field"><label class="form-label" for="dato" id="datoLbl">Número de WhatsApp <span class="req" aria-hidden="true">*</span></label><input class="form-control" id="dato" name="dato" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="e-dato dato-h" placeholder="443 123 4567"><div class="form-text" id="dato-h">10 dígitos, sin lada internacional.</div><div class="invalid-feedback" id="e-dato" role="alert"></div></div>
      </div>
    </fieldset>

    <fieldset class="fs"><legend>2 · Tu negocio</legend>
      <div class="row g-3">
        <div class="col-sm-6 field"><label class="form-label" for="negocio">Nombre del negocio</label><input class="form-control" id="negocio" name="negocio" type="text" autocomplete="organization"></div>
        <div class="col-sm-6 field"><label class="form-label" for="giro">Giro</label><select class="form-select" id="giro" name="giro"><option>Comercio</option><option>Alimentos y bebidas</option><option>Servicios profesionales</option><option>Salud y belleza</option><option>Emprendimiento nuevo</option><option>Colectivo u organización</option><option>Soy una persona que quiere aprender</option></select></div>
        <div class="col-sm-6 field"><label class="form-label" for="tam">Personas que trabajan en él</label><select class="form-select" id="tam" name="tam"><option>Solo yo</option><option>2 a 5</option><option>6 a 15</option><option>Más de 15</option></select></div>
        <div class="col-sm-6 field"><label class="form-label" for="plazo">¿Para cuándo lo necesitas?</label><select class="form-select" id="plazo" name="plazo"><option>Lo antes posible</option><option>En este mes</option><option>En 2 o 3 meses</option><option>Solo estoy explorando</option></select></div>
      </div>
    </fieldset>

    <fieldset class="fs" id="svcSet"><legend>3 · Qué necesitas <span class="req" aria-hidden="true">*</span></legend>
      <div class="svc-grid">
      ${SVC_NAMES.map((n, i) => `<div class="form-check check"><input class="form-check-input" id="sv${i}" type="checkbox" name="servicio" value="${n}" aria-describedby="e-svc"><label class="form-check-label" for="sv${i}">${n}</label></div>`).join('')}
      </div>
      <div class="invalid-feedback" id="e-svc" role="alert"></div>
      <div id="softPick" class="softpick" hidden><p class="form-label mb-2">¿Qué software te interesa? <span class="small-note">(opcional)</span></p><div class="svc-grid">
        ${SOFT.map((s, i) => `<div class="form-check check"><input class="form-check-input" id="sf${i}" type="checkbox" name="soft" value="${s.name}"><label class="form-check-label" for="sf${i}">${s.name}</label></div>`).join('')}
      </div></div>
    </fieldset>

    <fieldset class="fs"><legend>4 · Cuéntanos más</legend>
      <div class="field"><label class="form-label" for="detalle">¿Qué quieres lograr?</label><textarea class="form-control" id="detalle" name="detalle" rows="4" maxlength="400" placeholder="Ejemplo: que mis clientes vean precios y hagan pedidos sin escribirme."></textarea><div class="form-text text-end"><span id="count">0</span>/400</div></div>
      <div class="form-check check field"><input class="form-check-input" id="ok" name="ok" type="checkbox" required aria-describedby="e-ok"><label class="form-check-label" for="ok">Acepto que usen estos datos solo para responderme. <span class="req" aria-hidden="true">*</span></label></div><div class="invalid-feedback" id="e-ok" role="alert"></div>
    </fieldset>

    <div class="d-flex flex-wrap gap-2 mt-2"><button class="btn btn-primary btn-lg" type="submit">Enviar solicitud</button><button class="btn btn-outline-primary btn-lg" type="reset">Empezar de nuevo</button></div>
  </form></div>
  <div class="col-lg-5"><aside class="summary" aria-live="polite">
    <p class="eyebrow">Tu resumen</p>
    <pre class="out" id="out" tabindex="0">Cuando completes los campos obligatorios y pulses «Enviar solicitud», aparecerá aquí.</pre>
    <div class="d-flex flex-wrap gap-2"><button class="btn btn-primary" type="button" id="copyBtn">Copiar resumen</button><a class="btn btn-outline-primary" href="@inicio">Volver al inicio</a></div>
    <ol class="next small-note"><li>Tu solicitud queda guardada como pedido pendiente.</li><li>Copia el resumen si quieres enviarlo por tu medio.</li><li>El equipo de Juchari Digital la atiende desde su área interna.</li></ol>
    <p class="small-note m-0">Juchari Digital es un proyecto académico ficticio de Morelia, Michoacán.</p>
  </aside></div>
</div>`)}`,

cuenta: `
${pageHead('Cuenta de cliente', 'Crea tu cuenta para descargar las apps.', 'Con una cuenta gratis puedes descargar Neón Beat y Gestor Juchari. Tu cuenta se guarda en este dispositivo: la creas una sola vez y después solo inicias sesión.')}
${band(`<div class="row g-4 justify-content-center"><div class="col-md-9 col-lg-6">
  <div id="cForms">
    <div class="chips mb-3" role="group" aria-label="Elige una opción"><button type="button" class="chip on" data-ctab="reg" aria-pressed="true">Crear cuenta</button><button type="button" class="chip" data-ctab="log" aria-pressed="false">Ya tengo cuenta</button></div>
    <form id="cReg" class="card" novalidate aria-labelledby="cRegT"><div class="card-body d-grid gap-3">
      <h2 id="cRegT" class="h4 m-0">Crear cuenta</h2>
      <div class="field"><label class="form-label" for="cRNombre">Nombre completo <span class="req" aria-hidden="true">*</span></label><input class="form-control" id="cRNombre" type="text" autocomplete="name" aria-describedby="e-cRNombre"><div class="invalid-feedback" id="e-cRNombre" role="alert"></div></div>
      <div class="field"><label class="form-label" for="cRCorreo">Correo <span class="req" aria-hidden="true">*</span></label><input class="form-control" id="cRCorreo" type="email" inputmode="email" autocomplete="email" autocapitalize="none" aria-describedby="e-cRCorreo"><div class="invalid-feedback" id="e-cRCorreo" role="alert"></div></div>
      <div class="row g-3"><div class="col-sm-6 field"><label class="form-label" for="cRTel">Teléfono <span class="small-note">(opcional)</span></label><input class="form-control" id="cRTel" type="tel" inputmode="tel" autocomplete="tel" placeholder="443 123 4567" aria-describedby="e-cRTel"><div class="invalid-feedback" id="e-cRTel" role="alert"></div></div>
      <div class="col-sm-6 field"><label class="form-label" for="cRNegocio">Negocio <span class="small-note">(opcional)</span></label><input class="form-control" id="cRNegocio" type="text" autocomplete="organization"></div></div>
      <div class="field"><label class="form-label" for="cRPass">Contraseña <span class="req" aria-hidden="true">*</span></label><div class="input-group"><input class="form-control" id="cRPass" type="password" autocomplete="new-password" aria-describedby="cRPassH e-cRPass"><button class="btn btn-outline-primary" type="button" data-show="cRPass" aria-pressed="false">Mostrar</button></div><div class="form-text" id="cRPassH">Mínimo 8 caracteres, con letras y números.</div><div class="invalid-feedback" id="e-cRPass" role="alert"></div></div>
      <div class="field"><label class="form-label" for="cRPass2">Repite la contraseña <span class="req" aria-hidden="true">*</span></label><input class="form-control" id="cRPass2" type="password" autocomplete="new-password" aria-describedby="e-cRPass2"><div class="invalid-feedback" id="e-cRPass2" role="alert"></div></div>
      <div class="field"><div class="form-check"><input class="form-check-input" type="checkbox" id="cRAcepto" aria-describedby="e-cRAcepto"><label class="form-check-label" for="cRAcepto">Entiendo que es una demostración y que mis datos se guardan solo en este dispositivo.</label></div><div class="invalid-feedback" id="e-cRAcepto" role="alert"></div></div>
      <p class="text-danger m-0 cerr" id="cRErr" role="alert"></p>
      <button class="btn btn-primary btn-lg" id="cRGo" type="submit">Crear mi cuenta</button>
    </div></form>
    <form id="cLog" class="card" novalidate hidden aria-labelledby="cLogT"><div class="card-body d-grid gap-3">
      <h2 id="cLogT" class="h4 m-0">Iniciar sesión</h2>
      <div class="field"><label class="form-label" for="cLCorreo">Correo</label><input class="form-control" id="cLCorreo" type="email" inputmode="email" autocomplete="username" autocapitalize="none" aria-describedby="e-cLCorreo"><div class="invalid-feedback" id="e-cLCorreo" role="alert"></div></div>
      <div class="field"><label class="form-label" for="cLPass">Contraseña</label><div class="input-group"><input class="form-control" id="cLPass" type="password" autocomplete="current-password" aria-describedby="e-cLPass"><button class="btn btn-outline-primary" type="button" data-show="cLPass" aria-pressed="false">Mostrar</button></div><div class="invalid-feedback d-block" id="e-cLPass" role="alert"></div></div>
      <p class="text-danger m-0 cerr" id="cLErr" role="alert"></p>
      <button class="btn btn-primary btn-lg" id="cLGo" type="submit">Entrar</button>
    </div></form>
  </div>
  <div id="cAlready" class="card" hidden><div class="card-body d-grid gap-3"><h2 class="h4 m-0">Ya tienes sesión</h2><p class="m-0">Estás dentro como <b id="cAlreadyName"></b>.</p><div class="d-flex flex-wrap gap-2"><a class="btn btn-primary" href="@descargas">Ir a las descargas</a><button class="btn btn-outline-primary" type="button" data-clogout>Cerrar sesión</button></div></div></div>
  <p class="note mt-3"><b>Importante:</b> esta cuenta es de demostración. Se guarda en este navegador (la contraseña, cifrada) y no se envía a ningún servidor; si borras los datos del navegador, la cuenta desaparece. ¿Eres del equipo de Juchari Digital? <a href="@acceso">Entra aquí</a>.</p>
</div></div>`)}`,

descargas: `
${pageHead('Apps para clientes', 'Descarga las apps de demostración.', 'Cada app es un solo archivo que se abre en tu navegador, sin instalar nada ni conectarse a un servidor de Juchari Digital.')}
${band(`<div class="sessbar" data-cbar></div>
<div class="row row-cols-1 row-cols-lg-2 g-3">${APPS.map(a => `<div class="col"><article class="card h-100"><div class="card-body d-grid gap-3 align-content-start">
  <div><span class="tag">${a.tag}</span><h2 class="h4 mt-1">${a.name}</h2><p class="m-0 fw-semibold">${a.kind}</p></div>
  <p class="m-0">${a.para}</p>
  <ul class="m-0 ps-3">${a.hecho.map(x => `<li>${x}</li>`).join('')}</ul>
  <p class="small-note m-0">${a.nota}</p>
  <button class="btn btn-primary btn-lg" type="button" data-dl="${a.id}">Descargar ${a.name}</button>
  <a class="btn btn-outline-primary" href="apps/${a.id === 'musica' ? 'neon-beat' : 'gestor-juchari'}/" data-pwa-only>Abrir la versión instalable</a>
  <p class="small-note m-0" id="dlSt-${a.id}" role="status" aria-live="polite"></p>
</div></article></div>`).join('')}</div>
<div class="note mt-4"><p class="m-0"><b>Cómo usarlas.</b> Guarda el archivo y ábrelo con doble clic; se abre en tu navegador (Chrome, Edge o Firefox). Los datos que captures se quedan en ese navegador de ese equipo. <b>Neón Beat:</b> la música de tu dispositivo funciona completa; los videos de YouTube pueden fallar cuando el archivo se abre desde una carpeta, porque YouTube pide verificar la página de origen.</p></div>`)}`,

acceso: `
${pageHead('Área del personal', 'Acceso del personal.', 'Aquí se revisan los pedidos y los contactos que llegan del formulario. Solo entra el equipo autorizado de Juchari Digital.')}
${band(`<div class="row g-4 justify-content-center"><div class="col-md-8 col-lg-5">
  <form id="jdLogin" class="card" novalidate aria-labelledby="jdLoginT"><div class="card-body d-grid gap-3">
    <h2 id="jdLoginT" class="h4 m-0">Iniciar sesión</h2>
    <div class="field"><label class="form-label" for="jdUser">Usuario</label><input class="form-control" id="jdUser" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" aria-describedby="e-jdUser"><div class="invalid-feedback" id="e-jdUser" role="alert"></div></div>
    <div class="field"><label class="form-label" for="jdPass">Contraseña</label><div class="input-group"><input class="form-control" id="jdPass" type="password" autocomplete="current-password" aria-describedby="e-jdPass"><button class="btn btn-outline-primary" id="jdShow" type="button" aria-pressed="false" aria-controls="jdPass">Mostrar</button></div><div class="invalid-feedback d-block" id="e-jdPass" role="alert"></div></div>
    <p id="jdLoginErr" class="text-danger m-0" role="alert"></p>
    <button class="btn btn-primary btn-lg" id="jdGo" type="submit">Entrar</button>
    <details class="demo-cred"><summary>Datos para la demostración</summary><p class="small-note mt-2">Como esta es una demostración, estas son las cuentas de prueba:</p><table class="table table-sm small"><thead><tr><th scope="col">Usuario</th><th scope="col">Contraseña</th><th scope="col">Rol</th></tr></thead><tbody><tr><td><code>jvenegas</code></td><td><code>Juchari#Admin26</code></td><td>Administrador</td></tr><tr><td><code>jrosas</code></td><td><code>Juchari#Ops26</code></td><td>Operador</td></tr></tbody></table></details>
  </div></form>
  <div id="jdAlready" class="card" hidden><div class="card-body d-grid gap-3"><h2 class="h4 m-0">Ya iniciaste sesión</h2><p class="m-0">Estás dentro como <b id="jdAlreadyName"></b>.</p><div class="d-flex flex-wrap gap-2"><a class="btn btn-primary" href="@panel">Ir al panel</a><a class="btn btn-outline-primary" href="@historial">Ver el historial</a><button class="btn btn-outline-primary" type="button" data-logout>Cerrar sesión</button></div></div></div>
  <p class="note mt-3"><b>Importante:</b> esta demostración comprueba la contraseña en tu propio navegador, así que no es seguridad real: alguien con conocimientos técnicos podría saltarse la pantalla. En un sistema de verdad, el servidor valida el acceso y protege los datos. Los pedidos que ves en el panel son ficticios y viven solo en este dispositivo.</p>
</div></div>`)}`,

panel: `
${pageHead('Área del personal', 'Panel de contactos y pedidos.', 'Aquí llegan las solicitudes del formulario. Son datos ficticios guardados en este dispositivo: nada sale de tu navegador. Cada pedido se puede marcar como cumplido o cancelar.', null)}
${band(`<div class="sessbar" data-auth-bar></div><div id="panelRoot">
  <div class="row stats g-0 mb-4" id="pStats" aria-live="polite"></div>
  <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
    <div class="chips" role="group" aria-label="Vista"><button type="button" class="chip on" data-view="pedidos" aria-pressed="true">Pedidos pendientes <span class="cnt-pill" id="cPend">0</span></button><button type="button" class="chip" data-view="contactos" aria-pressed="false">Contactos <span class="cnt-pill" id="cCont">0</span></button><button type="button" class="chip" data-view="usuarios" aria-pressed="false">Usuarios <span class="cnt-pill" id="cUsers">0</span></button></div>
    <div class="d-flex flex-wrap gap-2"><a class="btn btn-outline-primary" href="@historial">Cumplidos y cancelados →</a><button class="btn btn-outline-primary" type="button" id="seedBtn">Cargar ejemplos</button><button class="btn btn-outline-primary" type="button" id="wipeBtn">Borrar todo</button></div>
  </div>
  <div id="pList" class="d-grid gap-3"></div>
  <div id="pContacts" hidden></div>
  <div id="pUsers" hidden></div>
  <p class="small-note mt-4 mb-0" id="dbNote"></p>
</div>`)}
`,

historial: `
${pageHead('Simulador · lado de la empresa', 'Pedidos cumplidos y cancelados.', 'El historial de lo que ya se atendió. Puedes reabrir un pedido si hace falta.', null, ['panel', 'Volver al panel'])}
${band(`<div class="sessbar" data-auth-bar></div><div id="histRoot">
  <div class="row stats g-0 mb-4" id="hStats" aria-live="polite"></div>
  <div class="chips mb-3" role="group" aria-label="Vista"><button type="button" class="chip on" data-hview="cumplido" aria-pressed="true">Cumplidos <span class="cnt-pill" id="cDone">0</span></button><button type="button" class="chip" data-hview="cancelado" aria-pressed="false">Cancelados <span class="cnt-pill" id="cCanc">0</span></button></div>
  <div id="hList" class="d-grid gap-3"></div>
</div>`)}`,
};
for (const s of SERVICES) if (s.id !== 'software') CONTENT[s.id] = svcPage(s);
