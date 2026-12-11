# Ruleta de premios — 11 de diciembre de 2026

Estado: corregido y verificado en local. Detalle de los cambios, los fallos AUD-17 a AUD-39, sus
correcciones y la verificación por dispositivo en [REPORTE_RULETA.md](REPORTE_RULETA.md).

# Perfumes completos ocultos en producción — 7 de diciembre de 2026

Estado: corregido y verificado en local con base y servidores temporales; la comprobación del
catálogo usó la API del backend del propietario solo en lectura.

| ID | Gravedad | Fallo | Corrección y evidencia |
|---|---|---|---|
| AUD-16 | Alta | Tras integrar R05, producción (`CART_REQUIRES_STOCK=false`) dejó de mostrar los perfumes completos sin unidades: `_hidden_bottles` los ocultaba sin consultar la variable. En local la API pública listaba 1 perfume completo frente a 128 con decants. La regla de ARCHITECTURE contradecía la de `CART_REQUIRES_STOCK`. | `CatalogQueryFacade._hidden_bottles` usa `require_stock`: con `false` solo oculta las marcadas agotadas. `GET /admin/inventory/products` devuelve `meta.store_requires_stock` y el panel condiciona sus avisos. Pruebas `test_full_bottle_visibility_follows_cart_requires_stock` y `test_inventory_sheets_report_store_stock_mode`. Documentos sincronizados. |

AUD-11 queda sin efecto: la semilla del modo WhatsApp ya no necesita asignar una unidad al
perfume completo.

# Pruebas por equipos y perspectivas — 6 de diciembre de 2026

Estado: corregido y verificado en local, contra la compilación de producción del frontend
(`astro build` y `node dist/server/entry.mjs`) conectada a un backend temporal con el catálogo de
la semilla, existencias de demostración, un tercio de los decants agotados y una cuenta temporal.
No se usó la base del propietario ni sus servidores.

Equipos (24, con su resolución, densidad y pantalla táctil emuladas): iPhone SE, iPhone 13 Mini e
iPhone 15 Pro Max (vertical y horizontal); Pixel 7 (vertical, horizontal y en Firefox), Galaxy S9+
y Galaxy S24; Galaxy Tab S4, iPad Mini e iPad Pro 11 (vertical y horizontal); Chrome, Safari y
Firefox de escritorio en alta densidad; laptop 1440, escritorio 1920, monitor 2560, TV 1080p y TV
4K. Perspectivas: cliente nuevo (aviso, menú, compra bajo el mínimo bloqueada con el mensaje,
mínimo alcanzado y apertura de WhatsApp), perfume agotado (etiqueta y botón rojos, no se puede
agregar), cliente que vuelve en inglés con texto muy grande, alto contraste y animaciones
reducidas (perfumes completos, carrito, panel de accesibilidad y ficha), solo teclado o control
remoto en equipos sin pantalla táctil, y administrador (inicio de sesión, ficha de Inventario,
ajuste de existencias y guardado).

## Errores encontrados y corregidos

| ID | Gravedad | Fallo | Corrección y evidencia |
|---|---|---|---|
| EQ-01 | Alta | En producción el aviso del mínimo no aparecía: Astro incrustaba su script corto en el HTML y la política de seguridad (`script-src 'self'`) lo bloqueaba, con errores en la consola. El servidor de desarrollo no incrusta scripts y no lo mostraba. | `decantMinimum.ts` se importa desde `studio.ts`, que se sirve como archivo. Ninguna página de producción tiene scripts incrustados. |
| EQ-02 | Media | Con teclado o control remoto, en dos columnas, elegir un perfume dejaba el foco en la lista: «Agregar» quedaba antes en el orden de tabulación. | Al elegir con teclado (`event.detail === 0`) el foco pasa a la medida elegida; con ratón o dedo no cambia. Prueba permanente en `application-whatsapp.spec.ts`. |
| EQ-03 | Media | Tras cerrar el aviso del mínimo, la tabulación seguía desde la posición del aviso (pie de página y menú). En Firefox había que salir a la barra del navegador para volver al contenido. | Al cerrar, si no había otro foco, pasa al inicio de `#main` sin desplazar la página. Prueba permanente en `application-whatsapp.spec.ts`. |

Fallos solo del guion de prueba, ajustados sin cambiar la aplicación: medir antes de que terminara
la animación de entrada del detalle, tabular antes de que el carrito cargara la cotización y
navegar antes de terminar la carga anticipada del carrito (Firefox lo anota como error al
abandonar la página).

## Verificación

| Comprobación | Resultado |
|---|---|
| Matriz de equipos y perspectivas (producción) | 104 de 104 en cuatro pasadas seguidas |
| `bun run test:app` (Chromium, Firefox, WebKit) | 120 aprobadas, 0 fallidas |
| `BERONT_E2E_WHATSAPP_ONLY=true bun run test:app` | 27 aprobadas, 0 fallidas |
| Astro check, ESLint, Prettier y 32 unitarias | Sin errores |
| Pytest | 237 aprobadas (sin cambios de backend en esta tanda) |

La TV 4K se probó a 3840 px CSS reales; los televisores suelen presentar 1920 px CSS con densidad
doble, caso cubierto por «TV 1080p». No se probaron dispositivos físicos.

# Auditoría general — 6 de diciembre de 2026

Estado: auditado, corregido y verificado en local con base y servidores temporales (catálogo de la
semilla con existencias de demostración y una cuenta de administración temporal). No se usó la
base del propietario ni sus servidores. Alcance: revisión de todo el código pendiente de confirmar
(61 archivos: mínimo de decants, «Agotado» en rojo, ficha de Inventario R05, catálogo, fotos,
Decants R06, menú), comprobaciones automáticas completas, dependencias y un recorrido visual de
todas las vistas públicas y del panel.

