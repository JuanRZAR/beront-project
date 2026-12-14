# Reporte de la ruleta de premios — 10 y 11 de diciembre de 2026

Estado: implementada, auditada y verificada en local. Sin commits. No se probaron dispositivos
físicos; los equipos se emularon en Playwright con su resolución, densidad y pantalla táctil.

Documentos relacionados: [arquitectura](ARCHITECTURE.md) (sección «Módulo de ruleta de premios»),
[aprobaciones de diseño](DESIGN_APPROVALS.md), [prototipos](../design/README.md) y
[auditoría general](AUDITORIA.md).

## 1. Qué se construyó

### Funcionamiento acordado con el propietario

- Por compras de más de $50 el propietario genera en el panel un código de un solo uso
  (`RUL-XXXX-XXXX`), con o sin pedido y con una referencia opcional. Al generarlo elige la medida del
  decant (3, 5 o 10 ml) y la fecha de vencimiento.
- El cliente ingresa el código en la tienda, gira una vez y gana un decant gratis. El sorteo es por
  familia con probabilidades configurables (inicial 80 % Árabe, 17 % Diseñador, 3 % Nicho) y luego
  un perfume al azar dentro de la familia. Si una familia no tiene perfumes participantes, su parte
  se reparte entre las demás.
- Participan los perfumes visibles, con foto, no agotados manualmente y con un decant activo de esa
  medida. No se exigen existencias.
- La tienda no muestra probabilidades ni mililitros. El premio aparece ampliado en una ventana con
  su descripción y el enlace para reclamarlo por WhatsApp.
- Reclamar solo cambia el estado del código. No descuenta inventario ni registra incidencias.

### Backend (`backend/`)

| Área | Archivos |
|---|---|
| Módulo `prizes` | `src/beront/modules/prizes/` (dominio, casos de uso, repositorio, esquemas, rutas) |
| Tablas | `src/beront/shared/infrastructure/modelos/prizes/tables.py` (`prize_settings`, `prize_codes`) |
| Funciones SQL | `bd/prizes/funciones/*.sql` (`prizes_settings_*`, `prizes_code_*`) |
| Migraciones | `1599eff8d623_prize_wheel.py`, `7adec113314d_prize_claim_without_incident.py` (aplicadas a la base local) |
| Integración | `app.py`, `bootstrap.py`, `pg_call.py`, `errors.py`, permiso `prizes:manage`, mensaje de Inicio `prize-wheel` en `seed_home.py` |
| Pruebas | `tests/unit/test_prize_policies.py`, `tests/integration/test_prize_wheel.py`, `test_home_messages.py`, `test_http_security.py` |

Endpoints:
- Públicos:
  - `GET /api/v1/prize-wheel/showcase`, con un límite de 60 por minuto.
  - `POST /api/v1/prize-wheel/check` y `POST /api/v1/prize-wheel/spin`, que comparten un límite de
    10 por minuto y 40 por hora por IP.
- Panel, con el permiso `prizes:manage`:
  - `GET` y `POST /api/v1/admin/prize-wheel/codes`.
  - El detalle de cada código y su acción de reclamo.
  - `GET` y `PUT /api/v1/admin/prize-wheel/odds`.

### Frontend (`frontend/`)

| Área | Archivos |
|---|---|
| Tienda `/es/prize-wheel` | `features/prizes/PrizeWheelPage.astro`, `wheel.ts`, `reel.ts`; tira horizontal tipo apertura de caja con las tres familias mezcladas |
| Panel `/es/admin/prize-wheel` | `features/prizes/AdminPrizeWheel.astro`, `admin.ts`; tema oscuro de Inventario |
| Promoción | `PromoCard.astro`, `PrizePromo.astro` (ventana en cada carga de Inicio), `MenuPromo.astro` (tarjeta del menú), `promo.ts` |
| Inicio | `LuckSlide.astro` («Prueba tu suerte», siempre primera), `HomePage.astro`, `home.ts` |
| Estilos y textos | `shared/styles/prizes.css`, `prize-promo.css`, `prize-luck.css`; `shared/i18n/prizes.ts` (ES/EN) |
| Accesos | Enlace «Ruleta» en la cabecera y el pie, mosaico en el menú, enlace en el menú del panel |
| Pruebas | `tests/unit/prize-reel.test.ts`, `tests/e2e/application-prize-wheel.spec.ts`, `application-home.spec.ts`, `tests/e2e/promo.ts` |

