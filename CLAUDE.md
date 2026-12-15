# Pico English — guía para Claude Code

App web (PWA) para aprender inglés desde español. Se publica con GitHub Pages en `https://picoenglish.github.io/Pico-English-/` y también se empaqueta como APK con PWABuilder (el APK abre la página publicada, así que no hay que regenerarlo al actualizar).

Responde al usuario en **español**.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | **Archivo generado.** Toda la app. No editar a mano: se regenera con `src/build.py`. |
| `src/index.template.html` | Plantilla con estilos, lógica y las unidades originales. El marcador `/*PACKS*/` es donde se inyecta el contenido ampliado. |
| `src/packs/*.txt` | Contenido ampliado por nivel (formato de texto propio, ver abajo). `A1x.txt` amplía las unidades 1–20; `A1n1.txt`, `A1n2.txt` añaden unidades nuevas. `Twork.txt`, `Ttravel.txt`, `Tsci.txt` son los Temas. `VOC.txt` es la pestaña Vocabulario. `DLG.txt` tiene la traducción al español de cada línea de diálogo (`en|es`). |
| `src/build.py` | Inyecta los paquetes en la plantilla, escribe `index.html`, revisa sintaxis y valida el contenido (`node` necesario). |
| `firebase-config.js` | Configuración real del proyecto Firebase `pico-english`. `build.py` la copia dentro de `index.html` (`<script id="cfg">`) para no esperar otra descarga al abrir. |
| `firestore.rules` | Reglas de seguridad (copiar a Firebase → Firestore → Reglas). |
| `privacidad.html`, `eliminar-cuenta.html` | Páginas estáticas (no se generan con build.py). |
| `sw.js` | Service worker. **Subir `CACHE` (ahora `pico-v38`) en cada cambio publicado.** |

Para regenerar: `python3 src/build.py` (debe terminar con `problems 0`).

## Formato de los paquetes (`src/packs`)

Una línea por dato; `|` separa campos y `;` separa palabras. Sin acentos graves ni `${`.

```
#X 3                       ← amplía la unidad existente con índice 3 del nivel
#N Título|English title|subtítulo gramatical|clave de ilustración   ← unidad nueva
G Título de gramática|<p>HTML de la explicación</p>
W en=es; en=es; …          ← palabras (16 en total por unidad)
Q pregunta con ___|correcta|incorrecta|incorrecta   ← 12 por unidad
F frase en español|english phrase without punctuation   ← 8 por unidad
D línea|línea|línea|línea  ← diálogo 1 (luego un segundo D para el diálogo 2)
DQ pregunta|correcta|incorrecta|incorrecta   ← una por diálogo
```

En los Temas, `#N` lleva un 5.º campo con el nivel (`b` Básico, `i` Intermedio, `a` Avanzado) y `LV b|i|a` etiqueta una unidad existente tras `#X n`. Cada lección de Tema: 8 W, 5 Q, 3 F, 1 D y 1 DQ.

Una unidad "completa" (16 W, 12 Q, 8 F, 2 D, 2 DQ) usa el motor de **3 etapas de 20 preguntas** (Aprende, Practica, Domina) con bloqueo en orden. Las unidades más pequeñas (los Temas) usan la lección única de 18 ejercicios.

Claves de ilustración válidas: hi, family, clock, coffee, beach, bag, suitcase, pin, plane, briefcase, heart, phone, sign, news, quote, puzzle, scale, swap, magnifier, spark, video, key, plate, flask, bulb, chart, globe, trophy, cards, abc, bolt, medal.

## Estado actual

