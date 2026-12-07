# motion-fx (FX Kit)

Motor de animaciones copiado de **Motion Showcase** (`E:\GUIA\uxui\motion-showcase`), sin React.
Se usa desde `frontend/src/core/fxKit.js`; el catálogo vivo está en `frontend/fx-kit.html` (noindex).

| Archivo | Origen en motion-showcase | Cambios |
|---|---|---|
| `runElementEffect.js` | `src/utils/runElementEffect.js` | imports con `.js?v=`; fondos `taste-bg-*` usan clase `fxbg-*` |
| `canvasShadersEngine.js` | `src/utils/canvasShadersEngine.js` | ninguno |
| `studioFxData.js` | `src/data/studioFxData.js` | ninguno |
| `backgrounds.css` | `public/vendor/taste-backgrounds/backgrounds.css` | `.bg-*` → `.fxbg-*` (Tailwind ya usa `bg-mist`), tokens `--p-*` con paleta Chosica |
| `animate.min.css` | `src/styles/animate.min.css` (Animate.css 4) | ninguno |
| `catalog.json` | generado desde `src/data/*` | solo efectos que el motor ejecuta de verdad (457) |

Los CSS se cargan solos y solo cuando un efecto los necesita (`animate__*`, `taste-bg-*`).
`/vendor/` se sirve con caché inmutable: al actualizar cualquier archivo, sube el `?v=` en `fxKit.js`
(`VER`) y en los imports de `runElementEffect.js`.

No incluido (son demos React completas o paletas, no efectos de elemento): Mis Interfaces, Paletas de
Color, Chosica FX y 14 demos de Skiper UI.
