# 1. Qué es esto

PTY es una red social. Backend en Java 21 / Spring Boot 3.3 partido en tres microservicios más un
API Gateway, PostgreSQL con una base por servicio, tiempo real por WebSocket. El frontend son dos
aplicaciones —web en React y móvil en React Native— que comparten un único paquete de TypeScript con
toda la lógica.

| Pieza | Stack |
|---|---|
| Backend | Spring Boot 3.3, Java 21, PostgreSQL 16, Flyway, JWT (jjwt), STOMP sobre WebSocket, springdoc/OpenAPI, Actuator + Micrometer |
| Gateway | Spring Cloud Gateway 2023.0.3 (WebFlux) |
| Web | React 18, TypeScript estricto, Vite, Zustand, TanStack Query |
| Móvil | React Native 0.76 con Expo SDK 52, react-navigation, expo-secure-store |
| Compartido | `@pty/core`: cliente HTTP, cliente STOMP, tipos + zod, store y hooks |
| Infra | Docker Compose: 5 contenedores (+ Prometheus opcional) |

## 1.1 Cobertura del enunciado

| Requisito | Implementación |
|---|---|
| Autenticación usuario/clave | `POST /api/auth/login` → JWT HS256 emitido por `auth-service` |
| Ver publicaciones de otros usuarios | `GET /api/posts?scope=others\|all`, paginado, orden descendente por fecha |
| Crear publicación | `POST /api/posts`; `publishedAt` lo asigna el servidor en `Post.publish()` |
| Ver perfil | `GET /api/profiles/me`, `GET /api/profiles/{userId}` |
| Likes en tiempo real | `POST`/`DELETE /api/posts/{id}/likes` + evento `LIKE_CHANGED` en `/topic/posts.likes` |
| Publicaciones en tiempo real | Evento `POST_CREATED` en `/topic/posts`, insertado en el feed sin recargar |
| Seeder al iniciar | Migraciones Flyway `V2__seed_*.sql` y `V3__seed_*.sql`, idempotentes |
| Dockerizado | Un `Dockerfile` multi-etapa por servicio + `docker-compose.yml` |
| Swagger | Por servicio en `/docs` y agregado en `http://localhost:8080/docs` |
| Monorepo web + móvil | `packages/core` consumido por `apps/web` y `apps/mobile` |

Web: login, perfil, feed, crear publicación y likes en vivo. Móvil: el alcance reducido que pide el
enunciado —login, feed y likes en vivo— sobre el mismo core.

---

# 2. Instalación

Necesitas Docker y Docker Compose. Para el frontend, Node ≥ 20.

## 2.1 Backend

```bash
cp .env.example .env
docker compose up -d --build
docker compose ps          # esperar a que los 5 estén healthy
```

El primer build tarda: compila cuatro imágenes y baja las dependencias de Maven. Compose espera a
que PostgreSQL responda a `pg_isready` antes de arrancar los servicios, y el gateway espera a que
los tres respondan a su `healthcheck`. Cada servicio aplica sus migraciones y su semilla al
arrancar.

```bash
curl http://localhost:8080/health          # {"status":"UP"}
docker compose logs -f post-service        # logs de un servicio
```

## 2.2 Web

```bash
npm install
npm run build -w @pty/core                 # el core se compila antes que las apps
cp apps/web/.env.example apps/web/.env
npm run dev -w @pty/web                     # http://localhost:5173
```

Una sola variable: `VITE_API_BASE_URL` (por defecto `http://localhost:8080`). La dirección del
WebSocket se deriva de ella.

## 2.3 Móvil

```bash
cp apps/mobile/.env.example apps/mobile/.env
npm run start -w @pty/mobile               # abre Expo, se escanea el QR con Expo Go
```

Lo único que hay que ajustar es el host, porque `localhost` dentro del teléfono es el teléfono:

| Dónde corre la app | `EXPO_PUBLIC_API_BASE_URL` |
|---|---|
| Simulador iOS | `http://localhost:8080` |
| Emulador Android | `http://10.0.2.2:8080` |
| Dispositivo físico | `http://<IP-LAN-del-equipo>:8080` (misma Wi-Fi, firewall abierto) |

Es la única variable: el WebSocket se deriva de ella (`http://x:8080` → `ws://x:8080/ws`). Con dos
variables separadas era fácil dejar el socket apuntando a otro host y ver el feed cargado pero el
indicador atascado en «Conectando…».

