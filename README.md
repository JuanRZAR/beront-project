# BÉRONT

Catálogo de decants y perfumes completos para Ecuador continental. Español e inglés, precios en
USD, pedidos persistentes con pago por transferencia revisada manualmente o coordinado por WhatsApp.

## Estado

Home integrado el 9 de noviembre de 2026 con carrusel informativo, recortes sin fondo, cinta de
marcas y accesos rápidos. Los mensajes se administran en Configuración → Inicio y mensajes.
La semilla vigente contiene los 127 perfumes del catálogo final de Decants y sus 133 fotos
WebP sin fondo, con los nombres, precios y presentaciones actuales. Incluye las imágenes
necesarias para una instalación nueva; no requiere recursos de `design/` ni una base previa.
El esquema está migrado a `de252c02c932`. Estado y verificaciones en
[docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md); auditoría previa en [docs/AUDITORIA.md](docs/AUDITORIA.md).

## Documentación

- [Memoria del proyecto y registro de cambios](project_memory.md).
- [Arquitectura aprobada](docs/ARCHITECTURE.md).
- [Preparación y comandos locales](docs/LOCAL.md).
- [Auditoría y estado](docs/AUDITORIA.md) e [implementación](docs/IMPLEMENTATION.md).
- [Registro de aprobación visual](docs/DESIGN_APPROVALS.md).
- [Funciones SQL](backend/bd/README.md).
- [Reglas de trabajo](AGENTS.md).

## Puesta en marcha

En macOS, iniciar el servidor existente desde Postgres.app. La configuración local
vigente usa `beront-bd2` en `127.0.0.1:5432`; conserva el administrador y los datos.
En VS Code, abrir dos terminales desde la raíz del proyecto.

Backend, en la primera terminal:

```sh
cd backend
uv run --locked beront run --host 127.0.0.1 --port 5000
```

Frontend, en la segunda terminal:

```sh
cd frontend
bun run dev --port 4322
```

Abrir http://localhost:4322/es/ . `FRONTEND_ORIGIN` en `backend/.env` debe coincidir
con ese origen. El acceso administrativo está en `/es/admin/login`.
Para detener cada servidor, pulsar Control+C en su terminal.
Guía completa: [uso diario en VS Code](docs/LOCAL.md#uso-diario-en-macos-desde-vs-code-21-de-noviembre-de-2026).

El propietario inicia los servicios del proyecto. El agente solo puede levantar servidores
para prototipos de `design/` y los detiene cuando se aprueben o finalice su revisión.
Si detecta un servicio necesario detenido, solo avisa al propietario para que lo levante.

Para una instalación nueva, preparar `backend/.env` y una base dedicada según
[docs/LOCAL.md](docs/LOCAL.md). Desde `backend/`:

```sh
uv sync --locked
uv run beront migrate
uv run beront createsuperuser
uv run beront importar-catalogo
uv run beront inicializar-home
```

Desde `frontend/`:

```sh
bun install --frozen-lockfile
```

La instalación local existente no necesita repetir la creación del administrador ni
la importación del catálogo al iniciar el proyecto.

`backend/semillas/catalogo/catalogo.json` es la fuente canónica de nombres e imágenes de la
semilla. `imagenes/` contiene los 133 archivos exactos del catálogo aprobado; la importación
comprueba sus huellas SHA-256, dimensiones y transparencia. Los nombres de archivo servidos
en `/media/` se generan en cada instalación, conservando el contenido de las imágenes.

## Verificación

```sh
# backend/
uv run ruff check src tests semillas
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/18/bin uv run --locked pytest --cov=beront

# frontend/
bun run check
bun run lint
bun run test
bun run build
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/18/bin bun run test:app
```

`test:app` usa Flask y PostgreSQL temporales y no modifica la base comercial.
Las pruebas que arrancan servidores las ejecuta el propietario, conforme a `AGENTS.md`.
