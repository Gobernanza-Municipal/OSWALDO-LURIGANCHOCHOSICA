# oswaldovargas.com — sitio personal

Sitio estático de 7 páginas (HTML5 + Tailwind por CDN + JavaScript propio). No necesita instalación ni compilación para funcionar.

## 1. Probarlo localmente

### Opción A (Recomendada - Con un solo clic):
Haz doble clic sobre el archivo **`arrancar_servidor.bat`**. 
Iniciará el servidor local en Node.js y abrirá automáticamente tu navegador en `http://localhost:3000`.

### Opción B (En VS Code con Live Server):
1. Abre esta carpeta: **Archivo → Abrir carpeta**.
2. Acepta instalar las extensiones recomendadas (Live Server, Tailwind CSS IntelliSense, Prettier).
3. Clic derecho en `index.html` → **Open with Live Server**. Se abre en `http://127.0.0.1:5500`.

Usa un servidor local (Opción A o B) y no doble clic directo a los archivos HTML: el envío de formularios y algunas funciones se comportan distinto con `file://`.

## 2. Estructura

```
index.html  legado.html  mapa.html  innovacion.html
trayectoria.html  transparencia.html  contacto.html
robots.txt  sitemap.xml  _headers
assets/
  img/          fotos y og-cover.jpg
  img/obras/    fotos de obras
  docs/         PDF de transparencia
```

## 3. Datos por reemplazar (en este orden)

Busca cada texto con **Buscar en archivos** (`Ctrl+Shift+F`).

| Buscar | Qué es | Dónde |
|---|---|---|
| `XXXXXXXX` | ID de Formspree o Web3Forms | contacto.html (2 formularios) y pie de las 7 páginas |
| `href="#"` | Redes, política de privacidad, aviso legal, canal de WhatsApp | pie de las 7 páginas, contacto.html |
| `ejemplo` | Cifras, textos y fotos de muestra | todas |
| `Completar` / `verificar` | Datos biográficos y de prensa sin confirmar | trayectoria.html |
| `contacto@oswaldovargas.com`, `(01) 000 0000`, `+51 900 000 000` | Correo, teléfono, WhatsApp | contacto.html (`CANALES`) |
| `@oswaldovargas` | Usuarios de redes | contacto.html (`REDES`) |
| `SITE_DATA` | Ejes, obras y cifras de portada | index.html (script) |
| `EJES`, `LINEA`, `PROYECTOS`, `INVERSION_TOTAL_M` | Cifras y proyectos | legado.html (script) |
| `OBRAS` o `CATS` | Obras con coordenadas y categorías | mapa.html (script) |
| `MONTO`, `PCT`, `DOCS`, `FUENTES` | Ejecución presupuestal, documentos, enlaces oficiales | transparencia.html (script) |

Cada bloque de datos está al inicio del `<script>` de su página, comentado como "DATOS EDITABLES".

**Importante en el mapa:** las coordenadas de las 13 obras son referenciales. Reemplázalas con las reales (clic derecho en Google Maps → copiar latitud y longitud).

**Importante en transparencia:** los enlaces a gob.pe e Infobras se escribieron sin comprobarlos; ábrelos y confirma que funcionan. La tarjeta de Invierte.pe no tiene enlace todavía.

## 4. Fotos

Las imágenes actuales son ilustraciones de marcador. Para cada foto, busca el comentario `REEMPLAZAR` y sustituye el bloque.

| Archivo | Medida | Se usa en |
|---|---|---|
| `assets/img/og-cover.jpg` | 1200 × 630 px | vista previa al compartir (las 7 páginas) |
| `assets/img/oswaldo-vargas-retrato.jpg` | 800 × 1000 px | index.html (hero) |
| `assets/img/oswaldo-vargas-trayectoria.jpg` | 800 × 1000 px | trayectoria.html |
| `assets/img/obras/<nombre>.jpg` | 1200 × 800 px | legado.html (fichas) y mapa.html (ventanas) |

Consejos: exporta en JPG o WebP, máximo 250 KB por foto (squoosh.app lo hace en el navegador) y escribe siempre un `alt` descriptivo.

## 5. Formularios

1. Crea una cuenta en formspree.io y un formulario nuevo; te dará una URL como `https://formspree.io/f/abcd1234`.
2. Reemplaza `XXXXXXXX` por `abcd1234` en todos los archivos (`Ctrl+Shift+H`, reemplazar en archivos).
3. Prueba el envío con Live Server y confirma que llega el correo.

## 6. Publicar

El sitio es 100 % estático; sirve cualquiera de estas opciones.

**Cloudflare Pages**: sube la carpeta (o conecta el repositorio de GitHub). Framework: ninguno. Directorio de salida: `/`. Luego agrega el dominio `oswaldovargas.com`.

**Vercel**: `vercel` desde la carpeta, o importa el repositorio. Framework: *Other*. Sin comando de compilación.

**Hostinger**: sube todo el contenido de esta carpeta a `public_html` por el administrador de archivos o FTP. El archivo `_headers` no se aplica allí; no hace falta.

## 7. Lista antes de publicar

- [ ] Quitar la franja "Versión borrador" (buscar `draft-banner` en cada página).
- [ ] Reemplazar todos los marcadores "ejemplo".
- [ ] Subir fotos, `og-cover.jpg` y los PDF de `assets/docs/`.
- [ ] Probar los dos formularios y el suscriptor del pie.
- [ ] Redactar y enlazar la política de privacidad.
- [ ] Revisar en celular real: menú, mapa, formularios.
- [ ] Verificar que los enlaces oficiales de Transparencia abren.
- [ ] Probar las páginas con PageSpeed Insights.

## 8. Mejoras para más adelante

- **Compilar Tailwind**: el CDN es práctico para desarrollar, pero para producción conviene generar un CSS propio (`npm i -D tailwindcss@3`, `npx tailwindcss -o assets/tailwind.css --minify`). Pesa menos y evita el parpadeo de carga.
- **Un solo menú y pie**: hoy están repetidos en las 7 páginas. Si el sitio crece, conviene una plantilla compartida o un generador estático (Eleventy o Astro).
- **Mapa**: usa mosaicos de OpenStreetMap, que están pensados para uso moderado. Si el tráfico crece, contrata un proveedor de mapas.

> Sitio personal e independiente; no es el portal institucional de la Municipalidad Distrital de Lurigancho-Chosica.