- A1, A2, B1, B2: **40 unidades completas** cada uno.
- C1: **30 de 40**. Las 20 originales ya están ampliadas (`C1x.txt`) y hay 10 nuevas (`C1n1.txt`). Faltan 10 unidades nuevas en `src/packs/C1n2.txt`.
- Temas (Trabajo, Viajes, Ciencias): **10 lecciones cada uno**, agrupadas en Básico (4), Intermedio (3) y Avanzado (3).
- **20 juegos** (`GAMES` y `GRUN` en la plantilla). Alumno con maestro: ve los juegos de su grupo (`groups/{code}.games`; si el maestro no lo ha configurado, los 3 clásicos) más los extra de `unlocks/{uid}.games`. Sin maestro o sin cuenta: todos visibles. El maestro los edita en Grupos (por grupo) y en la ficha del alumno (extra).
- **Videollamada** después de la etapa 3 de cada unidad completa: Pico dice sus líneas de `d` y `d2` con voz y el alumno responde hablando (`startCall`). Resultado en `S.vc` (se sincroniza en `progress.vc`).
- **Salas de speaking** (pestaña Salas, visible para maestros y alumnos con grupo): `groups/{code}/rooms/{id}` con tema, enlace de Meet/Zoom, fecha, duración y preguntas guía; asistencia en `.../rooms/{id}/att/{uid}`.
- Cuentas con Firebase: alumno/maestro, grupos con código u opción "sin grupo", panel del maestro con el avance (etapas, estrellas, errores, test de nivel, videollamadas).
- Test de nivel adaptativo con gramática, vocabulario, escucha y habla.
- **Modo manejo** (botón en Aprender, `openDrive` / `DR` en la plantilla): solo audio para practicar mientras se conduce. Secciones: Escucha y repite, Vocabulario en audio, Diálogos, Habla en voz alta (`DRIVE_TALK` por banda A/B/C), **Verbos en todos sus tiempos** (`drVerb`: usa los verbos de `VOC.txt`, recorre los 14 tiempos de cada verbo; Pico dice la frase en español, deja pensar, dice el inglés y luego lo mismo en negativo con `DR_NEG`) y Mezcla. Configuración (nivel, solo unidades estudiadas, duración, velocidad, pausas, traducción, mostrar texto) guardada en `S.drive`. Controles del volante/Bluetooth vía Media Session (audio silencioso en bucle) y Wake Lock. Minutos en `S.stats.drive` (+2 puntos por minuto). En *Vocabulario en audio* hay **música de fondo** generada con WebAudio (`MUS`, `MSTY`: Tranquila, Lo-fi o Piano en `S.drive.music`; **volumen fijo bajo**, sin control para el usuario; se silencia con `S.drive.mute`), con botones en la pantalla de reproducción (`drMusUI`) para cambiar estilo y silenciar, que baja sola mientras Pico habla (`musDuck`) y se detiene al pausar.
- **Eliminar cuenta** en Logros → Tu cuenta (`deleteAccount`): pide escribir ELIMINAR y reautenticar (contraseña o Google); borra `progress`, `users`, `unlocks`, asistencia a salas y, si es maestro, sus grupos y salas; luego borra el usuario de Firebase Auth.
- **Páginas públicas** para Google Play: `privacidad.html` (política de privacidad) y `eliminar-cuenta.html` (solicitud de eliminación por correo). Correo de soporte: `siiv.tecnologias@gmail.com` (constante `SUPPORT` en la plantilla).
- `firestore.rules` incluye las reglas de `unlocks`, `rooms`, `reports` y `admins`: **hay que publicarlas en Firebase** para que funcionen.

- **Sonido** (cerca de `/* ---------- voz`): `say`/`sayAll` pasan por `speakU` (cancel → resume → speak con 140 ms de espera en Android, guarda las utterances en `UQ`). Al cambiar de ejercicio `render()` llama a `hush()` (corta la voz y los audios pendientes) y los audios con retraso usan `later()` / el token `RT`, para que no suene la frase del ejercicio anterior. Si la voz no arranca en 3,5 s sale el aviso `ttsHelp` con los pasos para instalar la voz en inglés. Efectos `sfx('click'|'tap'|'ok'|'bad'|'win')` (`click` en cualquier botón, enlace de pestaña o `summary`; `tap` en opciones y fichas) con WebAudio; se apagan con `S.sfx=false` (Logros → Sonido, que también tiene "Probar voz").
- **Reconocimiento de voz** (cerca de `score`/`diff`): el reconocedor escribe cifras (`9:00`, `$5`, `20th`), así que `numSay` las pasa a palabras para mostrarlas («Oí: …», `heardTxt`) y para comparar (también lecturas alternativas: *ten past six*, *six ten*, años, dígitos). `snorm` deja frase y respuesta en la misma forma (contracciones, homófonos como *two/to*, ortografía británica en `HOMO`) y `marks` acepta palabras juntas o separadas (*goodbye* / *good bye*). Se piden 5 alternativas y se usa la más parecida (`bestAlt`). Un número equivocado no se acepta aunque el resto esté bien (`isNum` en `score`). *hour* también vale si el reconocedor escribe *our*, *are*, *Auer*… (grupo en `HOMO`). Si no reconoce una palabra con letra muda (`SIL`: hour, know, write, listen, half…) o el reconocedor escribió una palabra «vecina» típica del español (`CONF`: think→sink, very→berry, ship→sheep, works→work, worked→work, yes→jess…), `tipHTML` explica cómo se dice, en la lección, el juego Pronuncia y la videollamada. Los nombres propios (mayúscula a media frase, `isProper`) se aceptan si se parecen (`lev`), y *a/an/the/and/of* cuentan la mitad (`FW`). `hear(ok,fail,part)` muestra lo que va oyendo («Escuchando… “…”»), tocar el micrófono otra vez termina de escuchar, y en la lección se corta al cambiar de ejercicio (`stopListen`); `recErr` da el mensaje según el error (sin internet, no se oyó…).
- **Reportes** (`repBtn`, `openRep`, `sendRep` junto a `check()`): después de Comprobar, antes de Continuar, el pie muestra «⚑ Reportar un problema» (desaparece al pasar de ejercicio, `render()` → `closeRep()`). El alumno elige el motivo (`RCAT`) y un comentario opcional; se guarda en `reports/{id}` con el ejercicio tal como se veía (`repPrompt`), la respuesta correcta, la suya, lo que escribió el micrófono, el resultado, la unidad/etapa (`repWhere`), versión y dispositivo. Sin sesión ofrece enviarlo por correo. **Administrador**: los UID de `ADMINS` (en la plantilla y en `isAdmin()` de `firestore.rules`; hoy 2 cuentas) o quien tenga un documento `admins/{su uid}` creado a mano en la consola de Firebase ve en Logros «Reportes de alumnos» (`admInit`/`admLoad`/`admDraw`): filtros, marcar revisado, borrar y **Copiar pendientes para Claude** (texto listo para pegar en el chat). Al eliminar la cuenta se borran sus reportes.
- **Dibujos**: `PIC` (palabra en inglés → emoji) y `pic(en)`. Se ven en el vocabulario de la intro, en la respuesta tras comprobar y en el ejercicio `type:'pic'` (modos `tap` "Toca la imagen" y `name` "¿Qué es esto?"), que sustituye hasta 3 preguntas de significado en la etapa 1. Para añadir dibujos, amplía `PIC` (evita emojis posteriores a Emoji 13, no se ven en Android antiguos).

