# Ejecución y verificación local

## Uso diario en macOS desde VS Code, 21 de noviembre de 2026

El entorno vigente usa PostgreSQL 18 de Postgres.app en `127.0.0.1:5432`, con la base
existente `beront-bd2`, según `backend/.env`. El frontend usa `http://localhost:4322` y
su proxy apunta por defecto al backend en `http://127.0.0.1:5000`. Esta sección prevalece
sobre los registros históricos de Docker y otras bases que aparecen más abajo.

1. Abrir Postgres.app, seleccionar el servidor PostgreSQL 18 existente y pulsar **Start**
   si está detenido. No crear otra base ni volver a importar el catálogo para el uso diario.
2. En VS Code, abrir la carpeta `beront-project` mediante **Archivo → Abrir carpeta**.
3. Abrir **Terminal → Nueva terminal**, usando zsh. Desde la raíz del proyecto, iniciar
   el backend:

   ```sh
   cd backend
   uv run --locked beront run --host 127.0.0.1 --port 5000
   ```

4. Mantener esa terminal abierta y crear otra con el botón **+** del panel Terminal.
   Desde la raíz del proyecto, iniciar el frontend:

   ```sh
   cd frontend
   bun run dev --port 4322
   ```

5. Abrir `http://localhost:4322/es/`. El acceso administrativo está en
   `http://localhost:4322/es/admin/login`; el backend responde en
   `http://127.0.0.1:5000/health`.

Cada servidor mantiene ocupada su terminal mientras se ejecuta. `uv` usa el entorno
virtual del backend sin activarlo manualmente. `backend/.env` ya define
`FRONTEND_ORIGIN=http://localhost:4322`; usar ese mismo origen en el navegador.
Para detener frontend y backend, pulsar **Control+C** en cada terminal. PostgreSQL
se detiene desde Postgres.app con **Stop**. Los datos se conservan.

Si faltan dependencias, ejecutar `uv sync --locked` desde `backend/` y
`bun install --frozen-lockfile` desde `frontend/` antes de iniciar los servidores.

Según el apartado 17 de `AGENTS.md`, el propietario inicia los servicios del proyecto.
Si el agente detecta alguno detenido al retomar el trabajo, solo lo avisa e indica cuál
debe levantarse. Solo puede iniciar servidores para prototipos de `design/` y debe
detenerlos al aprobarse el prototipo o finalizar su revisión. Las pruebas que arrancan
servicios automáticamente las ejecuta el propietario; nunca usan su base de negocio.

## Validación para el VPS, 15 de noviembre de 2026

Preparación según «Despliegue en el VPS» de docs/ARCHITECTURE.md y la guía 02 de
`infra-vps-tecnomovil`. `deploy/deploy-dev` levanta las imágenes de producción con PostgreSQL 17:
`docker compose -f deploy/deploy-dev/compose.yml up -d --build`, migraciones con
`run --rm migrate` y carga inicial con `exec api beront ...`.

- Backend: 202 pruebas, cobertura 94 %; frontend: 31 unitarias, `astro check`, ESLint y Prettier.
- Imágenes: `app` 522 MB y `api` 405 MB; hadolint y Trivy sin hallazgos críticos.
- Carga de 30 s con 20 conexiones y direcciones distintas contra `/es/catalog/decants`:
  p95 entre 510 y 600 ms, 4 conexiones a la base como máximo, memoria estable entre cargas.
- Playwright (`bun run test:app`): fallos conocidos anteriores al despliegue, presentes también
  en el commit `26eea00` sin cambios. `application-images.spec.ts` desborda 2 px a 320 px en
  Chromium y WebKit; `application-motion.spec.ts` recibe `animation-name: none` en Firefox en
  varios anchos de forma intermitente. El propietario decidió corregirlos aparte; el flujo de
  GitHub Actions no ejecuta Playwright.

## Base local de Docker y semilla vigente, 14 de noviembre de 2026

