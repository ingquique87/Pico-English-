# Pico English: app Android (PWA)

Aprende inglés con Pico, el loro que repite contigo.

App para aprender inglés por niveles **A1 → A2 → B1 → B2 → C1 (avanzado)**. Tiene cuatro pestañas:

- **Aprender:** los 5 niveles, con 4 unidades cada uno.
- **Temas:** inglés para **reuniones de trabajo**, **viajes** y **ciencias**. Cada tema tiene 3 lecciones y una guía rápida de frases con buscador, audio y botón de copiar.
- **Juegos:** reto del día (+50 puntos), **Contrarreloj** (60 segundos), **Parejas** (memorama inglés–español) y **Deletrea** (escuchar y escribir).
- **Logros:** 19 insignias y tus estadísticas.

Cada unidad incluye:
- Explicación de gramática en español y 8 palabras con audio.
- Ejercicios variados: vocabulario, traducción, gramática y ordenar frases.
- **Escucha (listening):** reconocer palabras, dictados (ordenar lo que oyes), entender frases y una conversación por unidad con pregunta de comprensión (dos voces, modo lento y texto oculto hasta que respondas).
- **Habla (speaking):** repetir frases, palabras y líneas de diálogo, y decir en inglés una frase en español. El micrófono te marca en verde las palabras que se entendieron y en rojo las que no.
- Botones **Escucha** y **Habla** con sesiones extra del nivel elegido.
- Las respuestas que fallas se repiten al final de la lección; las estrellas, los puntos y la racha se guardan en el teléfono.
- **Test de nivel** (15 preguntas) y **Mis errores**.

Funciona **sin internet** una vez instalada.

## Instalarla en Android (gratis, ~5 minutos)
1. Crea un repositorio en GitHub y sube **todos** los archivos de esta carpeta.
2. En el repositorio entra a *Settings → Pages* y elige *Deploy from branch → main → / (root)*.
3. Abre en Chrome del teléfono la dirección `https://TU-USUARIO.github.io/TU-REPO/`.
4. Menú ⋮ → **Instalar app** (o "Agregar a pantalla principal"). Aparecerá con su icono como cualquier app.

## Convertirla en APK / Google Play
1. Con la app ya publicada (paso anterior), entra a https://www.pwabuilder.com
2. Pega tu dirección y pulsa **Package for stores → Android**.
3. Descarga el APK para instalarlo directo, o el paquete AAB para subirlo a Google Play.

## Añadir más contenido
Todo el contenido está en `index.html`, dentro de la lista `LV`. Cada unidad sigue este formato:
`U(título, tema, "palabra|traducción;...", [título gramática, explicación], [[pregunta con ___, correcta, incorrecta, incorrecta]], [[frase en español, frase en inglés]])`