Expo incrusta las variables `EXPO_PUBLIC_*` al construir el bundle: si cambias el `.env`, reinicia
con `npm run start -w @pty/mobile -- --clear`.

## 2.4 Operación

| Acción | Comando |
|---|---|
| Logs | `docker compose logs -f` |
| Parar, conservando datos | `docker compose down` |
| Parar y borrar datos | `docker compose down -v` |
| Rebuild sin caché | `docker compose build --no-cache && docker compose up -d --force-recreate` |
| Prometheus | `docker compose --profile observability up -d` → `:9090` |

No hay `Makefile`: la interfaz son `docker compose` y `npm`, que es lo que ya conoce cualquiera del
equipo y lo que ejecutaría el CI sin traducción intermedia.

Si cambian las migraciones sobre una base ya poblada, Flyway aborta con *checksum mismatch*.
`docker compose down -v` y volver a levantar.

## 2.5 URLs

| Recurso | URL |
|---|---|
| Gateway (todo el tráfico del cliente) | `http://localhost:8080` |
| Swagger agregado | `http://localhost:8080/docs` |
| Swagger por servicio | `:8081/docs`, `:8082/docs`, `:8083/docs` |
| WebSocket | `ws://localhost:8080/ws` |
| Estado | `/health` en cada servicio |
| Métricas | `/prometheus` en cada servicio |
| Web | `http://localhost:5173` |

`http://localhost:8080` sin ruta redirige a `/docs`, para que la raíz del gateway no sea un 404.

## 2.6 Usuarios

Seis usuarios semilla. Los cinco de demostración comparten contraseña; el sexto es una cuenta
personal con contraseña propia.

| userId | username | alias | contraseña |
|---|---|---|---|
| `…0001` | `ana.torres` | `anitat` | `Password123!` |
| `…0002` | `carlos.mendez` | `charlie` | `Password123!` |
| `…0003` | `lucia.rivera` | `lu_rivera` | `Password123!` |
| `…0004` | `diego.santos` | `dsantos` | `Password123!` |
| `…0005` | `maria.gomez` | `mgomez` | `Password123!` |
| `…0006` | `efrain.burton` | `eburton` | `Panama2026!` |

La interfaz no muestra credenciales en ninguna pantalla: es una aplicación de producto, no una
demostración.

---

# 3. Arquitectura

## 3.1 Topología

```
                    ┌──────────────┐        ┌──────────────────┐
                    │  Web (React) │        │ Móvil (Expo/RN)  │
                    └──────┬───────┘        └────────┬─────────┘
                           │       @pty/core         │
                           │  (API, dominio, store,  │
                           │   hooks, cliente STOMP) │
                           └───────────┬─────────────┘
                                       │ HTTP + WebSocket
                          ┌────────────▼─────────────┐
                          │   api-gateway  :8080     │
                          │  Spring Cloud Gateway    │
                          │  JWT · CORS · X-Request-Id
                          │  Swagger agregado /docs  │
                          └───┬──────────┬───────┬───┘
              /api/auth/**    │          │       │   /api/posts/** y /ws/**
                    ┌─────────▼──┐  ┌────▼─────┐ └──────────┬────────────┐
                    │   auth     │  │ profile  │            │    post    │
                    │  :8081     │  │  :8082   │◀───────────│   :8083    │
                    └─────┬──────┘  └────┬─────┘  alias del └─────┬──────┘
                          │              │         autor          │
                  ┌───────▼───┐  ┌───────▼──────┐        ┌────────▼──────┐
                  │social_auth│  │social_profile│        │  social_post  │
                  └───────────┘  └──────────────┘        └───────────────┘
                                  PostgreSQL 16
```

Cuatro procesos, tres bases de datos, ninguna transacción distribuida y ningún servicio leyendo la
base de otro.

| Servicio | Qué hace | Por qué está separado |
|---|---|---|
| `auth-service` | Credenciales y emisión de JWT | Único que toca hashes de contraseñas: otra superficie de ataque, otra auditoría, otro ritmo de cambio |
| `profile-service` | Nombres, apellidos, fecha de nacimiento, alias | Dato personal, casi sólo lectura; aislarlo simplifica privacidad y borrado |
| `post-service` | Publicaciones, likes, difusión en vivo | Se lleva la carga y es el único con estado de conexión (WebSocket) |
| `api-gateway` | Enrutado, JWT en el borde, CORS, correlación, Swagger | Único punto expuesto al cliente |