`backend/.env` apunta a `beront-bd`, PostgreSQL de Docker en `127.0.0.1:5432`, tanto para
ejecución como para migraciones. El propietario solicita resetearla después de vaciar
`backend/var/uploads/` para cargar las imágenes reales de la semilla vigente. Se recrea el
esquema mediante las migraciones Alembic existentes hasta `de252c02c932` y se importa la semilla
canónica de 127 perfumes, 425 presentaciones y 133 fotos sin fondo, además de seis mensajes
del Home. Se conserva el administrador local con las mismas credenciales, sin sesiones;
los saldos empiezan en cero. Se restituyen los permisos de funciones de `beront_app`.

El restablecimiento conserva el contenedor, los roles y las conexiones de `.env`.
Los servidores del propietario no se reinician.
## Catálogo cargado y corrección del footer, 14 de noviembre de 2026

Después de que el propietario creara el administrador, se ejecutaron
`uv run --locked beront importar-catalogo` y `uv run --locked beront inicializar-home`.
La base Docker contiene 130 perfumes, 400 presentaciones y 132 fotografías importadas;
se crearon seis mensajes del Home, cinco activos. Los saldos nuevos permanecen en cero
y se conserva el perfil de solicitudes sin exigir stock. Las 132 URLs de imágenes se
verificaron con HTTP 200 y contenido WebP válido en el backend activo.

Se cargaron las fotografías originales disponibles en la semilla. Delina Eau de Parfum
no tiene fotografía en esa fuente. Los recortes Inkscape R02 históricos no están presentes
en este equipo y no se ejecutó su importación.

El espacio blanco bajo el footer procedía del padding del body para el menú flotante.
`global.css` centraliza esa reserva en `--main-menu-clearance` y la aplica dentro del
footer público; la administración conserva su reserva inferior. El menú sigue visible
y el contenido del footer queda por encima de él. Los servidores del propietario se conservan.

Verificación: 270 comprobaciones en Chromium, Firefox y WebKit, con Inicio, Decants y
Perfumes completos en 15 anchos de 320 a 2560 px y texto normal/ampliado. El footer termina
con el documento, sin desbordamiento horizontal ni contenido oculto por el menú; su manejo
por teclado conserva el foco. Se revisaron capturas de escritorio y móvil, además de confirmar
la corrección en el frontend habitual 4322. Prettier correcto. El frontend temporal y sus
capturas/registros se eliminan al terminar.

## Entorno Docker preparado el 14 de noviembre de 2026

Por solicitud del propietario se crea una instalación local nueva, independiente de las
bases históricas descritas más abajo. `backend/.env` y `frontend/.env` están configurados y
excluidos de Git; los secretos aleatorios permanecen únicamente en la configuración local.

| Servicio | Contenedor | Dirección local | Persistencia |
|---|---|---|---|
| PostgreSQL 18 | `beront-postgres` | `127.0.0.1:5432`, base `beront-bd` | Volumen `beront-postgres-data` |
| Mailpit SMTP | `beront-mailpit` | `127.0.0.1:1025` | Volumen `beront-mailpit-data` |
| Mailpit web | `beront-mailpit` | `http://localhost:8025` | Mismo volumen |

Las cuatro migraciones existentes se revisaron y aplicaron hasta `de252c02c932`;
`alembic check` no detectó diferencias con los modelos. `beront_migrator` es el propietario
del esquema y `beront_app` dispone de ejecución de funciones, sin superusuario, DDL ni acceso
directo a tablas. La base se prepara vacía: el administrador lo elige el propietario y el
catálogo se importa después mediante los comandos existentes.

Se conservan `CART_REQUIRES_STOCK=false`, `PUBLIC_CATALOG_ONLY=true` y
`PUBLIC_CART_ENABLED=true`. El origen autorizado es `http://localhost:4322` y el proxy usa
`http://127.0.0.1:5000`. Mailpit utiliza SMTP sin TLS ni autenticación, limitado a loopback,
con el remitente de captura `beront@localhost.test`; los mensajes se consultan en su web.

El contenedor que estaba activo, `deploy-dev-db-1`, se detuvo por solicitud expresa,
conservando sus datos. Los dos contenedores nuevos permanecen activos. Para iniciarlos
en otra sesión, con el motor Docker disponible:

```sh
docker start beront-postgres beront-mailpit
```

Desde la raíz del proyecto, en una terminal para el backend:

```sh
cd backend
uv run --locked beront run --host 127.0.0.1 --port 5000
```

Desde la raíz, en otra terminal para el frontend:

