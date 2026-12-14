# Pico English · app Android (Capacitor)

Esta carpeta convierte la app web (`../index.html`) en una app Android que **no usa Chrome**: todo va dentro del APK y se muestra con el visor web del sistema. Abre sin internet desde la primera vez y no depende de GitHub Pages.

## Cómo está armada

| Archivo | Qué hace |
|---|---|
| `prepare.mjs` | Arma `www/` (lo que va dentro del APK): copia `../index.html` e inserta `capacitor.js` + `native.js` antes del código de la app; copia las páginas de privacidad, los íconos y las librerías de Firebase (`www/fb/`, sin descargarlas de internet). |
| `native.js` | Puente nativo. Imita `speechSynthesis`, `SpeechSynthesisUtterance`, `SpeechRecognition` y `navigator.wakeLock` con complementos de Capacitor, para que la app funcione igual que en Chrome. Abre enlaces externos (Meet/Zoom, correo, privacidad) fuera de la app. Pone `window.PICO_NATIVE = true`. |
| `capacitor.config.json` | Identificador de la app: **`io.github.picoenglish.app`** (no se puede cambiar después de subirla a Play Store). |
| `android/` | Proyecto Android (generado con `npx cap add android`; se guarda en el repositorio). |
| `assets/` | Ícono y pantalla de inicio. Si los cambias: `npx @capacitor/assets generate --android --iconBackgroundColor '#1f3bd1' --splashBackgroundColor '#1f3bd1' --splashBackgroundColorDark '#1f3bd1'`. |

En la plantilla (`src/index.template.html`) la constante `NATIVE` cambia lo necesario: Firebase desde `fb/`, sin service worker ni revisión de versión (las actualizaciones llegan por Play Store), botón Atrás de Android, y el botón de Google muestra un aviso (ver abajo).

Complementos: `@capacitor-community/text-to-speech` (voz de Pico), `@capacitor-community/speech-recognition` (micrófono), `@capacitor-community/keep-awake` (Modo manejo), `@capacitor/app` (botón Atrás), `@capacitor/app-launcher` (enlaces externos).

## Compilar

**Con GitHub (recomendado):** cada cambio en `main` que toque la app ejecuta `.github/workflows/android.yml`. En la pestaña **Actions** → la ejecución → **Artifacts** descargas:
- `pico-english-apk`: APK de prueba para instalar directo en el teléfono.
- `pico-english-aab`: archivo para Google Play (solo si están los secretos de firma).

**En una computadora** (Node 22, JDK 21 y Android SDK):
```
python3 src/build.py          # regenera index.html
cd movil && npm ci
npm run apk                    # APK de prueba en android/app/build/outputs/apk/debug/
npm run aab                    # AAB para Play (necesita la firma, ver abajo)
```

## Firma para Google Play

Crea la clave **una sola vez** y guárdala bien (sin ella no podrás actualizar la app):
```
keytool -genkeypair -v -keystore pico-upload.jks -alias pico -keyalg RSA -keysize 2048 -validity 10000
```
Luego, en GitHub → **Settings → Secrets and variables → Actions → New repository secret**, crea:
- `PICO_KEYSTORE_BASE64`: el contenido de `base64 -w0 pico-upload.jks`
- `PICO_KEYSTORE_PASSWORD`, `PICO_KEY_ALIAS` (`pico`) y `PICO_KEY_PASSWORD`

En una computadora, en lugar de secretos, crea `android/keystore.properties` (no se sube al repositorio):
```
storeFile=/ruta/a/pico-upload.jks
storePassword=...
keyAlias=pico
keyPassword=...
```
El `versionCode` lo pone GitHub Actions con su número de ejecución, así cada AAB es mayor que el anterior.

## Pendiente: entrar con Google dentro de la app

El inicio con Google de la web no funciona dentro de una app. Por ahora la app muestra un aviso: entrar con correo y contraseña (una cuenta de Google puede crear contraseña con «¿Olvidaste tu contraseña?»). Para activarlo:
1. Firebase → ⚙ Configuración del proyecto → **Agregar app → Android**, paquete `io.github.picoenglish.app`, con la huella **SHA-1** de la clave de firma (y la de Play App Signing cuando la app esté en Play).
2. Descargar `google-services.json` y ponerlo en `android/app/`.
3. Instalar `@capacitor-firebase/authentication` (con `skipNativeAuth: true`) y usar su `signInWithGoogle()` + `firebase.auth.GoogleAuthProvider.credential(idToken)` en `google()` y en `deleteAccount()`.

## Lo que todavía no hace igual que en Chrome

- **Controles del volante / Bluetooth** en el Modo manejo (Media Session): el visor web de Android no los tiene.
- El Modo manejo se pausa si apagas la pantalla (la app la mantiene encendida mientras está activo).