## 3.2 Cómo está organizado un servicio por dentro

Igual en los tres. Cuatro capas y una regla: **todo apunta al dominio; el dominio no depende de
nada**.

```
domain/model     Entidades y value objects. Aquí viven las reglas.
domain/port      Interfaces que el dominio necesita, escritas en sus términos.
application      Casos de uso. Orquestan; no deciden.
infrastructure   Implementaciones: JPA, cliente HTTP, WebSocket, OpenAPI.
interfaces/rest  Controladores y DTO. Traducen HTTP ↔ casos de uso.
```

Las interfaces de `domain/port` son lo que hace que esto no sea una carpeta decorativa:

```java
public interface AuthorDirectory {
    AuthorSnapshot resolve(UUID userId, String usernameFromToken);
}
```

El dominio de `post-service` declara esa interfaz; `ProfileServiceClient` la implementa con
`RestClient`. El dominio no sabe que existe una red. El efecto práctico se ve en que publicar
funciona aunque `profile-service` esté caído: la implementación degrada al `username` del token
en vez de propagar el fallo. Lo mismo con `PasswordHasher` (BCrypt hoy, Argon2 mañana) y con
`RealtimeNotifier` (STOMP hoy, otra cosa mañana).

## 3.3 Módulos compartidos del backend

- **`common-core`** — emisión y validación de JWT (`JwtTokenService`) y catálogo de errores
  (`ErrorType`, `DomainException`). Sin dependencias de servlet ni de WebFlux, para que lo usen
  tanto los servicios (Tomcat) como el gateway (Netty).
- **`common-web`** — auto-configuración registrada en `AutoConfiguration.imports`. Con sólo tener
  el módulo en el classpath, un servicio hereda: seguridad `STATELESS` con filtro JWT, traducción de
  excepciones a RFC 7807, `X-Request-Id` en MDC, logger de auditoría y OpenAPI con esquema Bearer.
  El objetivo es que nadie escriba su propio `SecurityConfig`, que es donde se cuelan los agujeros.

---

# 4. Decisiones y trade-offs

## 4.1 Microservicios vs. monolito modular

El enunciado exige microservicios y así está: cuatro procesos, tres bases, un contenedor cada uno.

**Si la decisión fuera mía, empezaría por un monolito modular.** Razones:

1. **No hay a quién cobrarle el beneficio.** Los microservicios se pagan con despliegue
   independiente y equipos autónomos. Aquí hay un equipo y un ciclo de vida: el beneficio no
   aparece, pero sí el coste — cuatro pipelines, cuatro configuraciones, latencia de red donde había
   una llamada a función, y trazas distribuidas para depurar lo que antes era un stack trace.

2. **La consistencia deja de salir gratis.** Se ve en este repositorio:
   - Sin bus de eventos, las semillas de las tres bases se mantienen alineadas con UUID
     deterministas (`…0001` es `ana.torres` en las tres). En un monolito eso sería una FK.
   - `post-service` guarda `author_username` y `author_alias` como copia porque no puede consultar
     a `profile-service` en cada renderizado del feed. En un monolito sería un `JOIN`.

   Las dos decisiones son correctas *dentro de esta arquitectura*. Ninguna existiría fuera de ella.

3. **El coste de equivocarse es asimétrico.** Partir un monolito bien modularizado cuando aparece
   una razón medible es barato. Unir servicios que nunca debieron separarse son meses.

**Qué lo justificaría desde el día uno:** equipos desplegando a ritmos distintos, un requisito de
aislamiento (PCI, datos de salud) o perfiles de escalado divergentes. En una red social madura
`post-service` cumple el tercero, y por eso la frontera elegida aquí es por la que partiría.

**Qué se hizo para que esto no sea un monolito distribuido:**

- Ningún servicio lee la base de otro. Tres bases, tres esquemas.
- Ninguna transacción cruza servicios.
- Sólo hay **una** llamada síncrona entre servicios: `post-service` → `profile-service` para el
  alias del autor. Está en el camino de escritura, tiene timeout de 800 ms y **degrada en vez de
  fallar**; la degradación se cuenta en `social_author_directory_degraded_total`, así que es visible
  en Prometheus y no silenciosa.