## Errores encontrados y corregidos

| ID | Gravedad | Fallo | Corrección y evidencia |
|---|---|---|---|
| AUD-13 | Media | Crear un perfume desde Inventario no era idempotente: si la respuesta se perdía y el panel reintentaba con la misma operación, el servidor respondía `SLUG_TAKEN` aunque el perfume ya estaba creado. | El identificador del perfume se deriva de `operation_id`; un reintento devuelve la ficha creada con `meta.replayed` (200). Regresión `test_create_retry_with_same_operation_returns_the_created_sheet`. |
| AUD-14 | Baja | Controles por debajo de 24 px (WCAG 2.2, 2.5.8): enlaces ES/EN (20–24 px de ancho), «Edit» del panel en inglés (23 px), migas de pan de la ficha (17 px de alto) y el monograma «B» de la barra lateral compacta (20 px). | Área mínima de 24 px en `.languages a`, `.text-button` y `.breadcrumb a`, y 44 px en el monograma; el aspecto no cambia. Las migas se alinean al centro tras el ajuste. |
| AUD-15 | Baja | Un comentario de `global.css` explicaba el cambio por su historia, contra la regla 4 de `CLAUDE.md`. | Comentario técnico. |

## Pendientes que requieren decisión del propietario

- **Reintento de un guardado sin cambios de existencias.** Si se pierde la respuesta de un
  guardado que solo cambió datos, precios, fotos o estados, el reintento responde conflicto de
  versión en lugar de «ya guardado» (los datos sí quedan guardados). Corregirlo exige registrar
  las operaciones en una tabla nueva, es decir, una migración que requiere aprobación.
- **Cotizaciones firmadas antes del mínimo de decants.** Una transferencia ya pagada con una
  cotización firmada antes de publicar el mínimo, y de menos de $15 en decants, se rechazaría
  con `DECANT_MINIMUM`. Decidir si se respetan esas cotizaciones.
- **Aviso del mínimo en la ficha individual.** El aviso de primera visita solo aparece en
  Decants; quien entra directo a la ficha de un decant lo conoce en el carrito.
- **Dependencias de desarrollo** (no viajan a producción): `filelock` 4.2.4 (de `pip-audit`),
  `cross-spawn` 7.0.6 (ESLint; avisos solo para Windows) y `minimatch` 11.0.9 (aviso bajo). Las
  versiones corregidas se publicaron entre el 22 y el 30 de noviembre; se actualizarán cuando
  maduren.

## Verificación

| Comprobación | Resultado |
|---|---|
| Ruff (lint y formato) | Sin errores |
| Pytest (unitarias, arquitectura e integración con PostgreSQL temporal) | 237 aprobadas |
| Astro check, ESLint, Prettier | Sin errores |
| Pruebas unitarias del frontend | 32 aprobadas |
| `bun run test:app` (Chromium, Firefox, WebKit) | 120 aprobadas, 0 fallidas |
| `BERONT_E2E_WHATSAPP_ONLY=true bun run test:app` | 24 aprobadas, 0 fallidas |
| Recorrido visual: Inicio, Decants, perfume abierto, Perfumes completos, ficha, login, 404, panel, Inventario, Configuración y Biblioteca, en ES/EN; 17 anchos de 320 a 3840 px en Chromium y 7 en Firefox y WebKit; menú, accesibilidad, aviso del mínimo, carrito y bloqueo por WhatsApp | 4247 comprobaciones, 0 problemas (sin desbordes, elementos fuera de pantalla, imágenes rotas, imágenes sin texto alternativo, errores de JavaScript, fallos de red ni controles menores de 24 px) |
| `pip-audit`, `bun audit` | Solo los avisos de desarrollo indicados arriba |

Dos ejecuciones se detuvieron porque el equipo entró en reposo (confirmado por el propietario).
Repetidas con el equipo activo: pytest 237 aprobadas en 2 min 7 s, con los avisos de archivos sin
cerrar tratados como error (ninguno), y el recorrido visual completo, con límite de tiempo por
paso, sin ningún paso agotado.

No se probaron dispositivos físicos.

# Auditoría general — 3 de diciembre de 2026

Estado: auditado, corregido y verificado en local con base y servidores temporales. No se usó la
base del propietario ni sus servidores. Alcance: comprobaciones automáticas completas (backend,
frontend, navegador en los modos normal y WhatsApp, dependencias) y revisión del código pendiente
de confirmar (ficha de Inventario R05, catálogo, fotos, Decants R06). Cada hallazgo de la revisión
se comprobó en el código o con una prueba antes de corregirlo.

## Errores encontrados y corregidos