```sh
cd frontend
bun run dev --port 4322
```

Abrir `http://localhost:4322/es/`. Para detener estos servicios de infraestructura:

```sh
docker stop beront-postgres beront-mailpit
```

Se instalaron las dependencias con `uv sync --locked` y `bun install --frozen-lockfile`.
Bun se actualizó de 1.3.14 a la versión estable 1.4.4 para leer el formato actual de
`bun.lock`; ambos archivos de bloqueo se conservan. Python usa la versión 3.14 fijada.
Los registros anteriores de procesos, datos y credenciales corresponden a otros momentos.

Verificación de esta preparación: API pública HTTP 200, sesión sin autenticar HTTP 401,
restricciones del rol de ejecución confirmadas, SMTP `NOOP` 250 y web de Mailpit HTTP 200.
Home, Decants, Perfumes completos y el proxy de la API respondieron HTTP 200 mediante
servidores temporales propios, detenidos al terminar. No se enviaron correos ni se crearon
datos de negocio; los archivos de comprobación temporales se eliminaron.

## Auditoría y benchmark, 13 de noviembre de 2026

Resultados, correcciones y límites: [AUDITORIA.md](AUDITORIA.md).
Desde `backend/`, el benchmark carga la semilla en PostgreSQL y almacenamiento temporales:

```sh
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/latest/bin .venv/bin/python tests/integration/benchmark_catalog.py --output /tmp/beront-benchmark.json
```

Acepta `--iterations` entre 5 y 100; el valor predeterminado es 20. La ruta de PostgreSQL se
ajusta al equipo. No mide tráfico externo ni representa capacidad de producción.
El harness `tests/integration/frontend_browser.py` aísla también las trazas y el informe de
Playwright en su directorio temporal y los elimina al terminar. Para Playwright directo,
`BERONT_E2E_OUTPUT_DIR` permite elegir la salida; por defecto conserva `frontend/test-results`.

`frontend/package.json` fija `minimatch` 11.0.1 mediante override para corregir el aviso
GHSA-g3hv-75wg-m249 de las herramientas de desarrollo. `bun.lock` conserva la resolución
verificada por lint, tipos y build. No se añade una dependencia directa de la aplicación.

## Carrito por WhatsApp con disponibilidad abierta, 13 de noviembre de 2026

El WhatsApp comercial configurado por el propietario es `593939237376` (0939237376).
`backend/.env` usa `CART_REQUIRES_STOCK=false`; no se asignaron existencias ficticias. Para
restablecer la validación de saldo del catálogo y carrito, usar `true` y cargar nuevamente el
backend conforme a la regla 17 de AGENTS.md. Las marcas manuales de agotado siguen vigentes.
Con `false` los perfumes completos con 0 unidades se muestran en la tienda; con `true` se ocultan
(regla del 7 de diciembre de 2026, igual que en producción).
`frontend/.env.example` documenta `PUBLIC_CART_ENABLED=true`, independiente del menú limitado.
El diálogo permite cantidades, eliminación y resumen; WhatsApp requiere envío manual del cliente.
El checkout y los pedidos continúan validando inventario y permanecen fuera del menú público.
Activado tras autorización de reinicio del backend; `FRONTEND_ORIGIN=http://localhost:4322`
coincide con la URL habitual de Chrome. La cabecera del carrito permite abrirlo desde el Home.

Prueba integrada del perfil (base y servidores temporales; WhatsApp interceptado):
`BERONT_E2E_WHATSAPP_ONLY=true POSTGRES_BIN=/ruta/postgresql/bin .venv/bin/python tests/integration/frontend_browser.py`
desde `backend/`. El perfil habitual del mismo script mantiene la tienda completa.


## Requisitos

- Python 3.14, fijado en backend/.python-version.
- uv.
- PostgreSQL 18 y sus herramientas de línea de comandos.
- Bun.
- macOS (Apple Silicon), con zsh en la terminal integrada de VS Code.

## Dependencias

Desde backend/:

```sh
uv sync --locked
```

Desde frontend/:

```sh
bun install --frozen-lockfile
```

uv.lock y bun.lock contienen las versiones verificadas.
La configuración de Bun fija esbuild corregido mediante overrides para evitar
la vulnerabilidad de lectura local detectada en versiones anteriores de su servidor.

