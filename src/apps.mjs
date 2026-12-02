// Dos apps de demostración dentro de la misma PWA. Cada una tiene su propia base local, su propio estilo y un botón de regreso.
export const APPS = [
  {
    id: 'musica', label: 'Neón Beat', css: 'app-music.css', js: 'app-music.js',
    tag: 'App de demostración 01', name: 'Neón Beat', kind: 'Reproductor y tienda de música',
    para: 'Muestra cómo una tienda con carrito, pedidos y reproductor de música puede vivir en una sola app que funciona desde el teléfono.',
    como: ['Pegas un enlace de YouTube o cargas tus archivos de audio, y la app los guarda.', 'Con esos enlaces armas listas de reproducción y las escuchas sin salir de la app.', 'En la tienda eliges artículos, los pasas al carrito y generas un pedido de demostración.'],
    hecho: ['Reproductor de YouTube, música de tu dispositivo, ecualizador de 10 bandas y descarga del audio ecualizado.', 'Biblioteca, listas, carrito y pedidos en IndexedDB (base «juchari-musica»), sin servidor.', 'Bootstrap 5 para la estructura, más luces neón, rejilla y animaciones en CSS.'],
    nota: 'La tienda es ficticia: no cobra ni envía nada. YouTube solo reproduce videos que sus dueños permiten incrustar y necesita conexión.',
  },
  {
    id: 'gestor', label: 'Gestor Juchari', css: 'app-gestor.css', js: 'app-gestor.js',
    tag: 'App de demostración 02', name: 'Gestor Juchari', kind: 'Administración para empresas',
    para: 'Muestra cómo un negocio puede llevar en un solo lugar su tabla de clientes, sus contactos, sus archivos y su bitácora de registros.',
    como: ['Das de alta clientes y los buscas, ordenas y filtras en una tabla.', 'Asocias contactos, archivos y registros de actividad a cada cliente.', 'El resumen cuenta clientes, ingresos mensuales y actividad reciente.'],
    hecho: ['Cuatro tablas en IndexedDB (base «juchari-gestor»); los archivos se guardan como Blob.', 'Formularios con validación al salir de cada campo y exportación a CSV.', 'Bootstrap 5 con un estilo de libro contable, distinto al sitio y al reproductor.'],
    nota: 'Los datos son de ejemplo y quedan solo en este navegador. Un sistema real necesitaría cuentas, respaldos y un servidor.',
  },
];

export { MUSIC, MUSIC_MODALS } from './music-html.mjs';
export { GESTOR, GESTOR_MODALS } from './gestor-html.mjs';
