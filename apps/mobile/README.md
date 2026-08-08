# `@pty/mobile` — app móvil de PTY

React Native + Expo (SDK 52). Alcance: **login, feed de publicaciones y "me gusta" con
actualización en tiempo real**. Nada más.

## La idea de fondo

Esta app **no contiene lógica de negocio**. No hay ni un `fetch`, ni un `WebSocket`, ni un
contador de likes, ni una regla de paginación escrita aquí. Todo eso vive en
[`@pty/core`](../../packages/core), el mismo paquete que consume la app web, y esta
carpeta sólo aporta:

| Capa | Dónde vive |
|---|---|
| Tipos, HTTP, tiempo real, estado, hooks | `@pty/core` (compartido con la web) |
| Vistas (`View`/`Text`/`StyleSheet`) | `src/components`, `src/screens` |
| Navegación (react-navigation) | `src/navigation` |
| Almacenamiento seguro del token | `src/platform/secureTokenStorage.ts` |
| Formateo de texto de interfaz | `src/utils` |

El puente entre ambos mundos es una sola llamada, en `App.tsx`:

```ts
configureCore({ apiBaseUrl, wsUrl, storage: secureTokenStorage });
```

La web pasa `localStorage`; el móvil pasa el Keychain/Keystore vía `expo-secure-store`. El
core no sabe cuál de los dos está detrás.

## Arrancar

```bash
# 1. Desde la raíz del monorepo: instalar y compilar el núcleo compartido
npm install
npm run build -w @pty/core

# 2. Configurar a qué backend apunta la app (ver la sección siguiente)
cp apps/mobile/.env.example apps/mobile/.env

# 3. Arrancar Metro
npm run start -w @pty/mobile
```

Luego se abre con la app **Expo Go** escaneando el QR, o con `a` (Android) / `i` (iOS) en
el terminal si hay emulador/simulador instalado.

> **El backend tiene que estar levantado.** Desde la raíz del repositorio:
> `docker compose up -d --build`. La app espera el gateway en el puerto `8080` con los
> datos semilla ya cargados.

Otro script disponible: `npm run typecheck -w @pty/mobile`.

## Apuntar la app al backend (la parte que más falla)

El backend corre en **tu ordenador**, no en el teléfono. Dentro de un emulador o de un
móvil, `localhost` significa *el propio dispositivo*, así que casi nunca es lo que quieres.

| Dónde ejecutas la app | `EXPO_PUBLIC_API_BASE_URL` |
|---|---|
| Emulador Android (AVD) | `http://10.0.2.2:8080` |
| Emulador Android (Genymotion) | `http://10.0.3.2:8080` |
| Simulador iOS | `http://localhost:8080` |
| Dispositivo físico (Expo Go) | `http://<IP-LAN>:8080` |

Sólo hay una variable: la dirección del WebSocket se deriva de ésta (`http://x:8080` →
`ws://x:8080/ws`). Antes eran dos y era fácil dejar una apuntando a otro host, con el
resultado de que el feed cargaba pero el indicador se quedaba en «Conectando…».

`10.0.2.2` es el alias que la VM de Android usa para el host. Para la IP de la LAN:
`ipconfig getifaddr en0` (macOS), `hostname -I | awk '{print $1}'` (Linux) o `ipconfig`
(Windows) — algo como `192.168.1.42`. El móvil y el ordenador deben estar en la **misma
red Wi-Fi**, y el firewall del equipo debe dejar entrar el puerto 8080.

Tres avisos que ahorran media hora de depuración:

1. **Expo inlinea las `EXPO_PUBLIC_*` en tiempo de bundle.** Si cambias el `.env`, reinicia
   Metro limpiando la caché: `npm run start -w @pty/mobile -- --clear`.
2. **`ALLOWED_ORIGINS` del backend.** El `.env` de la raíz trae
   `http://localhost:5173,http://localhost:19006`. Una app nativa no manda cabecera
   `Origin`, así que normalmente no hace falta tocar nada; pero si abres la app en
   **Expo Web**, o si el gateway rechaza la conexión de tiempo real por origen, añade ahí
   el origen que estés usando (p. ej. `http://192.168.1.42:19006`) y reinicia el stack.