## Base de datos local

Estado del equipo, 1 de noviembre de 2026: `beront-bd` está en PostgreSQL local (127.0.0.1:5432),
migrada a la revisión única `0e7393567f81`, y `alembic check` no detecta diferencias con los
modelos. `DATABASE_URL` y `MIGRATION_DATABASE_URL` usan el rol `juanra` (superusuario local),
definido solo en `backend/.env`. Mientras se use ese rol, el aislamiento del rol de ejecución
(sin DDL ni acceso directo a tablas) descrito más abajo no se aplica. No repetir la preparación
manual siguiente en esta base existente. El siguiente paso es crear el administrador y ejecutar
la semilla.

Las funciones SQL están en `backend/bd/` (ver [backend/bd/README.md](../backend/bd/README.md)).

### Preparación manual para una instalación nueva

Usar una base dedicada a BÉRONT. No reutilizar tablas de otros proyectos.
Conectarse con psql como un administrador PostgreSQL que el propietario ya controle.

Crear los roles y asignar sus contraseñas de forma interactiva:

```sql
CREATE ROLE beront_migrator LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
\password beront_migrator
CREATE ROLE beront_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
\password beront_app
CREATE DATABASE "beront-bd" OWNER beront_migrator;
\connect beront-bd
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO beront_app;
```

No ejecutar CREATE DATABASE si `beront-bd` ya existe, como ocurre en el equipo del propietario.
Estos comandos describen la preparación de una base nueva y roles separados. Las tablas se crean
exclusivamente mediante Alembic; no escribir CREATE TABLE ni ALTER TABLE manuales.

## Variables

Copiar backend/.env.example a backend/.env y completar los valores localmente:

| Variable | Uso |
|---|---|
| APP_ENV | `local` en este equipo; `production` solo en el VPS. |
| SECRET_KEY | Secreto aleatorio de al menos 32 caracteres. |
| DATABASE_URL | PostgreSQL local, driver postgresql+psycopg y rol beront_app. |
| MIGRATION_DATABASE_URL | Misma base con el rol beront_migrator. |
| FRONTEND_ORIGIN | http://localhost:4322. |
| SMTP_HOST | Servidor SMTP local para recuperar códigos de pedido. Vacío desactiva la recuperación. |
| SMTP_PORT | Puerto del servidor SMTP; 25 si se omite. |
| SMTP_SECURITY | `none`, `starttls` o `ssl`; `none` si se omite. |
| SMTP_USERNAME / SMTP_PASSWORD | Credenciales opcionales; se definen juntas. |
| SMTP_SENDER | Correo remitente; obligatorio cuando existe SMTP_HOST. |

`DATABASE_URL` la usa Flask para leer y modificar los datos de la aplicación.
`MIGRATION_DATABASE_URL` la usa Alembic para crear y modificar el esquema mediante
migraciones. No representan dos bases: ambas deben apuntar a la misma base y pueden
usar usuarios diferentes para separar permisos de ejecución y migración.

El 1 de noviembre de 2026 ambas conexiones se configuraron con el rol `juanra`, por indicación del
propietario. Para restablecer la separación de permisos, crear un rol de ejecución sin superusuario,
conceder las funciones como se indica más abajo y asignarlo a `DATABASE_URL`. Las credenciales se
guardan solo en `backend/.env`.

WhatsApp se omite del `.env` y de su plantilla por solicitud del propietario.
El código ya no lee `WHATSAPP_NUMBER`, aunque exista en el entorno del proceso.
El teléfono se registra mediante `PUT /api/v1/admin/settings` y se consulta desde PostgreSQL.
Mientras falte, el catálogo y la cotización del carrito funcionan con el enlace deshabilitado;
crear un pedido para pago por WhatsApp exige configurar el número.

Las contraseñas con caracteres reservados deben codificarse al incluirlas en una URL.
No compartir .env ni copiar sus valores a documentación o registros.
El secreto no tiene un valor predeterminado.

## Migraciones y administrador

Todos los comandos de administración usan `uv run beront <comando>` desde `backend/`;
`uv run beront --help` los lista (`migrate`, `createsuperuser`, `reset-password`,
`importar-catalogo`, `importar-recortes`, `inicializar-home`, `run`, `routes`, `shell`). Leen `backend/.env` automáticamente.