| ID | Gravedad | Fallo | Corrección y evidencia |
|---|---|---|---|
| AUD-01 | Alta | «Reemplazar» la única presentación activa de un perfume publicado fallaba con `PRODUCT_NOT_READY`: se desactivaba la anterior antes de crear la nueva. | `product_sheets.py` crea las presentaciones nuevas antes de cambiar las existentes. Regresión `test_replace_every_presentation_of_published_product_in_one_save`. |
| AUD-02 | Alta | En Inventario, volver a pulsar el perfume abierto descartaba los cambios sin aviso. | Si ya está abierto, solo enfoca la ficha. Prueba de navegador nueva. |
| AUD-03 | Media | Una foto que se subía mientras se abría otro perfume terminaba en la ficha de ese otro perfume. | La subida solo se aplica al borrador desde el que se inició. |
| AUD-04 | Media | En celular, «Ver movimientos» dejaba la página bloqueada: fondo inerte, sin desplazamiento y foco perdido. | Salir de Perfumes desactiva el modo superpuesto del editor. Prueba de navegador nueva. |
| AUD-05 | Media | Reintentar un guardado fallido con otros cambios reutilizaba la operación y el servidor podía devolver la ficha anterior como «guardada». | Se usa una operación nueva cuando cambia el contenido; el mismo contenido conserva la suya (idempotente). |
| AUD-06 | Media | Los movimientos de un perfume podían mostrar «Sin movimientos» si estaban fuera de las páginas ya cargadas. | Con el filtro de perfume se cargan páginas hasta encontrar alguno o llegar al final. |
| AUD-07 | Baja | Doble clic en «Cargar más» o cambios rápidos de pestaña duplicaban filas de movimientos. | Una sola petición a la vez; las respuestas antiguas se descartan. |
| AUD-08 | Baja | Una búsqueda antigua de la biblioteca de fotos podía sustituir los resultados de la última. | Se descarta toda respuesta que no sea la de la última búsqueda. |
| AUD-09 | Baja | Un perfume sin texto alternativo de origen mostraba el aviso de cambios sin guardar sin haber editado nada. | Solo cuentan los campos inválidos nuevos respecto a los datos del servidor. |
| AUD-10 | Media | En `/es/admin/orders` a 320 px, «Siguiente» desbordaba 8 px; la prueba fallaba de forma intermitente porque medía antes de cargar los pedidos. | `.media-pager` admite salto de línea; la prueba espera a que terminen las peticiones. |
| AUD-11 | Media | En el modo WhatsApp, tres pruebas fallaban en los tres motores: la semilla creaba un perfume completo sin unidades, que R05 oculta. | La semilla del modo WhatsApp le asigna 1 unidad (retirado el 7 de diciembre de 2026, ver AUD-16). |
| AUD-12 | Alta (herramientas) | `minimatch` 11.0.1, fijado en `overrides`, tenía dos avisos de seguridad (alto y moderado). | Se fija 11.0.9; `bun.lock` actualizado. |

## Pendientes conocidos (no corregidos)

- `cross-spawn` 7.0.6 (dependencia de ESLint) tiene dos avisos que solo afectan a Windows. La
  versión corregida (7.1.x) se publicó el 28 de noviembre de 2026; se espera a que madure.
- Crear un perfume no es idempotente: si la respuesta se pierde y se reintenta, el servidor
  responde que el slug ya existe aunque el perfume se creó.
- El reintento de un guardado se detecta solo por movimientos de existencias y no compara el
  contenido; el frontend ya renueva la operación cuando cambia el contenido (AUD-05).
- El guardado acepta existencias de decant en un perfume sin presentaciones de decant.
- Si tras un conflicto de versión falla la recarga, la ficha se reabre con los datos anteriores.

## Verificación

| Comprobación | Resultado |
|---|---|
| Ruff (lint y formato) | Sin errores |
| Pytest con cobertura | 228 aprobadas; cobertura 94,32 % |
| pip-audit | Sin vulnerabilidades conocidas |
| Astro check, ESLint, Prettier | Sin errores ni avisos |
| Pruebas unitarias del frontend | 32 aprobadas |
| `bun run test:app` (Chromium, Firefox, WebKit) | 117 aprobadas, 0 fallidas (15 omitidas: perfil WhatsApp) |
| `BERONT_E2E_WHATSAPP_ONLY=true bun run test:app` | 15 aprobadas, 0 fallidas (antes 9 fallidas) |
| `bun audit` | Solo los dos avisos de `cross-spawn` (Windows) |

No se probaron dispositivos físicos.

# Auditoría de la ficha única de Inventario R05-A — 1 de diciembre de 2026

Estado: prototipo A aprobado por el propietario, implementado, auditado, corregido y verificado.
Ejecución exclusivamente local. No se modificó la base del propietario, sus fotografías ni sus
servidores (backend y frontend estaban detenidos durante el trabajo y no se levantaron).

## Qué se implementó

- **Variante A.** La pestaña Datos es la inicial de la ficha, también en perfumes existentes. El
  nombre se edita allí y se aplica con «Guardar cambios». La cabecera muestra el nombre del borrador
  en vivo y ya no tiene «Editar nombre»; se retiraron su editor, su `PATCH` y sus textos.
- **Funciones de R05.** Casa (elegir, crear o editar la casa elegida), público, dirección,
  descripciones ES/EN, acordes, usos y perfiles; visibilidad (mostrar, ocultar, archivar y
  recuperar como oculto); agotado global; filtro «Archivados»; el panel de accesibilidad pasa a la
  cabecera de la ficha mientras está abierta (necesario en móvil, donde el fondo queda inerte).
- **Backend completo antes del frontend (regla 8).** `PUT /api/v1/admin/inventory/products/{id}`
  acepta `details` y `house` y los aplica en la misma transacción que existencias, presentaciones y
  fotos, con versión, auditoría y reintento idempotente. Valida en el servidor: slug único, nombre
  único por casa, casa nueva sin duplicar, público activo, opciones activas, coherencia `house` =
  casa elegida, foto y presentación activa al publicar. Archivar fuerza `published=false`. El listado
  incluye archivados con sus datos y clasificaciones. `POST` admite clasificaciones al crear.
- **Sin cambios de esquema, migraciones, rutas ni dependencias.** Productos sigue disponible.

## Errores encontrados y corregidos

