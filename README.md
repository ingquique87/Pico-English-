# Pico English 🦜

App web para aprender inglés desde español, con un loro como mascota. Funciona en el navegador del teléfono o la computadora, se puede instalar como app y sirve sin conexión.

## Qué incluye

- **5 niveles del Marco Común Europeo:** A1, A2, B1, B2 y C1, con 10 unidades cada uno (50 en total).
- **Cada unidad:** vocabulario con audio, explicación de gramática, opción múltiple, ordenar frases, dictado, diálogo para escuchar y pronunciación con micrófono.
- **Inglés para…:** reuniones de trabajo, viajes y ciencias, con guía rápida de frases.
- **Juegos:** contrarreloj, parejas, deletreo y reto del día.
- **Progreso:** racha, puntos, estrellas, logros, test de nivel y repaso de errores.

El progreso se guarda en el navegador de cada persona (`localStorage`); no hay servidor ni cuentas.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Toda la app: contenido, estilos y lógica |
| `sw.js` | Service worker para usarla sin conexión |
| `manifest.webmanifest` | Permite instalarla en el teléfono |
| `icon.svg`, `icon-192.png`, `icon-512.png` | Íconos |
| `.nojekyll` | Indica a GitHub Pages que publique los archivos tal cual |

## Publicar con GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `pico-english`).
2. Sube todos los archivos de esta carpeta a la raíz del repositorio (botón **Add file → Upload files**, o con `git push`).
3. Ve a **Settings → Pages**, en *Source* elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guarda.
4. En uno o dos minutos la app estará en `https://TU-USUARIO.github.io/pico-english/`.

Desde el teléfono, abre esa dirección y elige **Agregar a pantalla de inicio** para instalarla.

## Probar en tu computadora

El service worker y el micrófono necesitan un servidor (no basta con abrir el archivo con doble clic):

```bash
python3 -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Notas

- El audio usa la voz del sistema (Web Speech API); la calidad depende del navegador. Chrome y Safari funcionan mejor.
- El reconocimiento de voz funciona en Chrome (Android y escritorio) y Safari reciente. Donde no está disponible, la app pasa a modo "repite en voz alta".
- Al cambiar el contenido, sube el número de `CACHE` en `sw.js` (por ejemplo `pico-v5`) para que los teléfonos que ya la instalaron reciban la versión nueva.