### Diseños aprobados

R05 (ruleta y panel), R07 (ventana, carrusel y menú) y R09 («Prueba tu suerte»). R09 se aprobó con
la cinta de marcas recta bajo el carrusel: se quitó la inclinación de `.home-ribbon-band` en
`home.css`. Las huellas están en [DESIGN_APPROVALS.md](DESIGN_APPROVALS.md). R01–R04, R06 y R08 son
versiones intermedias sustituidas.

## 2. Auditoría del 11 de diciembre

Método:
- Dos revisiones independientes del código, una del backend y otra del frontend.
- Auditoría visual automática de la tienda real con el catálogo de la base del propietario, solo en
  lectura. El giro se simuló interceptando la API para no gastar códigos.
- Revisión a ojo de las capturas.
- Suites completas con base y servidores temporales.

### Errores encontrados y corregidos

| ID | Gravedad | Fallo | Corrección |
|---|---|---|---|
| AUD-17 | Alta | Los avisos de error de la tienda (`Notice`) heredaban el texto blanco de las páginas oscuras sobre un fondo claro: contraste 1,09, prácticamente invisibles. Se vio en la ruleta y afecta también a Inicio, Decants y la ficha de producto. | `.notice` fija `color: var(--black)` en `global.css`. El tema oscuro del panel conserva su propia regla. |
| AUD-18 | Media | La ventana de la promoción decía «Gira la ruleta y **ganaun** decant gratis.»: Astro quitaba el espacio antes de `<em>` dentro de la etiqueta dinámica. | `PromoCard.astro` incluye el espacio dentro de la expresión. La prueba de Inicio comprueba el título completo. |
| AUD-19 | Media | Si se giraba el dispositivo o cambiaba el tamaño de texto durante el giro, el premio quedaba lejos de la marca: la posición final se calculaba una sola vez al empezar. | `wheel.ts` recalcula la posición con la geometría actual durante el giro y al terminar. La nueva prueba gira a 1280 px, cambia a 700 px y comprueba el centrado. |
| AUD-20 | Media | El panel en inglés mostraba los errores del backend en español. | `admin.ts` traduce por código (`PRIZE_NOT_CLAIMABLE`, `DATA_CONFLICT`, `INVALID_PRIZE_*` y otros) con claves nuevas en `i18n/prizes.ts`. |
| AUD-21 | Media | La vista previa de probabilidades mostraba «NaN %» al escribir decimales con coma (`33,5`). | La leyenda y la barra usan el mismo analizador que la validación. Cubierto por la prueba E2E. |
| AUD-22 | Media | Al guardar probabilidades con doble clic salían dos `PUT` y el segundo mostraba un conflicto falso. Tras un conflicto real, la versión no se refrescaba. | El botón se desactiva mientras guarda. Ante un 409 se recargan las probabilidades. Cubierto por la prueba E2E (doble clic). |
| AUD-23 | Media | El panel podía mostrar resultados de una búsqueda anterior que llegaban tarde. Dos clics rápidos en «Siguiente» llevaban a «3 / 2». | La lista, el detalle y las probabilidades descartan las respuestas viejas. El paginador se desactiva mientras carga. Los errores de lista y de detalle ya no se ocultan entre sí. |
| AUD-24 | Media | Al revisar el código del backend, cuando el cliente omitía el prefijo de un código cuyo cuerpo empieza por «RUL» (por ejemplo `RULX-AB2C`), se borraba parte del código y se rechazaba como inválido (1 de cada 32 768 códigos). | `normalize_code` (backend) y `normalizeCode` (frontend) solo quitan el prefijo cuando hay 11 caracteres. Pruebas unitarias en ambos lados. |
| AUD-25 | Media | `check` y `spin` tenían contadores separados, así que el límite real era el doble del documentado (20/min y 80/h). | `shared_limit` común. Prueba `test_prize_wheel_check_and_spin_share_one_rate_limit`. |
| AUD-26 | Media | El carrusel de Inicio seguía avanzando detrás de la ventana de la promoción: al cerrarla ya no se veía «Prueba tu suerte». | `home.ts` no avanza mientras haya una ventana abierta y vuelve a contar 7 s al cerrarla. |
| AUD-27 | Media | La ventana esperaba a que cargaran todas las fotos de Inicio (evento `load`). En redes lentas aparecía tarde y le quitaba el foco al usuario, y podía cerrar el panel de accesibilidad si estaba abierto. | Se abre en `DOMContentLoaded` y no se abre si hay otro diálogo o un popover abierto. |
| AUD-28 | Baja | `transitionend` sin filtrar: un cambio de contraste durante el giro terminaba la animación antes de tiempo. | Solo cuenta la transición `transform` de la tira. |
| AUD-29 | Baja | La ruleta ignoraba la opción «movimiento completo» del panel si el sistema pedía reducirlo. El botón de pausa no se actualizaba al cambiar la preferencia. | La ruleta usa `reducedMotion()`, como el resto del sitio, y el botón escucha `beront:a11y`. Desde el 14 de diciembre de 2026 tampoco consulta la preferencia del dispositivo. |
| AUD-30 | Baja | Durante el giro el foco quedaba en `body` porque se ocultaba el botón enfocado. | El foco pasa al texto «Girando…». Cubierto por la prueba E2E. |
| AUD-31 | Baja | `PRIZE_CODE_UNAVAILABLE` (dos giros simultáneos) mostraba un error genérico. | Mensaje propio en ES/EN. |
| AUD-32 | Baja | La tira de frascos de «Prueba tu suerte» daba un pequeño salto cada 26 s. | Relleno final igual al hueco para que el bucle cierre exacto. |
| AUD-33 | Baja | Si la API no devolvía fotos, el mensaje de la ruleta desaparecía del carrusel. | Sin fotos se muestra como diapositiva normal. |
| AUD-34 | Baja | Sin JavaScript, el formulario enviaba el código por GET, así que el código quedaba en la URL. | `method="post"`. |
| AUD-35 | Baja | El lector de pantalla anunciaba la ventana del premio solo con el nombre del perfume. | `aria-labelledby` incluye «Ganaste». |
| AUD-36 | Baja | El enlace de WhatsApp se usaba sin comprobar su origen. | Solo se usa si empieza por `https://wa.me/`. |
| AUD-37 | Baja | Inicio calculaba fotos diarias para el mensaje `prize-wheel`, aunque la diapositiva usa las de los participantes. | `prize-wheel` sale de `DAILY_MESSAGES`. |
| AUD-38 | Documentación | `ARCHITECTURE.md` mencionaba `StockAvailability` y daba a `showcase` el mismo límite que `check` y `spin`. | Documento alineado con el código. |
| AUD-39 | Pruebas | Dos fallos en las pruebas:<br>- Una prueba usaba la fecha local en vez de la de Guayaquil (fallaba en máquinas UTC de 00:00 a 05:00).<br>- La prueba de Inicio fallaba con la diapositiva nueva.<br>- La del modo solo catálogo no contaba el enlace «Ruleta». | `store_today()` con America/Guayaquil. Pruebas E2E de Inicio actualizadas: ventana en cada carga y «Prueba tu suerte» primera. Las del modo solo catálogo esperaban 3 enlaces en la cabecera y ahora comprueban 4, con «Ruleta». Se añadió la prueba E2E completa de la ruleta. |