| ID | Gravedad | Fallo | Corrección y evidencia |
|---|---|---|---|
| R05-01 | Alta | Publicar en el mismo guardado que añade o reactiva una presentación fallaba siempre con `PRODUCT_NOT_READY`: los datos se guardaban antes que las presentaciones y la función SQL veía el perfume sin variantes activas. | La publicación se difiere al final de la transacción; ocultar o archivar se aplica antes que las presentaciones. Regresión `test_publish_with_new_presentation_in_the_same_save`. |
| R05-02 | Media | Si el refresco posterior a un guardado correcto fallaba (red o 5xx), la ficha mostraba error, conservaba versiones antiguas y el reintento acababa en «conflicto» de un cambio ya guardado. | El refresco de casas y perfumes es opcional tras el guardado confirmado; la ficha usa la respuesta del servidor. |
| R05-03 | Baja | Abrir «Editar casa» contaba como cambio: activaba el aviso de salida y enviaba la casa sin cambios, subiendo versiones; además no refrescaba botones ni errores. | La casa solo cuenta si difiere de la registrada y solo entonces se envía. Prueba de navegador nueva. |
| R05-04 | Baja | Al fallar la validación de «Publicar» en Datos, se volvía a pintar el panel y el foco caía al cuerpo de la página (WCAG 2.4.3). | Se restaura el estado sin repintar; el foco queda en el campo inválido. |
| R05-05 | Baja | En el prototipo, «Publicar» aparecía en perfumes archivados y los marcaba como publicados sin hacerlos visibles. | No se ofrece en archivados: primero «Recuperar como oculto». Registrado en DESIGN_APPROVALS. |
| R05-06 | Baja | Perfumes archivados desde Productos conservan `published=true` en la base. | El modelo del panel los trata como ocultos y recuperarlos los deja ocultos. |

La auditoría combinó revisión propia y una revisión independiente del código; cada hallazgo se
comprobó contra el SQL y el código antes de corregirlo.

## Verificación

| Comprobación | Resultado |
|---|---|
| Backend `pytest` completo (PostgreSQL temporal) | 227 correctas |
| Pruebas de la ficha `test_product_sheets.py` | 16 correctas (8 nuevas: datos y existencias en una operación, reversión y unicidad, archivo y recuperación, foto al publicar, casa, permisos, clasificaciones al crear, publicación con presentación nueva) |
| Ruff `check` y `format --check` | Sin incidencias |
| Frontend: Astro check, ESLint, Prettier | 0 errores, 0 avisos |
| Pruebas unitarias del frontend | 31 correctas |
| Build de Astro (a un directorio temporal) | Correcto |
| Navegador, especificación de Inventario (6 pruebas) | 18/18 en Chromium, Firefox y WebKit |
| Navegador, especificación principal (gestión real, inventario y carrito) | 6/6 en los tres motores |
| Adaptación de Datos | 13 anchos de 320 a 3840 px, ES/EN, texto normal y muy grande, en tres motores: sin desbordamiento horizontal; controles de al menos 44 px (36 px el botón de accesibilidad, su tamaño global en móvil) |
| Huellas del prototipo aprobado | Coinciden con las registradas |

La especificación principal se adaptó a Datos como pestaña inicial. La prueba del nombre se
reescribió para la variante A: guarda de verdad en la base temporal nombre y existencias en un solo
`PUT`, comprueba lista, catálogo público, movimientos y versión, y restaura los valores; escape de
HTML, nombre vacío, descartar, visibilidad, agotado, archivo, recuperación, conflicto y editor de
casa se comprueban con escrituras interceptadas.

## Pendiente y límites

1. **Contradicción de reglas (decisión del propietario).** `CLAUDE.md` (apartado 17, 15 de
   noviembre) permite pruebas con base y servidores temporales; `AGENTS.md`, `docs/ARCHITECTURE.md`
   y `docs/LOCAL.md` (21 de noviembre) reservan al propietario las pruebas que arrancan servicios.
   Estas pruebas se ejecutaron con PostgreSQL, backend y frontend temporales, amparadas en
   `CLAUDE.md` y en la petición expresa de pruebas; conviene unificar el texto.
2. **Fallos de navegador ajenos a este cambio.** La batería completa dio 80 correctas, 19 fallidas
   y 12 omitidas. Las 19 están en Home, fotografías y animaciones, que no cargan el código de
   Inventario: desbordamiento horizontal de 9 px a 768 px en el Home y de 2 px a 320 px en los
   catálogos, y una prueba de animaciones que espera perfumes completos que la semilla de pruebas no
   tiene a esa altura de la ejecución. No se corrigieron.
3. **Publicar sin foto desde Productos.** `PATCH`/`POST /admin/products` siguen permitiendo publicar
   sin fotografía; la regla solo se aplica en la ficha. Decidir si se aplica a todo el catálogo o si
   se retira Productos.
4. **Nombre único por casa sin restricción en la base.** Se comprueba en la aplicación; dos
   guardados simultáneos podrían duplicarlo. Una restricción exigiría una migración (apartado 13).
5. **Un perfume visible puede quedarse sin fotos** al guardar la ficha (comportamiento previo). Es
   una decisión comercial.
6. **Un conflicto de versión descarta el borrador** y recarga la ficha (comportamiento previo); con
   descripciones largas se pierde más texto.
7. **Retirada de Productos** pendiente de aprobación. En escritorio, el botón de accesibilidad pasa
   de la barra superior a la ficha mientras está abierta, como en el prototipo.
8. No se probaron dispositivos físicos ni mandos de televisión, ni los datos reales del propietario
   (su backend estaba detenido). `alembic check` no se ejecutó: no hay cambios de modelos.

## Archivos de esta intervención

- Backend: `modules/inventory/application/product_sheets.py`, `presentation/schemas.py`,
  `presentation/serializers.py`, `tests/integration/test_product_sheets.py`.
- Frontend: `src/features/admin/inventory.ts`, `src/pages/[locale]/admin/inventory.astro`,
  `src/shared/i18n/inventory.ts`, `src/shared/styles/admin-inventory.css`,
  `tests/e2e/application-inventory-name.spec.ts`, `tests/e2e/application.spec.ts`.
