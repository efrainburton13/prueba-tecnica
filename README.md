# Video de demostración:
https://www.loom.com/share/c64acf01453e491f8e2b427f0bbeb18b

# PTY — red social

Prueba técnica de Líder Técnico Full Stack.

Una red social con backend en Java (Spring Boot) dividido en microservicios, una web en React y una
app móvil en React Native. La web y el móvil comparten el mismo código de lógica.

---

## Cómo levantarlo

Necesitas **Docker Desktop** abierto. Para la web y el móvil, además **Node 20 o superior**.

### 1. El backend

Desde la carpeta del proyecto:

```bash
cp .env.example .env
docker compose up -d --build
```

La primera vez tarda varios minutos porque construye las imágenes. Espera a que los cinco
contenedores digan `healthy`:

```bash
docker compose ps
```

Cuando estén listos, comprueba que responde:

```bash
curl http://localhost:8080/health
```

Debe contestar `{"status":"UP"}`.

### 2. La web

En otra terminal:

```bash
npm install
npm run build -w @pty/core
cp apps/web/.env.example apps/web/.env
npm run dev -w @pty/web
```

Abre **http://localhost:5173** y entra con cualquiera de los usuarios de abajo.

### 3. El móvil

```bash
cp apps/mobile/.env.example apps/mobile/.env
npm run start -w @pty/mobile
```

Escanea el código QR con la app **Expo Go**.

Antes tienes que decirle dónde está el backend, porque el teléfono no entiende `localhost`. Edita
`apps/mobile/.env` y pon una de estas direcciones:

| Dónde abres la app | Qué poner |
|---|---|
| Simulador de iPhone | `http://localhost:8080` |
| Emulador de Android | `http://10.0.2.2:8080` |
| Tu teléfono con Expo Go | `http://LA-IP-DE-TU-MAC:8080` |

Para saber la IP de tu Mac: `ipconfig getifaddr en0`. El teléfono y el ordenador tienen que estar en
la misma red Wi-Fi.

Si cambias ese archivo, reinicia con `npm run start -w @pty/mobile -- --clear`.

---

## Direcciones importantes

| Qué | Dónde |
|---|---|
| **Swagger (documentación de la API)** | **http://localhost:8080/docs** |
| **Estado del backend** | **http://localhost:8080/health** |
| La web | http://localhost:5173 |
| Swagger de cada servicio por separado | http://localhost:8081/docs · :8082/docs · :8083/docs |
| Métricas | http://localhost:8080/prometheus |

Si entras a http://localhost:8080 sin nada más, te lleva al Swagger.

En el Swagger, arriba a la derecha hay un desplegable **Select a definition** para cambiar entre los
tres servicios. Para probar un endpoint que pide autenticación: ejecuta primero
`POST /api/auth/login`, copia el `accessToken` de la respuesta, pulsa **Authorize**, pégalo y ya
puedes ejecutar el resto.

---

## Usuarios

| Usuario | Contraseña |
|---|---|
| `efrain.burton` | `Panama2026!` |
| `ana.torres` | `Password123!` |
| `carlos.mendez` | `Password123!` |
| `lucia.rivera` | `Password123!` |
| `diego.santos` | `Password123!` |
| `maria.gomez` | `Password123!` |

---

## Comandos del día a día

| Qué quieres | Comando |
|---|---|
| Ver los logs | `docker compose logs -f` |
| Ver los logs de un servicio | `docker compose logs -f post-service` |
| Apagar todo | `docker compose down` |
| Apagar y borrar los datos | `docker compose down -v` |
| Reconstruir desde cero | `docker compose build --no-cache && docker compose up -d --force-recreate` |

Si al arrancar aparece un error de Flyway que dice *checksum mismatch*, es que la base de datos tiene
datos de una versión anterior. Se arregla con `docker compose down -v` y volver a levantar.

---

## Qué hace la aplicación

| Lo que pide el enunciado | Cómo está resuelto |
|---|---|
| Entrar con usuario y clave | `POST /api/auth/login`, devuelve un token JWT |
| Ver publicaciones de otros | `GET /api/posts`, con paginación |
| Crear una publicación | `POST /api/posts`; la fecha la pone el servidor |
| Ver el perfil | `GET /api/profiles/me` |
| Dar "me gusta" y verlo en vivo | `POST`/`DELETE /api/posts/{id}/likes` + WebSocket |
| Ver publicaciones nuevas en vivo | Llegan solas al feed por WebSocket, sin recargar |

La web tiene login, perfil, feed, crear publicación y likes en vivo. El móvil tiene login, feed y
likes en vivo, que es el alcance que pide el enunciado.

---

## Cómo está organizado el proyecto

```
.
├── backend/
│   ├── common-core/            Código común: tokens y errores
│   ├── common-web/             Configuración común: seguridad, errores, logs
│   ├── auth-service/     :8081 Usuarios y contraseñas      → base social_auth
│   ├── profile-service/  :8082 Perfiles                    → base social_profile
│   ├── post-service/     :8083 Publicaciones y likes       → base social_post
│   └── api-gateway/      :8080 Puerta de entrada única
├── packages/core/              Lógica compartida por la web y el móvil
├── apps/web/                   La web (React)
├── apps/mobile/                La app móvil (React Native)
├── db/                         Creación de bases y usuarios de prueba
├── docs/                       Documentación y contrato de la API
└── docker-compose.yml
```

Todo el tráfico de la web y del móvil pasa por el **gateway** (puerto 8080). Los puertos 8081, 8082
y 8083 están abiertos solo para poder ver el Swagger de cada servicio por separado.

---

## Decisiones importantes

La explicación completa está en **`docs/PTY-Instalacion-y-Arquitectura.pdf`**. Resumen:

**Microservicios.** El enunciado los pide y así está hecho: cuatro programas independientes, cada
uno con su propia base de datos. Dicho eso, si la decisión fuera mía empezaría por un solo programa
bien organizado por módulos, porque con un solo equipo los microservicios cuestan más de lo que
aportan. El PDF lo explica en detalle.

**Sin procedimientos almacenados.** Las reglas del negocio están en el código Java, donde se pueden
probar y versionar junto al resto. Sí se usa SQL directo para una cosa concreta: contar los "me
gusta" en una sola instrucción, porque hacerlo desde el código daría errores cuando dos personas dan
like a la vez.

**Seguridad.** El token se valida en el gateway y otra vez en cada servicio. Las contraseñas se
guardan con BCrypt. Los errores nunca muestran detalles internos.

**Tiempo real.** WebSocket con STOMP, sin SockJS, para que el mismo código funcione en la web y en
el móvil. Los avisos se mandan solo después de que la base de datos confirme el cambio.

**Código compartido.** Toda la lógica (llamadas a la API, estado, reglas de la interfaz) vive en
`packages/core`. La web y el móvil solo ponen las pantallas.

**Sin comentarios en el código.** Los nombres explican qué hace cada cosa; el porqué está en el PDF
y en este archivo.

---

## Documentación

- **`docs/PTY-Instalacion-y-Arquitectura.pdf`** — el documento de entrega.
- `docs/CONTRACTS.md` — la lista completa de endpoints, errores y mensajes.
- `apps/mobile/README.md` — detalles de la app móvil.
- `db/seed/README.md` — los scripts de usuarios de prueba.