Desde backend/:

```sh
uv run beront migrate
uv run alembic check
uv run beront createsuperuser
```

El comando solicita usuario y contraseña oculta de 14..128 caracteres.
Un segundo administrador se rechaza también por restricción de PostgreSQL.
`create-admin NOMBRE_DE_USUARIO` se conserva como alias con el mismo límite.

Con un rol de ejecución restringido, después de migrar conceder ejecución de funciones
al usuario de la aplicación, con psql y el rol propietario. Repetir el GRANT de funciones
después de nuevas migraciones. Con `juanra` en `DATABASE_URL` no es necesario.

El ejemplo siguiente usa un rol de ejemplo; sustituirlo por el rol elegido para `DATABASE_URL`.

```sql
REVOKE ALL ON TABLE alembic_version FROM beront_app;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM beront_app;
GRANT USAGE ON SCHEMA beront_api TO beront_app;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA beront_api TO beront_app;
```

Para recuperar acceso localmente:

```sh
uv run beront reset-password NOMBRE_DE_USUARIO
```

Esto solicita una contraseña nueva y revoca todas las sesiones del administrador.
No existe registro público ni recuperación por correo.

## Semilla canónica del catálogo final

Desde `backend/`, verificar sin acceder a la base:

```sh
uv run beront importar-catalogo --solo-validar
```

Después de migrar y crear el administrador, importar:

```sh
uv run beront importar-catalogo
```

La fuente canónica está en `backend/semillas/catalogo/`: 127 perfumes, 425 presentaciones,
43 marcas y 133 archivos. Reproduce los nombres y las imágenes del catálogo final de Decants
aprobado el 14 de noviembre de 2026, con 127 fotos principales y seis adicionales.
Las categorías, públicos y tamaños se leen del JSON;
no son listas de negocio en el código de ejecución. Se publican los perfumes
importados con saldo cero y fotografías vinculadas mediante URLs `/media/` persistidas.
Las 133 fotos incluyen transparencia; Delina Eau de Parfum ya tiene su foto vigente.
Se conservan las 400 presentaciones de decant y 25 de completos, incluidas nueve desactivadas.

La importación se puede repetir. Omite perfumes con el mismo UUID y conserva sus
precios, publicación, fotografías y existencias editados. Reutiliza definiciones por
slug o tipo/volumen y marcas por nombre normalizado. No fuerza la reactivación de
configuraciones desactivadas por el administrador. Un conflicto no se sobreescribe:
se corrige en el catálogo antes de repetir. Cada perfume nuevo se guarda en una
transacción; el proceso puede retomarse tras una interrupción.

La misma semilla instala estados y transiciones iniciales editables y los términos y WhatsApp
ya configurados por el propietario. No incluye cuentas bancarias ni tarifas. Antes de probar checkout, el propietario
debe registrar contacto, provincias continentales, ciudades con sus tarifas y cuentas reales.
No se incorporó una API de Servientrega ni una integración de correo; guía y seguimiento
se registran manualmente y las recuperaciones se atienden por los contactos del pedido.

`catalogo.json` versión 2 y `imagenes/` son suficientes para reproducir el catálogo en otra
instalación. Antes de importar se verifican SHA-256, bytes, dimensiones, transparencia y
correspondencia exacta de archivos. Las fotos son copias de los WebP finales, sin redimensionar
ni cambiar calidad; el almacenamiento existente conserva sus bytes al importarlas en
`backend/var/uploads/`. Las URL `/media/` se generan en cada instalación. La carpeta de semilla
debe incluirse completa al compartir el repositorio. No depende de `design/` ni de la base anterior.

## Recortes aprobados Inkscape R02 (antecedente sustituido)

La semilla v2 ya contiene las fotos sin fondo del catálogo final. No ejecutar
`importar-recortes` al preparar una instalación nueva: su manifiesto R02 corresponde a la
semilla antigua y el adaptador rechaza reemplazar la semilla vigente. Los maestros de diseño
se conservan como material histórico y editable.