- Documentación: `docs/ARCHITECTURE.md`, `docs/DESIGN_APPROVALS.md`, `docs/AUDITORIA.md`,
  `design/README.md`, `project_memory.md`.

El árbol de trabajo ya tenía cambios anteriores sin confirmar; esta sección describe solo esta
intervención. No se hizo commit.

## Cómo repetir las comprobaciones

```bash
cd backend && uv run --locked pytest -q tests/integration/test_product_sheets.py
```

```bash
cd frontend && bun run check && bun run lint && bun run format && bun run test
```

```bash
cd frontend && bun run test:app
```

# Auditoría de BÉRONT — 13 de noviembre de 2026

Estado: correcciones verificadas y activadas tras autorización del propietario. Ejecución exclusivamente local.

## Alcance y protección de datos

Revisión de catálogo, filtros, carrito, cotización, errores, dependencias y herramientas de prueba.
Se ejecutaron pruebas de dominio, integración HTTP/PostgreSQL, arquitectura, migraciones y navegador.
Las operaciones de prueba de inventario, pedidos y administración utilizaron bases y servidores
temporales. La aplicación del propietario solo recibió lecturas para medir la carga pública.
No se modificaron productos, fotografías, precios, existencias, pedidos ni el carrito del propietario.
No se enviaron mensajes de WhatsApp ni correos reales.

Se conserva la arquitectura Flask/PostgreSQL/Astro, las funciones SQL a través de repositorios,
Decimal para dinero y ml, los contratos HTTP y el diseño aprobado. No hay migraciones nuevas.
El árbol de trabajo ya contenía cambios anteriores; este informe describe únicamente esta auditoría.

## Errores corregidos

| ID | Gravedad estimada | Fallo reproducido | Corrección y evidencia |
|---|---|---|---|
| AUD-01 | Media | Una búsqueda anterior fallaba después de completarse una nueva y redirigía a los resultados antiguos. | `liveFilters.ts` cancela la petición anterior y descarta sus errores/respuestas mediante la generación vigente. Prueba de navegador con peticiones controladas. |
| AUD-02 | Media | Un cambio de cantidad generaba dos POST idénticos de cotización desde el diálogo y el resumen. | `quote.ts` comparte únicamente la promesa en curso para el mismo idioma y contenido del carrito; la elimina al resolverse o fallar. Medición: dos solicitudes antes, una después. |
| AUD-03 | Media | Un identificador guardado como arreglo en localStorage superaba la expresión regular por coerción y bloqueaba la cotización con HTTP 422. | `CartStore.read()` exige que el identificador sea texto y descarta las entradas manipuladas. Prueba unitaria de datos malformados. |
| AUD-04 | Media | Reemplazar una presentación por ella misma eliminaba la línea del carrito. | `CartStore.replace()` conserva la línea y cantidad cuando ambos identificadores son iguales. Regresión con cantidad dos. |
| AUD-05 | Baja | Varios errores de negocio mostraban caracteres dañados, como «presentaciÃƒÂ³n». | Se reparan siete literales de `pg_call.py`; seis códigos de negocio tienen regresión parametrizada. Se conservan códigos y estados HTTP. |
| AUD-06 | Bloqueante para pruebas | La suite Python se detenía al recopilar pruebas de migraciones por `ModuleNotFoundError: tests.conftest`. | `tests/migrations/test_home.py` importa el helper desde `conftest`, conforme al entorno real de pytest. La suite completa vuelve a ejecutarse. |
| AUD-07 | Media, herramientas | `minimatch` 10.2.6 figuraba con aviso de denegación de servicio en la cadena de ESLint/TypeScript. | Override a 11.0.1 y actualización de `bun.lock`; auditoría posterior sin avisos y validación de lint, tipos y build. |
| AUD-08 | Baja, herramientas | Los escenarios antiguos esperaban selección automática en Decants y un decant ilustrado en el carrito de completos. | Se actualizan las pruebas para pulsar el perfume y comprobar su foto sin mini vial, según el diseño vigente. No se cambia la interfaz para satisfacer expectativas antiguas. |
| AUD-09 | Baja, herramientas | Dos ejecuciones de Playwright compartían `test-results`, borraban trazas de la otra y producían errores ENOENT. | Cada ejecución del harness usa una salida dentro de su directorio temporal mediante `BERONT_E2E_OUTPUT_DIR`. La ejecución directa conserva su salida habitual. Se repiten las suites secuencialmente para el cierre. |

La actualización de `minimatch` corrige el aviso moderado
[GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249).
Pertenece a las herramientas de desarrollo; no se observó explotación en BÉRONT. No se añaden
capacidades ni dependencias directas nuevas. `uv.lock` permanece sin cambios.

## Optimizaciones de rendimiento

### Backend

- Las definiciones de categorías, públicos, presentaciones y opciones se consultan una vez por
  petición de filtros y se reutilizan para construir las dos representaciones de la respuesta.
- Se evita solicitar una página vacía cuando el último lote contiene menos de 100 productos.
  Un lote completo sigue comprobando la página siguiente.
- La disponibilidad omite consultas de inventario para grupos sin identificadores.
- El modo abierto evita construir requisitos de stock que no necesita. El modo estricto y la
  marca manual de agotado conservan sus comprobaciones.
- No se introduce caché persistente, caché global de catálogo ni precios almacenados en frontend.

### Medición comparativa reproducible

Herramienta permanente: `backend/tests/integration/benchmark_catalog.py`.
Misma semilla de 130 perfumes, PostgreSQL temporal, modo abierto, dos calentamientos y 20 muestras
seriales por endpoint. Se cuentan llamadas desde `PgCall` a funciones PostgreSQL; no son todos los
comandos internos ejecutados por esas funciones. Se usa Flask test client, sin coste de red HTTP.