- El feed, que es la ruta caliente, no llama a nadie.

## 4.2 Procedimientos almacenados en PL/pgSQL: omitidos, y por qué

El enunciado los ofrece como opcional y pide justificar el uso **o la omisión**. **No se usan.**

Con las reglas en el dominio se pueden probar sin base de datos, versionar junto al código,
refactorizar con ayuda del compilador y depurar con un stack trace. Un procedimiento almacenado
rompe las cuatro cosas y ata la aplicación al motor. Mover reglas a PL/pgSQL sería sacarlas del
único sitio donde están protegidas.

Dicho eso, hay un punto donde la base **sí** es el lugar correcto, y no es una excepción a la regla
sino otra regla:

```sql
-- post-service: recálculo atómico del contador desnormalizado
UPDATE posts
   SET like_count = (SELECT COUNT(*) FROM post_likes WHERE post_id = :postId),
       version    = version + 1
 WHERE id = :postId;
```

Si esto fuera leer el agregado, sumar uno y guardar, dos likes simultáneos sobre la misma
publicación harían saltar el bloqueo optimista y uno de los dos usuarios vería un error por algo que
sí ocurrió. Y la idempotencia del like no se comprueba en Java sino con la PK compuesta
`(post_id, user_id)` y `ON CONFLICT DO NOTHING`: un "consulta y luego inserta" siempre deja una
ventana de carrera entre las dos sentencias.

Resumen: **concurrencia e integridad referencial son de la base de datos; las reglas de negocio, del
dominio.** Eso es SQL bien escrito, no un procedimiento almacenado. Uno estaría justificado si el
recálculo creciera a varias sentencias que deban ir juntas en un solo viaje de red —contador, más
notificación, más feed materializado—. Con una sentencia, envolverla en PL/pgSQL sólo añade un
artefacto que desplegar y versionar aparte.

## 4.3 Dominio rico

| Regla | Dónde |
|---|---|
| Formato del username | `Username` (value object) |
| Longitud mínima de contraseña y comparación contra el hash | `User.register` / `User.authenticate` |
| Mensaje de 1..500 caracteres, sin blancos | `PostMessage` (value object) |
| `publishedAt` lo pone el servidor y es inmutable | `Post.publish` |
| `likeCount` nunca negativo | `Post.refreshLikeCount` |
| Edad mínima y cálculo de la edad (derivada) | `Profile` |

La validación con Bean Validation en los DTO existe para devolver un 400 temprano con detalle por
campo. La que protege el invariante es la del dominio: no hay forma de construir un `Post` con
mensaje vacío ni de antedatar una publicación aunque el cliente envíe el campo.

**Trade-off asumido:** las entidades de dominio llevan anotaciones JPA en lugar de tener un modelo
de persistencia aparte. Se ahorra una capa de mapeo que en este dominio no aporta; a cambio, el
dominio queda acoplado al ORM. La frontera se sostiene con constructores `protected`, cero setters y
factorías estáticas.

## 4.4 Seguridad

**JWT validado en el borde y otra vez en cada servicio.** El gateway valida; los servicios vuelven a
validar. El tráfico este-oeste no pasa por el borde, y una arquitectura donde un único filtro decide
quién eres tiene un único punto de fallo de seguridad. El gateway propaga `X-User-Id` y
`X-User-Name`, pero son informativas para logs: la identidad sale siempre del `sub` del token que el
propio servicio verifica, y el gateway borra esas cabeceras si llegan del cliente.

**HS256 con secreto compartido.** Es la deuda más relevante del proyecto: cualquiera de los cuatro
servicios podría *emitir* tokens, no sólo verificarlos. En producción: RS256 o EdDSA, `auth-service`
firma con la privada y publica el JWKS. Está encapsulado en `common-core/JwtTokenService`, así que
el cambio es local.

Otras decisiones:

- Mismo mensaje para "usuario no existe" y "contraseña incorrecta": distinguirlos permite enumerar
  cuentas. La regla vive en `User`, no en el controlador.
- BCrypt coste 10. El límite de 72 caracteres del DTO de login no es arbitrario: es el máximo real
  que procesa BCrypt.
