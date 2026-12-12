# Pico English — guía para Claude Code

App web (PWA) para aprender inglés desde español. Se publica con GitHub Pages en `https://ingquique87.github.io/Pico-English-/` y también se empaqueta como APK con PWABuilder (el APK abre la página publicada, así que no hay que regenerarlo al actualizar).

Responde al usuario en **español**.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html` | **Archivo generado.** Toda la app. No editar a mano: se regenera con `src/build.py`. |
| `src/index.template.html` | Plantilla con estilos, lógica y las unidades originales. El marcador `/*PACKS*/` es donde se inyecta el contenido ampliado. |
| `src/packs/*.txt` | Contenido ampliado por nivel (formato de texto propio, ver abajo). `A1x.txt` amplía las unidades 1–20; `A1n1.txt`, `A1n2.txt` añaden unidades nuevas. |
| `src/build.py` | Inyecta los paquetes en la plantilla, escribe `index.html`, revisa sintaxis y valida el contenido (`node` necesario). |
| `firebase-config.js` | Configuración real del proyecto Firebase `pico-english`. |
| `firestore.rules` | Reglas de seguridad (copiar a Firebase → Firestore → Reglas). |
| `sw.js` | Service worker. **Subir `CACHE` (ahora `pico-v10`) en cada cambio publicado.** |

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

Una unidad "completa" (16 W, 12 Q, 8 F, 2 D, 2 DQ) usa el motor de **3 etapas de 20 preguntas** (Aprende, Practica, Domina) con bloqueo en orden. Las unidades más pequeñas (los Temas) usan la lección única de 18 ejercicios.

Claves de ilustración válidas: hi, family, clock, coffee, beach, bag, suitcase, pin, plane, briefcase, heart, phone, sign, news, quote, puzzle, scale, swap, magnifier, spark, video, key, plate, flask, bulb, chart, globe, trophy, cards, abc, bolt, medal.

## Estado actual

- A1, A2, B1, B2: **40 unidades completas** cada uno.
- C1: **30 de 40**. Las 20 originales ya están ampliadas (`C1x.txt`) y hay 10 nuevas (`C1n1.txt`). Faltan 10 unidades nuevas en `src/packs/C1n2.txt`.
- Cuentas con Firebase: alumno/maestro, grupos con código u opción "sin grupo", panel del maestro con el avance (etapas, estrellas, errores, test de nivel).
- Test de nivel adaptativo con gramática, vocabulario, escucha y habla.

## Pendiente (pedido por el usuario)

1. **C1:** escribir las 10 unidades que faltan (`C1n2.txt`). Temas propuestos: verbos de patrón (accuse of, blame for), condicionales sin if (but for, otherwise), posición de only/even, adjetivo + preposición (conducive to, prone to), lenguaje vago (sort of, or so), colocaciones de negocios, idioms de negocios, verbos preposicionales formales (account for, refrain from), probabilidad (bound to, set to, liable to) y un repaso C1 (presentación académica).
2. **Temas:** 10 lecciones por tema (Trabajo, Viajes y Ciencias; hoy tienen 3 cada uno), repartidas en 3 niveles: Básico, Intermedio y Avanzado. Etiquetar cada unidad con su nivel y agrupar la lista por nivel.
3. **20 juegos** (hoy hay 3: Contrarreloj, Parejas y Deletrea). Los maestros los desbloquean por alumno o para todo el grupo desde el panel. Si el alumno no tiene maestro, todos están visibles. Guardar los desbloqueos en Firestore (por ejemplo `unlocks/{uid}`, editable solo por el maestro cuyo `teacherUid` está en `progress/{uid}`) y actualizar `firestore.rules`.
4. **Simulación de videollamada** al final de cada unidad, después de la etapa 3. Una pantalla tipo llamada donde el personaje dice las líneas del diálogo con voz y el alumno responde **solo hablando** (reconocimiento de voz).
5. **Salas de speaking:** el maestro crea salas para su grupo con un **enlace de Meet o Zoom**, tema, fecha y preguntas guía. Los alumnos del grupo las ven y se unen desde la app, y se registra la asistencia. Sugerencia: `groups/{code}/rooms/{id}` con su regla.

## Notas

- La vista previa en claude.ai usa una configuración de Firebase vacía (sin login). El login funciona en GitHub Pages y en el APK.
- Probar con un navegador local: `python3 -m http.server 8000`.