| Endpoint | Llamadas PostgreSQL antes → después | Mediana antes → después | p95 antes → después | Bytes antes/después |
|---|---:|---:|---:|---:|
| Catálogo de decants | 3 → 2 | 25,58 → 25,14 ms | 26,24 → 25,46 ms | 22.787 / 22.787 |
| Filtros `/catalog/facets` | 15 → 8 | 27,68 → 26,47 ms | 28,35 → 26,78 ms | 5.442 / 5.442 |
| Mensajes Home | 3 → 3 | 26,29 → 26,44 ms | 26,88 → 26,78 ms | 5.210 / 5.210 |

Reducción de llamadas: **46,7 % en filtros** y **33,3 % en catálogo**. La mediana observada mejora
aproximadamente 4,4 % y 1,7 %, respectivamente. Home no presenta mejora de mediana; la diferencia
es pequeña y no permite atribuir una regresión. No se promete una mejora significativa de latencia
con una muestra local tan pequeña.

Carga concurrente: 40 solicitudes al catálogo, cuatro trabajadores; **cero errores antes y después**.
Rendimiento observado: 104,68 → 106,96 solicitudes/s. Es una comparación local breve, no una prueba
de capacidad de producción, saturación ni usuarios simultáneos reales.

Prueba de regresión adicional: con un perfume, `/catalog/facets` realiza siete llamadas
(una página y seis definiciones), sin consultas duplicadas.

### Frontend

Una modificación de cantidad pasa de **dos a un POST de cotización** en el escenario reproducido:
50 % menos solicitudes duplicadas. La respuesta no se conserva como caché; una nueva cotización
posterior vuelve al backend. Un filtro anterior se aborta al iniciar otro para evitar trabajo y
navegación obsoletos.

Observación de carga en Chromium 156.0.8078.4, frontend local de desarrollo, caché fría y una sola
muestra por ruta/tamaño, sin limitar CPU ni red. Altura: 900 px. Bytes transferidos incluyen recursos
de desarrollo y fotografías. No son métricas de una compilación publicada.

| Ancho CSS | Ruta | TTFB | FCP | LCP observado | Transferencia | Peticiones de recursos | Desbordamiento horizontal |
|---|---|---:|---:|---:|---:|---:|---|
| 390 | Inicio | 172 ms | 212 ms | 212 ms | 5.057.783 B | 42 | No |
| 390 | Decants | 91 ms | 128 ms | 128 ms | 10.405.453 B | 57 | No |
| 390 | Completos | 96 ms | 136 ms | 180 ms | 8.031.002 B | 51 | No |
| 1440 | Inicio | 86 ms | 124 ms | 124 ms | 5.057.783 B | 42 | No |
| 1440 | Decants | 91 ms | 136 ms | 136 ms | 10.405.453 B | 57 | No |
| 1440 | Completos | 83 ms | 132 ms | 156 ms | 8.031.002 B | 51 | No |

Solo se observó una tarea larga de 54 ms, en Completos a 1440 px; las otras cinco cargas no
registraron tareas superiores a 50 ms durante la observación. El LCP es una observación corta,
no una evaluación de Core Web Vitals de campo. No se calculó un percentil de usuarios ni se
verificaron teléfonos físicos, televisores o conexiones móviles reales.

## Verificación

- Backend: **184 pruebas aprobadas**; cobertura combinada de líneas y ramas **93,82 %**
  (3.118 líneas cubiertas de 3.284; 496 ramas cubiertas de 568). Ruff y formato: correctos,
  169 archivos. Incluye contratos HTTP, permisos, stock/carrito/pedidos, migraciones y arquitectura.
- Frontend: **28 pruebas unitarias aprobadas**, Astro check sin errores ni advertencias;
  ESLint, Prettier y build correctos después de actualizar el lock.
- Navegadores: **63 escenarios aprobados, cero fallos**, en el perfil completo; sus 12 escenarios
  exclusivos de WhatsApp se omiten allí y se ejecutan por separado: **12 aprobados, cero fallos**.
  Total: 75 ejecuciones aprobadas en Chromium, Firefox y WebKit. La repetición final no comparte
  salidas entre procesos; se descartan las ejecuciones afectadas por la colisión de trazas.
- Python: `pip-audit` sin vulnerabilidades conocidas en los 60 paquetes consultados. El paquete
  local `beront` no se audita en PyPI; se informa como omitido. No equivale a auditar su código.
- JavaScript: `bun audit --json` devuelve `{}` después de la actualización, sin avisos conocidos.
- No se modifica el esquema; la cabeza sigue siendo `de252c02c932`.

Los escenarios existentes abarcan teclado, accesibilidad, movimiento reducido, ES/EN, fotos,
carrito, pedidos y controles privados en Chromium, Firefox y WebKit. Recorridos responsivos de
320 a 1920 px, además de otros tamaños definidos por los escenarios del carrito. Son pruebas de
navegadores con viewports emulados, no certificación WCAG ni validación en dispositivos físicos.

## Hallazgos pendientes y límites

1. **Permisos de PostgreSQL local — riesgo alto de configuración.** Se verificó por lectura de
   metadatos que la conexión de ejecución tiene privilegios de superusuario, creación de bases y
   creación de roles. Es la configuración previamente elegida por el propietario y documentada en
   `LOCAL.md`; el código no puede imponer aislamiento de mínimo privilegio sobre ese rol. No se
   cambian roles, credenciales ni `.env` sin resolver esa decisión. La configuración objetivo y los
   permisos del rol de aplicación se describen en `LOCAL.md`. Las pruebas aisladas sí usan un rol
   de ejecución sin esos privilegios y verifican los límites de acceso.