- CSRF deshabilitado a propósito: API sin cookies, no hay credenciales ambientales que un tercero
  pueda hacer que el navegador envíe. Sesiones `STATELESS`.
- Ningún 5xx expone stack trace. Se registra con `traceId` y el cliente recibe ese identificador.
- El handshake WebSocket se autentica en el frame STOMP `CONNECT`, y sólo se permite suscribirse a
  los dos topics públicos. Sin esa comprobación, el broker simple deja escuchar cualquier destino.

## 4.5 Tiempo real

**STOMP sobre WebSocket nativo, sin SockJS.** SockJS es lo cómodo en web, pero su fallback HTTP no
existe en React Native: habría que mantener dos clientes de tiempo real, justo lo contrario del core
compartido. Con WebSocket nativo, el mismo `@stomp/stompjs` corre en el navegador y en el teléfono.

Se difunden dos hechos, ambos con `@TransactionalEventListener(AFTER_COMMIT)`:

```java
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onLikeChanged(LikeChangedEvent event) { ... }
```

Emitir dentro de la transacción significaría que un rollback deja a todos los clientes viendo un
like que nunca existió. No se manifiesta hasta que hay carga.

En el cliente:

- **Likes** — gana la última verdad, no el último mensaje. El like optimista parchea la caché de
  TanStack Query y hace rollback exacto si falla; la respuesta HTTP se normaliza como un
  `LIKE_CHANGED` más; el eco por WebSocket se descarta si ya está aplicado o si es más antiguo. Sin
  parpadeo ni doble conteo.
- **Publicaciones nuevas** — el `POST_CREATED` se inserta al principio del feed sin invalidar la
  consulta. La inserción deduplica por `id`, lo que permite que convivan las dos fuentes que traen
  la misma publicación: la respuesta de la mutación (inmediata, para el autor) y el evento
  (para el resto).

**El feed pide `scope=all`.** El endpoint admite `others`, que es lo que dice literalmente el
enunciado, pero un autor que publica y no ve su mensaje asume que algo falló.

**Limitación conocida:** el broker STOMP es el simple, en memoria. Con más de una réplica de
`post-service`, un cliente sólo recibe los eventos de la réplica a la que está conectado. La
solución es `StompBrokerRelay` contra RabbitMQ y es una línea de configuración; no se incluye para
no añadir infraestructura que el enunciado no pide.

## 4.6 El paquete compartido

`packages/core` tiene el cliente HTTP, el cliente STOMP, los tipos y esquemas zod, el store
(Zustand) y los hooks de negocio (TanStack Query). Las apps ponen la vista y **un** adaptador de
plataforma:

```ts
configureCore({ apiBaseUrl, wsUrl, storage });   // storage: localStorage | expo-secure-store
```

El core no contiene ni una referencia a `window`, `document`, `localStorage`, `navigator`,
`react-native` ni `sockjs`; cualquiera de ellas rompería una de las dos plataformas. Se compila a
CommonJS para que Metro lo resuelva sin tocar su configuración, y `apps/mobile/metro.config.js`
añade los `watchFolders` y `nodeModulesPaths` que Metro necesita en un monorepo —sin eso carga dos
copias de React y los hooks revientan.

El cliente HTTP aborta cualquier petición a los 15 s (`requestTimeoutMs`). En React Native `fetch`
no tiene timeout por defecto: contra un host inalcanzable se queda colgado para siempre y la
pantalla de login se queda en "Entrando…" sin decir nada. Con el timeout, el usuario ve un error
accionable.

## 4.7 Errores

Todo responde `application/problem+json` (RFC 7807) con un `type` de catálogo cerrado:

```json
{
  "type": "https://pty.social/errors/unauthenticated",
  "title": "Autenticación requerida",
  "status": 401,
  "detail": "Falta el token de acceso",
  "instance": "/api/posts",
  "traceId": "418dbf3d-94a3-4e97-88b3-0ebefff32cbc"
}
```

El `traceId` viaja en la respuesta y en cada línea de log. La interfaz **no** lo muestra: es
diagnóstico, no producto.

## 4.8 Observabilidad y auditoría

- Logs JSON (perfil `json`, activo en contenedor) con `traceId` en cada línea, generado o propagado
  desde `X-Request-Id` por el gateway.