La validación comprueba archivos, huellas y vínculos sin escribir. La importación es atómica e
idempotente: conserva los originales en biblioteca, posiciones y textos alternativos; no modifica
precios ni existencias. Un vínculo original editado requiere revisión, no se sobrescribe.
Los PNG se mantienen como maestros en diseño y se sirven como WebP RGBA sin pérdida mediante
el contrato de medios existente. No hay migraciones ni dependencias nuevas.

Aplicado originalmente el 8 de noviembre: 132 recortes, 129 perfumes y 135 vínculos. Delina
carecía de original en esa revisión. Estos conteos no describen la semilla v2. Aplicación disponible en
`http://localhost:4322/es/catalog/full-bottles` y `/es/catalog/decants`; API en `127.0.0.1:5000`.
Las fotografías importadas se sirven correctamente. El 9 de noviembre el propietario autorizó
reiniciar solo el backend para activar el Home; la preservación de alfa para futuras subidas
también está cargada. El frontend 4322 conserva su proceso.

## Home y mensajes destacados

La navegación pública está temporalmente en modo catálogo: Inicio, Decants y Perfumes
completos. `PUBLIC_CATALOG_ONLY` es `true` por defecto; se documenta en `frontend/.env.example`
y se resuelve en `features/catalog/storefront.ts`. Para recuperar posteriormente la interfaz
completa se configura `PUBLIC_CATALOG_ONLY=false` al iniciar o compilar el frontend.
No se borran datos ni funciones. El panel sigue accesible por `/es/admin/login`, con los
permisos habituales; no se anuncia en los menús públicos. Idioma y accesibilidad siguen
en la cabecera. Las rutas directas existentes se conservan: este modo oculta accesos y
acciones de compra, no sustituye la autorización del backend.

Después de migrar, importar el catálogo y aplicar los recortes R02:

```sh
uv run beront inicializar-home
```

Instala seis mensajes aprobados y sus fotografías actuales del catálogo; cinco están activos y
la promoción de ejemplo está desactivada. No reemplaza mensajes existentes ni modifica precios
o existencias. Puede repetirse. La portada real está en `http://localhost:4322/es/` y `/en/`.

Editar desde Administración → Configuración → Inicio y mensajes. Permite textos ES/EN, hasta tres
imágenes de biblioteca, enlaces internos, orden, estado y fechas. Las fechas se introducen en la
hora del dispositivo, se guardan en UTC y se aplican desde el backend. Desactivar conserva el
registro. La biblioteca impide eliminar imágenes vinculadas al Home, incluso en un borrador.

En los mensajes iniciales `welcome`, `decants` y `full-bottles`, la portada calcula las fotos
automáticamente: un árabe, un diseñador y un nicho del catálogo público, con su foto principal
vigente. La selección permanece durante el día y se renueva al abrir o recargar después de
medianoche de Ecuador (`America/Guayaquil`), sin tarea programada. Las imágenes guardadas en
estos tres mensajes se conservan en administración; la portada muestra la selección diaria.
Los mensajes personalizados siguen usando sus imágenes configuradas. Si falta una categoría
con foto, se muestra el símbolo alternativo existente.

API pública: `GET /api/v1/home/messages`, solo activos y vigentes. Administración protegida:
`GET/POST /api/v1/admin/home/messages` y `PUT /api/v1/admin/home/messages/{id}`. Exige sesión,
permiso `commerce:write`, CSRF en cambios y versión al editar. Solo admite fotos de producto;
los comprobantes permanecen privados. Las cifras de la portada proceden del catálogo público.

## Arrancar la API

Desde backend/:

```sh
uv run --locked beront run --host 127.0.0.1 --port 5000
```

Mantener FLASK_DEBUG desactivado.
La API escucha en http://127.0.0.1:5000 .
La configuración y las conexiones son exclusivamente locales.

Comprobaciones públicas:

```sh
curl --fail --silent --show-error http://127.0.0.1:5000/api/v1/catalog/facets
curl --fail --silent --show-error http://127.0.0.1:5000/api/v1/catalog/products
```

El catálogo estará vacío hasta que el administrador cree y publique productos.
Crear el perfume, añadir presentaciones y después publicarlo.
Registrar existencias mediante los ajustes de inventario.

## Autenticación y contratos

1. GET /api/v1/auth/csrf inicia una cookie y devuelve data.csrf_token.
2. POST /api/v1/auth/login envía username/password en JSON,
   conserva la cookie y añade X-CSRFToken.