2. **Peso de imágenes.** Las cargas de desarrollo observadas transfieren entre 5,06 y 10,41 MB.
   Se conserva la calidad aprobada y no se recomprimen ni sustituyen fotos. Optimizar con derivados
   responsivos requeriría definir ese tratamiento dentro del contrato de imágenes antes de aplicarlo.
   La medición local rápida no demuestra buena experiencia en una conexión móvil lenta.
3. **Escala.** La consulta ordenada y los filtros aún recorren el catálogo por lotes. La reducción
   de llamadas mejora el caso medido, pero no resuelve el coste de un catálogo mucho mayor.
4. **Seguridad.** Las suites comprueban defensas de acceso, autenticación, CSRF, inyección, límites,
   integridad, errores y migraciones. La revisión de dependencias y estas pruebas no son un pentest
   exhaustivo ni una garantía de ausencia de vulnerabilidades. SMTP y WhatsApp reales no se usan.
5. **Activación local completada.** El propietario autorizó reiniciar únicamente el backend
   5000. Se sustituyó el proceso 18195 por 44808; el frontend 4322 conserva su proceso 91551.
   Catálogos de 127 decants y 17 completos, filtros y mensajes Home respondieron HTTP 200;
   Inicio, Decants y Completos del frontend también respondieron HTTP 200. Se cerró solo
   el frontend temporal 4323. No se alteró el carrito ni se realizaron escrituras comerciales.

## Archivos de esta intervención

- Backend: `modules/catalog/application/query_catalog.py`,
  `modules/inventory/application/availability.py`, `shared/infrastructure/pg_call.py`.
- Frontend: `features/catalog/liveFilters.ts`, `features/cart/{store,quote}.ts`.
- Dependencias: `frontend/package.json`, `frontend/bun.lock`.
- Pruebas: `backend/tests/migrations/test_home.py`, `backend/tests/unit/test_pg_call.py`,
  `backend/tests/integration/{test_catalog,benchmark_catalog,frontend_browser}.py`,
  `frontend/tests/unit/cart.test.ts`,
  `frontend/tests/e2e/{application,application-commerce,application-audit}.spec.ts`,
  `frontend/playwright.config.ts`.
- Documentación: este informe, `docs/LOCAL.md`, `docs/ARCHITECTURE.md` y `project_memory.md`.

Las rutas de código anteriores son relativas a `backend/src/beront/` o `frontend/src/` según el caso.
Los cambios anteriores del proyecto no se atribuyen a esta auditoría.

## Cómo repetir las comprobaciones

Desde `backend/`, con dependencias instaladas desde `uv.lock`:

```sh
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/latest/bin .venv/bin/pytest
.venv/bin/ruff check src tests
.venv/bin/ruff format --check src tests
.venv/bin/pip-audit
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/latest/bin .venv/bin/python tests/integration/benchmark_catalog.py --output /tmp/beront-benchmark.json
POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/latest/bin .venv/bin/python tests/integration/frontend_browser.py
BERONT_E2E_WHATSAPP_ONLY=true POSTGRES_BIN=/Applications/Postgres.app/Contents/Versions/latest/bin .venv/bin/python tests/integration/frontend_browser.py
```

El harness crea y elimina PostgreSQL, almacenamiento y servidores temporales. Sus resultados de
Playwright pertenecen al directorio temporal de la ejecución y se eliminan al terminar; la ejecución
directa de Playwright sigue usando `frontend/test-results`. No apunta a la base del propietario.

Desde `frontend/`:

```sh
bun install --frozen-lockfile --ignore-scripts
bun run check
bun run lint
bun run format
bun test tests/unit
bun run build
bun audit
```

Los binarios de PostgreSQL dependen del equipo. No ejecutar pruebas que escriben contra la base
habitual ni detener los servidores del propietario. Los archivos exploratorios de esta auditoría
se eliminan al cerrar; se conservan las pruebas de regresión y el benchmark reproducible.

---

# Histórico conservado

El informe siguiente corresponde al 2 de noviembre. Sus datos y pendientes son históricos;
para el estado actual prevalece la auditoría del 13 de noviembre anterior.

# Auditoría backend/frontend del 2 de noviembre de 2026

Alcance: contratos HTTP, esquemas, funciones SQL, vistas Astro, pruebas, migraciones y documentación.
Criterio: la regla 8 de `AGENTS.md` (backend completo antes del frontend) y la retirada del
contenido temporal ordenada por el propietario. Solo se conserva la semilla de perfumes.

## Resultado

Backend y frontend quedan alineados. Todas las rutas que usa el frontend existen en el backend,
cada carga útil coincide con su esquema y las capacidades del backend ya tienen su control en el
panel. `alembic check` no detecta diferencias con los modelos y la cabeza de migraciones es
`49ce23c2f0c8`.

## Hallazgos corregidos

### El backend no cubría lo que el frontend necesitaba

1. **Inventario sin nombres ni filtros.** `GET /admin/inventory` devolvía saldos con un
   identificador. Para mostrar nombres, filtrar por tipo y buscar, el frontend descargaba todo el
   catálogo y todos los saldos en cada petición. Ahora la API devuelve `product_id`, `product_name`,
   `brand_name` y `volume_ml`, acepta `kind` y `q`, ordena por nombre y pagina en SQL. Lo mismo
   aplica a `/admin/inventory/movements`. Migración `87313231bdf2`.
2. **Guardar un perfume borraba vínculos a opciones desactivadas.** La arquitectura exige que una
   opción desactivada conserve sus vínculos, pero `catalog_product_options_set` eliminaba todos los
   de la dimensión. Ahora solo reemplaza los de opciones activas; reactivar la opción restaura el
   vínculo. Migración `49ce23c2f0c8` y prueba.