- Logger `AUDIT` separado del log técnico, con los hechos de negocio: `LOGIN_SUCCEEDED`,
  `LOGIN_FAILED`, `POST_PUBLISHED`, `POST_LIKED`, `POST_UNLIKED`, `PROFILE_VIEWED`, `WS_CONNECTED`.
  JSON estructurado, sin contraseñas ni tokens, para poder darle otra retención y otro índice.
- Actuator en la raíz: `/health`, `/prometheus`, `/metrics`, `/info`. Un solo endpoint de estado,
  sin sondas separadas de *liveness* y *readiness*: sirven para que un orquestador distinga entre
  reiniciar el contenedor y sacarlo del balanceador, y Compose no hace esa distinción. Reactivarlas
  para Kubernetes es una línea.
- Métrica de negocio propia: `social_author_directory_degraded_total`.

## 4.9 Documentación de la API

Cada servicio publica su OpenAPI y su Swagger UI; el gateway agrega los tres en `/docs`. Dos cosas
que suelen romperse:

- **El `server` del documento apunta al gateway**, no al servicio. Por defecto springdoc anuncia el
  host donde corre el servicio (`http://localhost:8081`), así que *Try it out* dispararía peticiones
  a un puerto distinto del que sirvió la página. Con el `server` fijado al gateway, probar un
  endpoint recorre el mismo camino que la aplicación real.
- **La agregación es del lado del servidor.** `/api-docs/{servicio}` es un controlador del gateway
  que recupera el documento con `WebClient`:

  ```java
  @GetMapping("/api-docs/{service}")
  public Mono<ResponseEntity<String>> document(@PathVariable String service) { ... }
  ```

  La alternativa —enrutar el tráfico del navegador hacia cada servicio— falla de dos maneras: exige
  CORS, y si la ruta cuelga de `/v3/api-docs/**` compite con los manejadores que springdoc registra
  ahí para sus propios grupos. Ese conflicto es sensible al orden de registro y se manifiesta como
  un `400 Bad Request` difícil de rastrear. Con el controlador, todo es del mismo origen y no hay
  ambigüedad. Si un servicio no responde, devuelve `503` con un mensaje legible.

Consecuencia: **el CORS se aplica sólo en el borde.** Los servicios no se consumen desde un
navegador, así que no llevan configuración de orígenes propia. Los puertos 8081-8083 siguen
publicados en desarrollo para abrir el Swagger individual, que es mismo origen.

## 4.10 Estilo de código

El código no lleva comentarios. Los nombres, los value objects y las funciones cortas son la
documentación del *qué*; el *porqué* está en este documento y en el README, donde se puede mantener
al día sin quedar obsoleto dentro de un fichero fuente.

---

# 5. Datos

Tres bases independientes. **Sin claves foráneas entre servicios**: la integridad entre agregados de
distintos servicios la sostiene el diseño, no el motor.

**`social_auth`**

```sql
users(id UUID PK, username VARCHAR(30) UNIQUE, password_hash VARCHAR(72),
      enabled BOOLEAN, created_at TIMESTAMPTZ, version BIGINT)
```

**`social_profile`**

```sql
profiles(user_id UUID PK, username, first_name, last_name, birth_date DATE,
         alias VARCHAR(20) UNIQUE, created_at, updated_at, version)
```

La edad no es columna: se deriva con `Period.between` en `Profile.age()`. Persistirla obligaría a un
proceso diario y garantizaría que algún día la columna mienta.

**`social_post`**

```sql
posts(id UUID PK, message VARCHAR(500), author_id UUID,
      author_username, author_alias,
      published_at TIMESTAMPTZ, like_count INTEGER CHECK (like_count >= 0), version)

post_likes(post_id UUID, user_id UUID, liked_at TIMESTAMPTZ,
           PRIMARY KEY (post_id, user_id))
```

`author_username` y `author_alias` son la copia del autor al publicar. `like_count` es un contador
desnormalizado —la verdad son las filas de `post_likes`— y existe porque el feed pagina: un `COUNT`
por publicación en cada página es el camino directo al N+1. La PK compuesta de `post_likes` **es** la
regla "un like por usuario y publicación".

## 5.1 Semillas

Flyway las aplica al arrancar cada servicio, con `ON CONFLICT DO NOTHING`, así que relanzar un
contenedor no rompe nada. Los mismos scripts están en `db/seed/` como entregable ejecutable a mano.