- **Vocabulario** (pestaña `#vocab`, `vocab()` / `VSEC` / `vPractice` en la plantilla; contenido en `src/packs/VOC.txt` cargado con `loadVoc`). 5 secciones: Verbos en todos sus tiempos (14 tiempos `T` + 34 verbos `V`; `B` es *to be* escrito a mano; los ejemplos en inglés y español se generan con `vEx` con sujeto *I*), Conectores, Preposiciones de tiempo y lugar, Adjetivos y adverbios, Frases de supervivencia. Formato: `#S clave|título|English|descripción|arte[|same]`, `C categoría|English|<p>nota</p>`, `I en|es|ejemplo en|ejemplo es[|mal1;mal2;mal3]`. El ejemplo en inglés debe contener la palabra (para el ejercicio de completar). `same` = los distractores de "completa" salen de la misma categoría. Práctica: 12 preguntas por sección, por categoría o 8 por verbo (modo `vocab`, cuenta en `S.stats.vocab`).

- **Traducir en Escucha y repite**: en los ejercicios `speak` con `mode:'repeat'` la frase se muestra palabra por palabra (`glossHTML` / `bindGloss`). Al tocar la frase sale la traducción (`trES`: diálogos de `DLG.txt`, frases `F`, ejemplos de Vocabulario) y al tocar una palabra su significado (`wordES`: palabras `W`, Vocabulario, verbos y el diccionario básico `CORE_ES`, con reglas para plurales, -ed, -ing y verbos irregulares `IRR`). **Si agregas diálogos nuevos, añade su traducción a `DLG.txt`.**

- **Apertura rápida y sin conexión**: `boot()` muestra la app al instante si hay sesión guardada (`S.uid` + `S.me`) y, si no, la pantalla de acceso de inmediato; Firebase se carga en segundo plano con `loadFB()` (se reintenta al volver la red, al tocar Entrar o Google). El aviso `#anet` dice si no hay internet. `sw.js`: archivos propios con **copia guardada primero** (abre al instante) y la versión nueva se descarga en segundo plano para la próxima apertura (por eso un cambio publicado se ve al segundo arranque); guarda `firebase-config.js` y las librerías de Firebase al instalar (si cambias `FBV`, cambia también `FB` en `sw.js`). Firebase y la fuente Lexend se piden después del evento `load` (`late` en `boot()`), para que la barra de carga del APK desaparezca en cuanto se ve la app. Al final de Logros, el apartado **Acerca de** (`aboutHTML()`, plegado en un `<details>`: se abre al tocar el título) muestra la versión (`APPV`, que `build.py` toma de `CACHE` en `sw.js`), un botón *Buscar actualización*, el ID de usuario con botón Copiar (**solo para administradores**), cuánto tardó la última apertura (app lista y carga de la página), si funciona sin internet, el correo de soporte y los enlaces de privacidad. **Actualizaciones** (`checkUpdate`): al abrir la app (y al volver a ella tras 1 min) compara `APPV` con `CACHE` del `sw.js` publicado; si hay versión nueva y no estás en una lección ni en Modo manejo, la aplica sola (`applyUpd`: `reg.update()` y recarga; si el service worker no cambia en 10 s, `hardReset` borra la copia guardada y carga de internet). Si estás ocupado, sale el aviso `#updb` con botón Actualizar. `sessionStorage['pico-upd']` evita recargas en bucle.

## Pendiente

1. **C1:** escribir las 10 unidades que faltan (`C1n2.txt`). Temas propuestos: verbos de patrón (accuse of, blame for), condicionales sin if (but for, otherwise), posición de only/even, adjetivo + preposición (conducive to, prone to), lenguaje vago (sort of, or so), colocaciones de negocios, idioms de negocios, verbos preposicionales formales (account for, refrain from), probabilidad (bound to, set to, liable to) y un repaso C1 (presentación académica).

## Notas

- La vista previa en claude.ai usa una configuración de Firebase vacía (sin login). El login funciona en GitHub Pages y en el APK.
- Probar con un navegador local: `python3 -m http.server 8000`.
