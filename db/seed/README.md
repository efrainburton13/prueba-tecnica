# Datos semilla — usuarios predefinidos

El enunciado pide, como entregable independiente, un *"script para la base de datos con
usuarios predefinidos"*. Eso es lo que hay en este directorio.

## Importante: en la ejecución normal no hay que lanzar nada

Estos ficheros **no** los ejecuta `docker compose`. Cada servicio lleva sus propias
migraciones de Flyway empaquetadas en el jar y las aplica solo al arrancar:

| Servicio | Migraciones | Base de datos |
|---|---|---|
| `auth-service` | `backend/auth-service/src/main/resources/db/migration/` | `social_auth` |
| `profile-service` | `backend/profile-service/src/main/resources/db/migration/` | `social_profile` |
| `post-service` | `backend/post-service/src/main/resources/db/migration/` | `social_post` |

`V1__schema.sql` crea las tablas y `V2__seed_*.sql` inserta los datos. Con
`docker compose up` los cinco usuarios ya están cargados cuando el healthcheck pasa a
`healthy`; no hay ningún paso manual.

Lo único que sí se ejecuta automáticamente es `db/init/01-create-databases.sql`, que
crea las **tres bases vacías** en el primer arranque del contenedor de PostgreSQL
(montado en `/docker-entrypoint-initdb.d`).

## Qué son entonces estos ficheros

Copias consolidadas y ejecutables a mano de las semillas reales, por si hace falta
repoblar una base sin reconstruir contenedores (una demo en la que alguien borró filas,
una base restaurada de un backup, un PostgreSQL local sin Docker):

| Fichero | Base | Contenido |
|---|---|---|
| `01-auth-users.sql` | `social_auth` | 5 usuarios con hash BCrypt de la contraseña |
| `02-profiles.sql` | `social_profile` | 5 perfiles (nombres, apellidos, fecha de nacimiento, alias) |
| `03-posts-and-likes.sql` | `social_post` | 5 publicaciones (una por usuario) + likes cruzados |

El contenido SQL es idéntico al de las migraciones. **La fuente de verdad es la migración
de Flyway**: si se cambia una, hay que cambiar la copia de aquí (y al revés). Duplicar
tiene ese coste; se acepta porque el entregable lo exige y porque un fichero suelto es
mucho más fácil de revisar que un jar.

## Cómo ejecutarlos a mano

El orden importa poco (no hay claves foráneas entre bases), pero conviene respetarlo por
coherencia. Requieren que el esquema exista ya — es decir, que los servicios hayan
arrancado al menos una vez y Flyway haya aplicado `V1__schema.sql`.

```bash
# Con los contenedores levantados (psql dentro del contenedor de postgres)
docker compose exec -T postgres psql -U social -d social_auth    < db/seed/01-auth-users.sql
docker compose exec -T postgres psql -U social -d social_profile < db/seed/02-profiles.sql
docker compose exec -T postgres psql -U social -d social_post    < db/seed/03-posts-and-likes.sql

# O contra el puerto publicado, si hay psql en la máquina (contraseña: social)
psql -h localhost -p 5432 -U social -d social_auth -f db/seed/01-auth-users.sql
```

Los tres son **idempotentes** (`ON CONFLICT DO NOTHING`): relanzarlos no duplica filas ni
falla. `03-posts-and-likes.sql` recalcula además `like_count` a partir de `post_likes`, de
forma que el contador nunca queda desincronizado de la verdad.

## Los usuarios

Contraseña para los cinco: `Password123!`

| # | userId | username | alias |
|---|---|---|---|
| 1 | `00000000-0000-0000-0000-000000000001` | `ana.torres` | `anitat` |
| 2 | `00000000-0000-0000-0000-000000000002` | `carlos.mendez` | `charlie` |
| 3 | `00000000-0000-0000-0000-000000000003` | `lucia.rivera` | `lu_rivera` |
| 4 | `00000000-0000-0000-0000-000000000004` | `diego.santos` | `dsantos` |
| 5 | `00000000-0000-0000-0000-000000000005` | `maria.gomez` | `mgomez` |

Los UUID son deterministas **a propósito**. Sin bus de eventos en este alcance, es lo que
mantiene alineadas las tres semillas: el mismo `userId` identifica a la persona en
`social_auth`, `social_profile` y `social_post`. Ver `docs/CONTRACTS.md` §6.

La contraseña está versionada como hash BCrypt (coste 10), no en claro. Es una credencial
de demo y sólo sirve para estos datos de desarrollo; en producción no existiría ningún
usuario semilla con contraseña conocida.
