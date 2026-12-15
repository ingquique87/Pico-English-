# Pico English 🦜

App web para aprender inglés desde español, con un loro como mascota. Funciona en el navegador del teléfono o la computadora, se puede instalar como app (o como APK) y sirve sin conexión.

## Qué incluye

- **5 niveles del Marco Común Europeo:** A1, A2, B1, B2 y C1, con 20 unidades cada uno (100 en total).
- **Cada unidad:** vocabulario con audio, gramática, opción múltiple, ordenar frases, dictado, diálogo y pronunciación con micrófono.
- **Inglés para…:** reuniones de trabajo, viajes y ciencias, con más de 140 frases rápidas para buscar, escuchar y copiar.
- **Juegos:** contrarreloj, parejas, deletreo y reto del día.
- **Test de nivel adaptativo:** gramática, vocabulario, escucha y habla en cada nivel; se detiene cuando un nivel se vuelve difícil y recomienda dónde empezar.
- **Títulos en español e inglés** en unidades, temas y botones principales.
- **Cuentas de alumno y maestro:** inicio de sesión con correo o Google, grupos con código y panel del maestro para ver el avance de cada alumno.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Toda la app |
| `firebase-config.js` | Datos de tu proyecto de Firebase (inicio de sesión) |
| `firestore.rules` | Reglas de seguridad para pegar en Firebase (no se publica) |
| `sw.js` | Funcionamiento sin conexión |
| `manifest.webmanifest`, íconos | Instalación en el teléfono |
| `.nojekyll` | GitHub Pages publica los archivos tal cual |

---

## Activar inicio de sesión y panel de maestros (Firebase)

Mientras `firebase-config.js` tenga los valores `TU_...`, la app funciona sin cuentas, como antes. Para activarlas:

### 1. Crear el proyecto
1. Entra a **console.firebase.google.com** con tu cuenta de Google.
2. **Crear un proyecto** → nombre `pico-english` → puedes desactivar Google Analytics → **Crear**.

### 2. Activar el inicio de sesión
1. Menú izquierdo: **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de acceso**:
   - **Correo electrónico/contraseña** → activar → Guardar.
   - **Google** → activar → elige tu correo de asistencia → Guardar.
3. Pestaña **Configuración → Dominios autorizados → Agregar dominio** → escribe `picoenglish.github.io` → Agregar.

### 3. Crear la base de datos
1. **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: la que sugiera (por ejemplo `nam5`). Modo: **producción**.
3. Pestaña **Reglas**: borra todo, pega el contenido de `firestore.rules` y toca **Publicar**.

### 4. Copiar la configuración a la app
1. Ícono de engrane → **Configuración del proyecto** → baja a **Tus apps** → ícono **`</>`** (Web).
2. Apodo: `Pico English` (no marques Hosting) → **Registrar app**.
3. Copia los valores de `firebaseConfig` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) y pégalos en `firebase-config.js`.
4. Sube `firebase-config.js` y los demás archivos a GitHub.

> La `apiKey` de Firebase no es secreta: identifica tu proyecto. Lo que protege los datos son las reglas de `firestore.rules`.

### Cómo se usa
- **Maestro:** crea su cuenta eligiendo *Maestro* → pestaña **Grupos** → crea un grupo → comparte el código (botón *Copiar invitación*).
- **Alumno:** crea su cuenta eligiendo *Alumno*. Si tiene código, elige *Tengo código* y lo escribe; si estudia por su cuenta, elige *Sin grupo*. En **Logros → Tu cuenta** puede unirse a un grupo, cambiar de grupo o salir de él.
- **El maestro ve por alumno:** unidades y estrellas por nivel, puntos, racha y última conexión, palabras con más errores y resultado del test de nivel.

El avance se guarda en el teléfono y se sincroniza al tener internet. Si alguien ya usaba la app antes, su avance se suma a su cuenta la primera vez que inicia sesión.

---

## Publicar con GitHub Pages
1. Sube todos los archivos a la raíz del repositorio.
2. **Settings → Pages** → rama **main**, carpeta **/ (root)**.

El APK hecho con PWABuilder abre la página publicada, así que **no hace falta generar un APK nuevo** cuando actualizas la app.

## Probar en tu computadora
```bash
python3 -m http.server 8000
```
Abre `http://localhost:8000`. Para iniciar sesión en local, agrega `localhost` a los dominios autorizados de Firebase.

## Al actualizar
Sube el número de `CACHE` en `sw.js` (por ejemplo `pico-v6`) para que los teléfonos que ya instalaron la app reciban la versión nueva.

## Licencia

© Pico English. Todos los derechos reservados. El código y el contenido no se pueden copiar, modificar ni publicar sin permiso por escrito; consulta [`LICENSE`](LICENSE).
