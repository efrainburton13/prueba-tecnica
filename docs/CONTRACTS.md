# Contratos compartidos — PTY

> Fuente de verdad para todos los servicios y clientes. Cualquier cambio aquí es un cambio *breaking*.

## 1. Topología

| Componente | Puerto | Base de datos | Responsabilidad |
|---|---|---|---|
| `api-gateway` | 8080 | — | Enrutado, validación de JWT en el borde, CORS, agregación de Swagger, proxy WebSocket |
| `auth-service` | 8081 | `social_auth` | Identidad y credenciales. Emite JWT. |
| `profile-service` | 8082 | `social_profile` | Perfil (nombres, apellidos, fecha de nacimiento, alias) |
| `post-service` | 8083 | `social_post` | Publicaciones, likes, difusión en tiempo real (STOMP) |
| `postgres` | 5432 | — | Una instancia, **una base de datos por servicio** |

Todo el tráfico del cliente pasa por el gateway (`http://localhost:8080`). Los servicios
no se exponen al navegador en producción; en `docker-compose` se publican sus puertos
únicamente para poder abrir el Swagger UI individual de cada uno.

## 2. JWT

- Algoritmo `HS256`, secreto compartido vía variable de entorno `JWT_SECRET` (mín. 32 bytes).
- Emisor: `pty-auth`. Audiencia: `pty-social`.
- TTL access token: 3600 s (configurable con `JWT_EXPIRATION_SECONDS`).

```json
{
  "sub": "00000000-0000-0000-0000-000000000001",
  "username": "ana.torres",
  "iss": "pty-auth",
  "aud": "pty-social",
  "jti": "b1c2…",
  "iat": 1770000000,
  "exp": 1770003600
}
```

El gateway **y** cada servicio validan el token (defensa en profundidad). El servicio
downstream nunca confía en cabeceras inyectadas por el gateway para la identidad; la
deriva del `sub` del token que él mismo valida.

## 3. Errores — RFC 7807 (`application/problem+json`)

```json
{
  "type": "https://pty.social/errors/validation",
  "title": "Solicitud inválida",
  "status": 400,
  "detail": "El mensaje no puede estar vacío",
  "instance": "/api/posts",
  "traceId": "0af7651916cd43dd8448eb211c80319c",
  "errors": [{ "field": "message", "message": "no debe estar vacío" }]
}
```

Códigos usados: `400` validación, `401` sin token o token inválido, `403` sin permiso,
`404` recurso inexistente, `409` conflicto de dominio, `422` regla de negocio violada,
`500` error inesperado (nunca expone el stack trace).

## 4. Endpoints

Prefijo público: `http://localhost:8080`

### auth-service

| Método | Ruta | Auth | Cuerpo | Respuesta |
|---|---|---|---|---|
| POST | `/api/auth/login` | público | `{ "username": "ana.torres", "password": "Password123!" }` | `200 { accessToken, tokenType: "Bearer", expiresIn, user: { id, username } }` |
| GET | `/api/auth/me` | Bearer | — | `200 { id, username, createdAt }` |

`401` con `type=https://pty.social/errors/invalid-credentials` cuando usuario o clave no coinciden
(mismo mensaje para ambos casos, para no filtrar existencia de cuentas).

### profile-service

| Método | Ruta | Auth | Respuesta |
|---|---|---|---|
| GET | `/api/profiles/me` | Bearer | `200 Profile` |
| GET | `/api/profiles/{userId}` | Bearer | `200 Profile` / `404` |

```ts
type Profile = {
  userId: string;      // uuid
  username: string;
  firstName: string;   // "Nombres"
  lastName: string;    // "Apellidos"
  birthDate: string;   // ISO-8601 date, "1994-03-21"
  alias: string;
  age: number;         // derivado en el dominio, no persistido
}
```

### post-service

| Método | Ruta | Auth | Cuerpo | Respuesta |
|---|---|---|---|---|
| GET | `/api/posts?page=0&size=20&scope=others` | Bearer | — | `200 Page<Post>` |
| POST | `/api/posts` | Bearer | `{ "message": "…" }` | `201 Post` |
| GET | `/api/posts/{id}` | Bearer | — | `200 Post` |
| POST | `/api/posts/{id}/likes` | Bearer | — | `200 LikeResult` (idempotente) |
| DELETE | `/api/posts/{id}/likes` | Bearer | — | `200 LikeResult` (idempotente) |

`scope`: `others` (publicaciones de los demás usuarios) o `all` (incluye las propias).
Si se omite, el servicio asume `others`. **Las aplicaciones piden siempre `all`**: en una red
social el autor espera ver su propia publicación en cuanto la escribe.

```ts
type Post = {
  id: string;              // uuid
  message: string;         // 1..500
  authorId: string;        // uuid
  authorUsername: string;  // snapshot al crear
  authorAlias: string;     // snapshot al crear (fallback: authorUsername)
  publishedAt: string;     // ISO-8601 instant, asignado por el servidor
  likeCount: number;
  likedByMe: boolean;
}

type Page<T> = {
  content: T[]; page: number; size: number; totalElements: number; totalPages: number; last: boolean;
}

type LikeResult = { postId: string; likeCount: number; likedByMe: boolean }
```

## 5. WebSocket (STOMP sobre WebSocket nativo)

- Endpoint: `ws://localhost:8080/ws` (proxied a `post-service:8083/ws`). **Sin SockJS**:
  el cliente usa `WebSocket` nativo para que el mismo código funcione en React Native.
- Handshake autenticado: `?access_token=<jwt>` en la query string (React Native no
  permite cabeceras personalizadas en el handshake WS) **o** cabecera STOMP `Authorization`
  en el frame `CONNECT`. El servidor acepta ambas.
- Topic de solo lectura: `/topic/posts.likes`

Mensaje emitido en cada like/unlike:

```json
{ "type": "LIKE_CHANGED", "postId": "…", "likeCount": 12, "actorId": "…", "liked": true, "at": "2026-08-08T14:03:11Z" }
```

Topic adicional: `/topic/posts` con `{ "type": "POST_CREATED", "post": Post }` para que el
feed se actualice sin recargar.

## 6. Datos semilla (IDs deterministas)

Seis usuarios, una publicación cada uno.

| # | userId | username | alias | contraseña |
|---|---|---|---|---|
| 1 | `00000000-0000-0000-0000-000000000001` | `ana.torres` | `anitat` | `Password123!` |
| 2 | `00000000-0000-0000-0000-000000000002` | `carlos.mendez` | `charlie` | `Password123!` |
| 3 | `00000000-0000-0000-0000-000000000003` | `lucia.rivera` | `lu_rivera` | `Password123!` |
| 4 | `00000000-0000-0000-0000-000000000004` | `diego.santos` | `dsantos` | `Password123!` |
| 5 | `00000000-0000-0000-0000-000000000005` | `maria.gomez` | `mgomez` | `Password123!` |
| 6 | `00000000-0000-0000-0000-000000000006` | `efrain.burton` | `eburton` | `Panama2026!` |

Los IDs son deterministas **a propósito**: sin bus de eventos en este alcance, es lo que
mantiene alineadas las semillas de las tres bases de datos. Ver el trade-off en el README.