3. La respuesta renueva la sesión y entrega un csrf_token nuevo.
4. Reutilizar ese token y la cookie en operaciones administrativas.
5. GET /api/v1/auth/session devuelve usuario, rol y permisos.
6. POST /api/v1/auth/logout requiere cookie y CSRF.

Las ediciones requieren version. Un conflicto 409 exige recargar el registro.
Un ajuste requiere kind, target_id, delta como cadena decimal, version, reason y
operation_id UUID. Reintentar exactamente la misma operación conserva operation_id.
Una operación nueva utiliza otro UUID.

Antes de crear una marca, configurar una categoría y enviar su `category_id`.
Cada marca pertenece a una sola categoría; los perfumes heredan esa categoría.
Configurar también públicos y presentaciones antes de asignarlos a perfumes.

API de configuración protegida: `GET/POST /api/v1/admin/catalog-options/{resource}`
y `PATCH /api/v1/admin/catalog-options/{resource}/{id}`. Los recursos permitidos son
`categories`, `audiences` y `presentations`. Las definiciones tienen `name_es`,
`name_en`, `active` y `version`; categorías/públicos tienen `slug` y las presentaciones
`kind` y `volume_ml`. El tipo técnico distingue saldo en ml y unidades; los volúmenes
y etiquetas comerciales los registra el administrador.

Se admite cualquier volumen positivo de hasta dos decimales previamente configurado.
No cambiar tipo/volumen ni slug por PATCH; editar nombres o desactivar y crear otra
definición. Una presentación usada por perfumes publicados debe retirarse de ellos
antes de desactivar la definición global. No se elimina el historial.

Biblioteca protegida: `GET/POST /api/v1/admin/media`, `PATCH/DELETE
/api/v1/admin/media/{id}`. Para reutilizar una fotografía, enviar `asset_id`,
`position`, `alt_es` y `alt_en` como JSON al endpoint de imágenes del perfume.
Desvincularla no borra el archivo de la biblioteca.

El resumen del carrito se obtiene con POST /api/v1/cart/quote:

```json
{
  "locale": "es",
  "items": [
    {"variant_id": "UUID_DE_LA_PRESENTACION", "quantity": 1}
  ]
}
```

El UUID indicado es un marcador; usar un identificador existente.
No enviar precios o totales. El servidor devuelve importes decimales como cadenas.
Si no hay teléfono configurado, data.whatsapp_url es null y
data.configuration_error es WHATSAPP_NOT_CONFIGURED.
Cotizar no modifica inventario.

## Checkout y pedidos

`GET /api/v1/checkout/options` devuelve contacto/términos y destinos/bancos activos.
`POST /api/v1/checkout/quote` recibe `items`, `locale` y `city_id`; devuelve importes,
términos, bancos y `quote_token` firmado. No guardar el token en registros ni alterarlo.

`POST /api/v1/orders` requiere CSRF, `operation_id` UUID estable para reintentos,
`quote_token`, la misma selección/destino/idioma, `customer` con cédula, nombres,
apellidos, teléfono y correo, dirección opcional, método y aceptación de términos.
Para WhatsApp, JSON con `bank_id: null`; para transferencia, `multipart/form-data`
con `payload` JSON, `bank_id` de la cotización y `file` con la fotografía obligatoria.

Una transferencia conserva la cotización firmada aunque cambien las condiciones
antes de subir el comprobante. No se confirma el pago por subirlo. El propietario
lo aprueba en `/api/v1/admin/orders/{id}/approve-payment` con versión y estado destino.
El resultado distingue `confirmed`, `already_confirmed` y `stock_issue`; no tratar
cualquier respuesta 200 como venta confirmada sin revisar el resultado y el pedido.

El seguimiento usa `POST /api/v1/orders/track` con `code`. La recuperación utiliza
`POST /api/v1/orders/recovery` con cédula y CSRF; siempre responde sin revelar pedidos y envía
los códigos al correo registrado de cada pedido mediante el SMTP configurado. Tras una solicitud,
la misma cédula y la misma dirección esperan 10 minutos (429 `RECOVERY_COOLDOWN`). Sin SMTP
configurado responde 503 `RECOVERY_UNAVAILABLE`. El administrador no atiende solicitudes.
Para probar localmente se puede usar un servidor SMTP de captura en 127.0.0.1.