### Revisado sin problemas

- **Concurrencia:** un doble clic o dos pestañas que giran a la vez reciben el mismo premio (bloqueo
  de fila). El reclamo es atómico.
- **Vencimiento:** coherente en Python y SQL, válido hasta el final del día en Guayaquil.
- **Probabilidades:** se guardan con `Decimal` y versión, y la suma de 100 se valida en el backend y
  en la base.
- **Seguridad:**
  - Endpoints del panel con `require_auth` y `prizes:manage`.
  - CSRF activo en el panel.
  - Funciones SQL con `search_path` fijo y `REVOKE` a PUBLIC.
  - Búsqueda con comodines escapados.
  - Ningún texto insertado como HTML.
  - Fotos validadas con `/media/<hex32>.webp`.
- **Datos públicos:** la tienda no recibe la medida ni las probabilidades.

### Decisión del propietario aplicada

- **Familias con 0 %.** Antes, si las únicas familias con perfumes participantes tenían 0 %, el
  sorteo las repartía a partes iguales (con 100/0/0 y ningún árabe disponible salía Diseñador 50 % y
  Nicho 50 %). El propietario decide el 11 de diciembre que en ese caso no haya premios: el giro
  responde «Por ahora no hay perfumes disponibles» (`PRIZE_UNAVAILABLE`) y el código sigue sin usar
  para girarlo más tarde. Una familia al 0 % nunca sale. Cambio en `effective_odds`
  (`domain/policies.py`). Pruebas: unitaria en `test_prize_policies.py` y de punta a punta en
  `test_odds_are_validated_versioned_and_used_by_the_draw`.

