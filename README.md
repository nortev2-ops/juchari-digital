# Juchari Digital

PWA de **Juchari Digital**, empresa ficticia de servicios tecnológicos de Morelia, Michoacán (proyecto académico, UTM, TI 10C).
Autores: Jorge Luis Venegas García y Jonathan Yael Rosas Benavides.

> *Que lo digital trabaje a favor de tu negocio.*

## Qué incluye

Tres PWA instalables e independientes (cada una con su manifiesto, iconos y service worker):

| PWA | Ruta | Descripción |
|---|---|---|
| Sitio principal | `/` | Servicios, nosotros, contacto, datos, diagnóstico y panel interno |
| Neón Beat | `/apps/neon-beat/` | Reproductor/tienda de música con ecualizador de 10 bandas y descarga del audio ecualizado |
| Gestor Juchari | `/apps/gestor-juchari/` | Gestor de empresa (en desarrollo: finanzas, inventario, proveedores y calendario) |

**Plan gratis / Pro (simulado):** las dos apps limitan funciones para demostrar un modelo de pago. Neón Beat: gratis = 5 canciones propias, 2 listas y ecualizador con ajustes predefinidos; Pro = sin límites, ecualizador manual de 10 bandas y descarga del audio ecualizado. Gestor Juchari: gratis = 8 clientes, 12 contactos y 4 archivos; Pro = sin límites y exportar CSV. El "pago" es ficticio: no se cobra ni se piden datos de tarjeta; solo se guarda una marca en el navegador.

**Idioma:** botón ES/EN en el sitio y en las dos apps (diccionario en `src/i18n-en.json` y `src/i18n-en-js.json`; lo que no esté traducido se queda en español, p. ej. nombres de datos de ejemplo).

Las dos apps se descargan desde el sitio (requiere cuenta de cliente) como archivo HTML autónomo o se instalan como PWA.

## Uso

```bash
npm install
npm run build     # genera dist/pwa (sitio), dist/artifact.html y dist/juchari-digital-pwa.zip
npm run test      # prueba las 3 PWA en subruta /juchari-digital/ (requiere Chromium de Playwright)
npm run check     # enlaces, ids, accesibilidad (axe-core); DARK=1 para modo oscuro
npm run icons     # regenera iconos desde src/icons/*.svg
```

Para Playwright por primera vez: `npx playwright install chromium`.

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub (rama `main`).
2. En **Settings → Pages**, elige **Source: GitHub Actions**.
3. El flujo `.github/workflows/pages.yml` compila, prueba y publica `dist/pwa`.

Todas las rutas son relativas, por lo que funciona en `https://usuario.github.io/repositorio/` sin configuración extra.

## Estructura

- `build.mjs`: generador del sitio y de las apps · `src/`: páginas, estilos, scripts, iconos
- `src/plan.js`: plan gratis/Pro simulado · `src/i18n.js`: cambio de idioma
- `tools/`: iconos y revisión automática · `tests/`: pruebas de las 3 PWA, del plan Pro y del idioma

## Cuentas de demostración

Personal (panel interno): `jvenegas` / `Juchari#Admin26` · `jrosas` / `Juchari#Ops26`.
Los clientes se registran desde el sitio.

## Limitaciones (importante)

- Todo es ficticio y **sin servidor**: el login y las cuentas viven en el navegador (contraseñas con PBKDF2, pero eso **no es seguridad real**; cualquiera puede leer el código). Un sistema real requiere backend.
- El ecualizador no aplica a reproducción de YouTube (iframe de terceros). Archivos locales hasta 40 MB.
- La traducción al inglés es automática por diccionario: puede haber frases sin traducir o giros mejorables; no se tradujeron los datos de ejemplo.
- Pendiente: módulos del Gestor (finanzas, inventario, proveedores, calendario) y revisión de cifras del apartado Datos.

## Licencia

MIT, ver `LICENSE`.