La cancelación de pedidos sin venta confirmada no modifica saldos. Las devoluciones
y reembolsos de ventas confirmadas no se implementaron en esta etapa.

## Arrancar el frontend

Desde frontend/:

```sh
bun run dev --port 4322
```

Abrir http://localhost:4322/es/ . El acceso administrativo está en
http://localhost:4322/es/admin/login . El origen utilizado debe coincidir
con FRONTEND_ORIGIN del backend para las operaciones protegidas por CSRF.

El frontend funciona con Astro SSR y Bun, y envía /api/ y /media/ al backend local.
BACKEND_URL puede definirse en frontend/.env; el valor predeterminado es
http://127.0.0.1:5000. No se necesitan credenciales de PostgreSQL en el frontend.
SITE_HOSTS (dominios públicos separados por comas) y TRUST_PROXY quedan vacíos o en `false`
en local; en el VPS se definen según «Despliegue en el VPS» de docs/ARCHITECTURE.md.
Si Flask no está disponible, las vistas conservan la navegación y muestran un error controlado.
La barra interna de desarrollo de Astro está desactivada.

## Pruebas del backend

Desde backend/:

```sh
uv run ruff check src tests
uv run ruff format --check src tests
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/18/bin uv run --locked pytest --cov=beront --cov-report=term-missing
```

Las pruebas de integración:
- Inician un PostgreSQL temporal autenticado en un puerto local disponible.
- Crean bases con nombres beront_test_ y roles limitados al clúster temporal.
- Aplican Alembic sobre cada base, sin create_all.
- Verifican que el rol runtime no tenga permisos DDL.
- Eliminan sus bases y detienen el clúster al terminar.
- No usan DATABASE_URL ni la base comercial.

POSTGRES_BIN permite indicar la carpeta que contiene initdb y pg_ctl.
En macOS con Postgres.app, usar `/Applications/Postgres.app/Contents/Versions/18/bin`.
El propietario ejecuta las pruebas de integración porque inician PostgreSQL local;
el agente no puede arrancar esos servicios, según el apartado 17 de `AGENTS.md`.

Para nuevos cambios del esquema, modificar primero los modelos y ejecutar:

```sh
uv run alembic revision --autogenerate -m "descripcion tecnica"
```

Revisar el archivo completo antes de aplicar la migración.
No modificar revisiones que ya se hayan aplicado.

## Pruebas visuales y herramientas frontend

Desde frontend/:

```sh
bun x --bun playwright install chromium firefox webkit
bun run check
bun run lint
bun run format
bun run build
bun run test
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/18/bin bun run test:app
```

bun run test verifica el carrito persistente, la vista previa decimal exacta de inventario,
el JSON incrustado y los límites, rutas y cookies del proxy.

bun run test:app ejecuta backend/tests/integration/frontend_browser.py. Este proceso
inicia Flask, PostgreSQL y Astro en puertos temporales, crea una cuenta de prueba aleatoria
solo en esa base y comprueba la aplicación en Chromium, Firefox y WebKit. Verifica
creación y publicación de productos, fotografías, inventario, ambos tipos de presentación,
carrito sin reservas, idiomas, agotados, cierre de sesión, CSRF, límites y responsividad.
El informe se guarda en frontend/test-results/application-report.json.
Los procesos y datos temporales se eliminan al finalizar. El servidor normal del frontend
y la base comercial permanecen separados de estas pruebas.
Los navegadores se ejecutan de uno en uno (comparten la base temporal) y el servidor de Astro de
las pruebas se inicia con `--ignore-lock`, por lo que no interfiere con un `bun run dev` abierto.

BUN_BIN permite indicar el ejecutable de Bun si no está disponible en PATH.
Los plugins Astro de ESLint y Prettier están fijados a versiones compatibles con Astro 7.

## Auditorías

Desde backend/: uv run pip-audit --local --progress-spinner off.
Desde frontend/: bun audit.

El paquete local beront no está publicado en PyPI y se excluye de la consulta
de avisos de paquetes públicos. Su código se verifica mediante las pruebas y revisión local.