### El frontend no cubría lo que el backend ya ofrecía

3. **Acordes, tipos de uso y perfiles olfativos** no se podían asignar ni filtrar. Se añadieron al
   editor de perfumes, a los filtros públicos, a la tarjeta y a la ficha.
4. **Etiquetas fijas.** Categorías y públicos estaban escritos en el diccionario (`arabic`,
   `designer`, `niche`, `male`, `female`, `unisex`) y como listas por defecto. Ahora los nombres ES/EN
   vienen de `facets.definitions`; una categoría nueva se ve con su nombre sin tocar el código.
5. **Presentaciones del editor.** Ofrecía tipo libre y una lista fija de 3, 5 y 10 ml, aunque el
   backend solo admite presentaciones configuradas. Ahora se elige entre las configuradas que el
   perfume aún no tiene.
6. **Suposiciones de negocio en el código:** presentación preferida «5 ml», público por defecto
   «unisex» y un carrusel que buscaba las categorías «diseñador» y «nicho». Se eliminaron.
7. **Activar y desactivar.** El backend admite `active` en categorías, públicos, acordes, usos,
   perfiles, presentaciones, ciudades, bancos, estados y transiciones; el panel solo creaba y
   editaba nombres. Cada fila tiene ahora su botón y muestra «Inactivo».
8. **Siete códigos de error sin mensaje** (`CART_LIMIT`, `INVALID_QUANTITY`, `UNAVAILABLE_QUANTITY`,
   `INVALID_PRESENTATION`, `INVALID_VARIANT`, `ORDER_TOTAL_LIMIT`, `UNEXPECTED_RECEIPT`) caían en el
   mensaje genérico. Ya tienen texto ES/EN y prueba.
9. **Inventario:** la columna de estado ahora indica «Con existencias» o «Sin existencias» según el
   saldo, ya que el listado no calcula disponibilidad comercial.

### Contenido temporal y de prueba retirado

- `frontend/public/temporal/`, `src/pages/temporal/`, `features/catalog/temporary.ts`, su excepción en
  el middleware y sus 4 archivos de prueba (retirado en la sesión anterior; las 132 fotografías siguen en
  `backend/semillas/catalogo/imagenes/`).
- `tests/e2e/prototypes.spec.ts` y el servidor de `design/` de `playwright.config.ts`: apuntaban a una
  carpeta que ya no existe y a una ruta de Windows.
- 45 textos de demostración o sin uso del diccionario (por idioma), la clase `demo-upload` y
  `docs/TEMPORARY_CATALOG.md`. Se actualizaron README, LOCAL, IMPLEMENTATION, ARCHITECTURE y
  DESIGN_APPROVALS.
- Se conservan las pruebas permanentes de backend y frontend.

### Infraestructura de pruebas

- La prueba de navegador fallaba de forma intermitente en Chromium: tres navegadores corrían a la vez
  sobre la misma base y la misma fotografía. Ahora se ejecutan de uno en uno (`workers: 1`).
- Astro 7 dejaba el servidor de desarrollo como proceso huérfano y la ejecución siguiente fallaba
  («ya hay un servidor»). El arnés lo inicia con `--ignore-lock`, sin tocar el servidor del propietario.
- Migraciones, carpeta `bd/` y CLI `beront`: ver [ARCHITECTURE.md](ARCHITECTURE.md), apartado del
  1 de noviembre.

## Verificación

| Comprobación | Resultado |
|---|---|
| Backend: Ruff, formato | Sin incidencias |
| Backend: pytest | 145 pruebas aprobadas, cobertura 94,12 % |
| Backend: `alembic check` | Sin diferencias; base `beront-bd` en `49ce23c2f0c8` |
| Backend: `pip-audit` | Sin vulnerabilidades conocidas |
| Frontend: `astro check`, ESLint, Prettier, compilación | Sin incidencias |
| Frontend: pruebas unitarias | 18 aprobadas |
| Navegador (Flask + PostgreSQL temporal + Astro) | 27 aprobadas en Chromium, Firefox y WebKit |

## Limitaciones y decisiones pendientes

- **Diseño.** Los controles de acordes, usos y perfiles (editor, filtros y ficha) se hicieron con los
  componentes ya aprobados y sin un prototipo propio, por instrucción del propietario. Queda
  registrado en [DESIGN_APPROVALS.md](DESIGN_APPROVALS.md); un prototipo posterior puede sustituirlos.
- **Dependencias.** `bun audit` informa una vulnerabilidad moderada en `minimatch` (<11.0.1) dentro de la
  cadena de ESLint. Es solo de desarrollo y no llega al producto; no se alteró `bun.lock`.
- **Rol de base de datos.** `DATABASE_URL` usa `juanra` (superusuario) por indicación del propietario;
  no hay aislamiento de rol de ejecución. Se puede restablecer según LOCAL.md.
- **Datos.** `beront-bd` está migrada pero vacía: falta crear el administrador
  (`uv run beront createsuperuser`) e importar la semilla (`uv run beront importar-catalogo`). Hasta
  entonces el catálogo no muestra perfumes. No se probó un envío real de correo (`SMTP_*`).
- **Fuera de alcance de esta auditoría:** cambios de negocio, devoluciones y reembolsos, WhatsApp
  comercial, cuentas bancarias y tarifas reales (los registra el propietario en el panel).
- **Rendimiento a vigilar.** `GET /catalog/facets` recorre el catálogo por páginas para calcular casas y
  tamaños; es adecuado para 130 perfumes y conviene pasarlo a una consulta SQL si crece mucho.
- **Cobertura de la revisión.** Checkout, seguimiento, biblioteca y pedidos se verificaron con las
  pruebas de navegador y la comparación de esquemas, no con una lectura línea por línea.