Seis usuarios, una publicación cada uno y likes cruzados. Los UUID son deterministas a propósito:
sin bus de eventos, es lo que alinea las semillas de las tres bases. En producción se sustituiría
por un evento `UserRegistered` publicado por `auth-service` con patrón outbox.

---

# 6. Verificación

No hay suite automatizada en la entrega. La comprobación es manual y estos son los caminos que se
recorrieron con el stack levantado:

**Backend, contra el gateway**

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"efrain.burton","password":"Panama2026!"}' | jq -r .accessToken)

curl -s http://localhost:8080/api/profiles/me -H "Authorization: Bearer $TOKEN" | jq
curl -s http://localhost:8080/api/posts       -H "Authorization: Bearer $TOKEN" | jq '.totalElements'
curl -s -X POST http://localhost:8080/api/posts -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"message":"Hola desde curl"}' | jq '.id'
curl -s -X POST http://localhost:8080/api/posts/<id>/likes -H "Authorization: Bearer $TOKEN" | jq
curl -s http://localhost:8080/api/posts   # sin token → 401 en problem+json
```

**Tiempo real** — con la web abierta y sesión iniciada, publicar o dar like desde otro usuario (o
desde `curl`) hace que el feed se actualice solo: la publicación entra la primera y el contador de
likes sube sin recargar. El indicador de la cabecera marca *En línea*.

**Swagger** — `http://localhost:8080/docs`, cambiar entre las tres definiciones en el desplegable,
**Authorize** con el token y ejecutar cualquier endpoint.

---

# 7. Qué haría con más tiempo

Por valor, no por esfuerzo:

1. **RS256 + JWKS** y refresh tokens con rotación y revocación. La única deuda que calificaría de
   riesgo real en producción.
2. **Batería de pruebas**: unitarias de dominio (sin Spring, milisegundos), de capa web con MockMvc
   usando la seguridad y el `ObjectMapper` reales, e integración con Testcontainers.
3. **Pipeline de CI** que ejecute esas pruebas, construya las imágenes y publique cobertura.
4. **Bus de eventos con outbox** (Kafka o RabbitMQ) para `UserRegistered` y `ProfileRenamed`.
   Elimina los UUID deterministas y permite refrescar la copia del autor sin acoplar servicios.
5. **Broker STOMP externo** para que el tiempo real sobreviva a más de una réplica.
6. **Rate limiting en el gateway** sobre `/api/auth/login` y bloqueo temporal tras N fallos; la
   auditoría de `LOGIN_FAILED` ya deja los datos.
7. **Paginación por cursor** en el feed: el `OFFSET` se degrada con volumen y produce saltos cuando
   llegan publicaciones nuevas mientras el usuario pagina —y ahora llegan solas.
8. **Trazado distribuido** exportando a OpenTelemetry. La correlación ya está; falta el backend de
   trazas.
9. **Pruebas de contrato** entre servicios y entre el core y los OpenAPI. Con microservicios los
   contratos se rompen en silencio.

---

# 8. Anexo: mapa del repositorio

```
.
├── backend/                    Maven multi-módulo (Java 21, Spring Boot 3.3)
│   ├── common-core/            JWT y catálogo de errores (sin servlet ni WebFlux)
│   ├── common-web/             Auto-configuración: seguridad, RFC 7807, correlación, auditoría
│   ├── auth-service/     :8081 Identidad y emisión de tokens          → social_auth
│   ├── profile-service/  :8082 Perfiles                               → social_profile
│   ├── post-service/     :8083 Publicaciones, likes y WebSocket       → social_post
│   └── api-gateway/      :8080 Enrutado, JWT en el borde, Swagger agregado
├── packages/core/              @pty/core, compartido por web y móvil
│   └── src/{api,domain,store,hooks}
├── apps/web/                   React + TypeScript + Vite
├── apps/mobile/                React Native (Expo)
├── db/init/                    Creación de las tres bases
├── db/seed/                    Scripts de usuarios predefinidos
├── docs/CONTRACTS.md           Contrato compartido: endpoints, JWT, errores, mensajes WS
└── docker-compose.yml          PostgreSQL + 4 servicios (+ perfil observability)
```

`docs/CONTRACTS.md` es la fuente de verdad que siguen a la vez el backend, la web y el móvil.