### Observaciones sin cambio

- Inicio pide el escaparate de participantes en cada carga. La consulta recorre el catálogo por
  lotes de 100; con el catálogo actual no es un problema.
- En las pruebas E2E, las fotos del perfume de prueba las sube `application-commerce.spec.ts`. La
  diapositiva «Prueba tu suerte» y la prueba de la ruleta dependen de que esa prueba corra antes; en
  la suite completa siempre ocurre por orden alfabético.

## 3. Verificación

### Vistas y dispositivos

Auditoría de la tienda real (frontend propio en un puerto libre, conectado al backend del
propietario solo en lectura).

Estados revisados:
- Inicio con la ventana abierta.
- Inicio con la ventana cerrada.
- Inicio con el menú abierto.
- Ruleta en reposo.
- Código válido.
- Premio revelado.
- Código vencido.

Comprobaciones: desborde horizontal, elementos fuera de pantalla, texto recortado, objetivos táctiles
de 24 px o más, contraste AA, errores de JavaScript y recursos faltantes.

| Pasada | Cobertura | Resultado |
|---|---|---|
| Anchos | 18 anchos de 320 a 3840 px × texto normal, grande y muy grande con alto contraste × ES/EN × Chromium, Firefox y WebKit | [11 382 comprobaciones, 0 fallos](../design/reviews/ruleta-auditoria-anchos.json) |
| Equipos | iPhone SE, iPhone 13 Mini, iPhone 15 Pro Max (vertical y horizontal), Pixel 7 (vertical y horizontal), Galaxy S9+, Galaxy S24, Galaxy Tab S4, iPad Mini e iPad Pro 11 (vertical y horizontal), Firefox de escritorio HiDPI y Safari de escritorio × texto normal y muy grande × ES/EN | [2464 comprobaciones, 0 fallos](../design/reviews/ruleta-auditoria-equipos.json) |

La primera pasada por equipos detectó el contraste de AUD-17. La revisión a ojo de las capturas
detectó AUD-18.

### Suites

| Suite | Resultado |
|---|---|
| Backend (`pytest`, Postgres temporal) | 255 pasan |
| `alembic check` | Sin operaciones pendientes |
| Ruff (formato y reglas) | Sin observaciones |
| Frontend `astro check` | 0 errores, 0 avisos |
| ESLint y Prettier | Sin observaciones |
| Unitarias del frontend | 37 pasan |
| Aplicación de punta a punta (`bun run test:app`, Chromium, Firefox y WebKit) | 123 pasan, 0 fallan (las 27 omitidas son del modo solo catálogo) |
| Modo solo catálogo (`BERONT_E2E_WHATSAPP_ONLY=true bun run test:app`) | 27 pasan, 0 fallan |

En una ejecución intermedia de la suite completa falló una vez en Firefox la prueba de Inventario
«visibilidad, agotado y archivo…», al esperar la respuesta del guardado. No toca la ruleta, pasó en
Chromium y WebKit y pasó en la siguiente ejecución completa; se considera intermitente.