3. **HTTP en claro.** Android bloquea el tráfico no cifrado desde API 28. `app.json`
   incluye `android.usesCleartextTraffic: true` precisamente para poder hablar con un
   backend de desarrollo por `http://`.

## Usuarios de prueba

Los usuarios semilla y sus credenciales están en la documentación del proyecto
(`docs/CONTRACTS.md`); la pantalla de login no los muestra ni los rellena. El feed usa
`scope=others`, así que cada usuario ve las publicaciones **de los demás**.

## Diseño

Tema claro, definido entero en `src/theme.ts` (colores, espaciado, radios, tipografía y
tamaño mínimo de área táctil). Fondo blanco, publicaciones a ancho completo separadas por
bordes finos, acento azul de marca y `StatusBar` en estilo oscuro. Sin librerías de UI:
todo con `StyleSheet`, para no arrastrar un sistema de diseño entero en una app de dos
pantallas.

El texto de interfaz es lenguaje de producto: la cabecera muestra `PTY`, el estado de la
conexión se lee **En línea / Conectando… / Sin conexión**, y los fallos se cuentan en una
frase (`No pudimos entrar con esos datos.`) sin códigos ni identificadores internos.

## Cómo comprobar que el tiempo real funciona

1. Abre la app en el móvil y la web en el navegador con **otro** usuario.
2. Comprueba que la cabecera del feed marca **En línea** (punto verde).
3. Da "me gusta" a una publicación desde la web: el contador del móvil sube **solo**, sin
   recargar y sin pull-to-refresh.
4. Publica desde la web: la publicación entra **la primera** en el feed del móvil.
5. Corta el backend: la cabecera pasa a **Conectando…**; al volver a levantarlo, a
   **En línea**.

## Decisiones y por qué

- **Expo SDK 52** (React Native 0.76, React 18.3.1). Todas las dependencias nativas usan
  la versión que Expo espera para ese SDK; `npx expo install --check` pasa limpio.
- **Metro y el monorepo.** `metro.config.js` añade `watchFolders` con la raíz y
  `nodeModulesPaths` con las dos carpetas de `node_modules`. Metro no sigue los symlinks
  que npm workspaces crea para `@pty/core` ni sube por el árbol como hace Node; sin esos
  ajustes el bundler falla al resolver el paquete compartido o, peor, carga dos copias de
  React y los hooks revientan. `disableHierarchicalLookup` se deja en `false` a propósito.
- **`tsconfig.json` con dos bases.** Primero `expo/tsconfig.base` (lo que necesita React
  Native) y después `../../tsconfig.base.json`, para que el `strict` +
  `noUncheckedIndexedAccess` del monorepo pise a Expo y no al revés. `types` se acota a
  `["expo"]` para que no se cuelen los globales de Node, que en el dispositivo no existen.
- **La guardia de sesión es declarativa.** `RootNavigator` renderiza `Login` o `Feed` según
  `isAuthenticated` del `authStore`; no hay `navigate()` ni `reset()`. Así, cuando el core
  cierra la sesión ante un 401, la navegación se corrige sola y es imposible que quede una
  pantalla protegida en la pila.
- **La cabecera del feed es propia, no la del stack.** El stack va con `headerShown: false`
  y la pantalla pinta su cabecera contra los `safe area insets`: así el nombre, el estado
  de conexión y el botón de salir comparten una sola fila y un solo estilo.

## Verificación

`npx tsc --noEmit -p apps/mobile/tsconfig.json` debe pasar limpio: es la garantía de que la
capa de vista consume correctamente el contrato de `@pty/core`. El resto se comprueba con la
app en marcha, siguiendo los pasos de la sección anterior.

## Fuera de alcance

Publicar (`useCreatePost` existe en el core, pero la pantalla no), perfiles de otros
usuarios, notificaciones push, modo offline, builds de tienda (EAS). El alcance pedido era
login + feed + like en tiempo real.
