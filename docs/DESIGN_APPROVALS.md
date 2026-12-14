# Aprobaciones de diseño

## Ventana de la promoción R10 · versión breve — aprobado, 14 de diciembre de 2026

El propietario pide que la ventana de Inicio sea más concisa y, con la versión breve ya
integrada en local, pide agregarla al proyecto. Sustituye los textos de la ventana de R07; la tarjeta del menú no cambia.

- Conserva las tres fotos (una por familia), el título, «Ir a la ruleta», «Ahora no» y cerrar.
- Una sola frase: «Por compras de más de $50 recibes un código para girar.».
- Sin «Promoción», sin el párrafo largo y sin los tres pasos.

Se revisó directamente en la aplicación, sin prototipo aparte: 13 tamaños, español e inglés, con texto
al 100 % y al 200 %, en Chromium, Firefox y WebKit; el recorrido con teclado se comprobó aparte. No se probaron
dispositivos físicos.

## Diapositiva «Prueba tu suerte» R09 y cinta de marcas recta — aprobado, 10 de diciembre de 2026

El propietario aprueba la [revisión por dispositivo](../design/prototypes/ruleta-r09-dispositivos.html)
y pide además que la cinta de marcas bajo el carrusel quede recta:

- Diapositiva propia de la ruleta, siempre primera en el carrusel de Inicio mientras el mensaje
  `prize-wheel` esté activo: «Ruleta BÉRONT», «Prueba tu *suerte.*», «Un decant gratis con tu compra
  de más de $50.» y «Girar ahora»; frascos de perfumes participantes que pasan bajo un haz champagne.
  Sustituye la diapositiva de R08.
- La ventana de la promoción (R07) se abre cada vez que se carga Inicio y solo en Inicio; ya no se
  recuerda al cerrarla.
- Cinta de marcas sin inclinación, horizontal y a todo el ancho.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/ruleta-r09-inicio.html` | `2881291d49f5e99e49bbb4ba3529d2b09e1437db8627cce4b59db9d2284f116d` |
| `design/prototypes/ruleta-r09-inicio-en.html` | `52be85647ea8accbdff1e5d89470e63b4c6484a43ff38fa047b7aae07c09670f` |
| `design/prototypes/ruleta-r09-dispositivos.html` | `3a7dabaaef209890a2ecacb13b2c7f37c5d7ae55d4c194d0181ed64d8c83073c` |
| `design/assets/ruleta-r09-slide.css` | `29714580595fe90844d44900d67c577e2f26fcfaa73e138bf09d8e964dde1322` |
| `design/assets/ruleta-r08-inicio.js` | `8399e62dd780a1d46128218b5fe2133e3293b0db73bd025f5c024bb320d535c1` |

Verificación del prototipo: [690 comprobaciones](../design/reviews/ruleta-r09-checks.json) sin fallos
en Chromium, Firefox y WebKit. No se probaron dispositivos físicos.

## Promoción de la ruleta R07 (ventana, carrusel y menú) — aprobado, 10 de diciembre de 2026

El propietario aprueba la [revisión por dispositivo](../design/prototypes/ruleta-r07-dispositivos.html),
que incluye la tarjeta del menú de R06:

- Ventana al entrar a la tienda (todas las páginas salvo la propia ruleta) con la tarjeta de la
  promoción: tres frascos de perfumes participantes (uno por familia) con el icono de la ruleta,
  «Promoción», «Gira la ruleta y gana un decant gratis.», la regla de $50, tres pasos con iconos y
  «Ir a la ruleta» / «Ahora no» / cerrar. Una vez cerrada se recuerda en el navegador y no vuelve; no
  se abre si ya hay otro aviso abierto.
- Mensaje `prize-wheel` en el carrusel de Inicio, gestionable en Configuración → Inicio y mensajes,
  con la rotación diaria de una foto por familia.
- Tarjeta de la promoción al inicio del menú principal de la tienda.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/ruleta-r07-inicio.html` | `b702d0eb201b691d78facce6613a6a2550d00278096315ea7224a7d65d042585` |
| `design/prototypes/ruleta-r07-inicio-en.html` | `2c5b3b28adb9c25d1cab704a27da9d58d696445a40a0b209f767d5ce425c43ee` |
| `design/prototypes/ruleta-r07-dispositivos.html` | `9a35433c6f395662802be76d973e164988a45e1cc2d12a5403668b3011b0aef7` |
| `design/assets/ruleta-r07-tienda.css` | `2508d9d7c3de4942087ef9d93f2d4c41eea50a522991c62d5bef73308cd81b9a` |
| `design/assets/ruleta-r07-tienda.js` | `498d6387b662ac2177e730db612b89f840b6b960a88cfc504f1f5c3fbd0fc959` |
| `design/assets/ruleta-r07-promo.css` | `a34c0c4bdb39768cdb3d41d28622a0fcb31cfa9bf191ef870d075ac82d1f3deb` |
| `design/assets/ruleta-r07-simulacion.js` | `a46acec695e2f3079156e4d7bb4b2f35de6af188679d6399a2d25b3ce5a8532a` |
| `design/assets/ruleta-r06-menu.css` | `bd29031b8759d24d576fa0646d21fd4120641d503772b655e46389f5b1c95805` |

Verificación del prototipo: [1116 comprobaciones](../design/reviews/ruleta-r07-checks.json) y
[666 de la tarjeta del menú](../design/reviews/ruleta-r06-checks.json) sin fallos en Chromium, Firefox y
WebKit. No se probaron dispositivos físicos.

## Ruleta de premios R05 — aprobado e integrado, 10 de diciembre de 2026

El propietario aprueba la [revisión por dispositivo](../design/prototypes/ruleta-r05-dispositivos.html)
de la ruleta de premios tras cinco revisiones (R01 a R05, registradas en `design/README.md`):

- Tienda (`/es/prize-wheel`, `/en/prize-wheel`): franja horizontal de perfumes reales que en reposo
  avanza despacio (con «Pausar») y al girar se desplaza unos 6,5 s, frena y se detiene con el premio
  bajo la marca central. La franja mezcla por igual las tres familias; el premio se sortea con las
  probabilidades del panel. Todas las tarjetas llevan la franja champagne. Sin probabilidades ni ml
  visibles para el cliente («decant gratis»). Código RUL-XXXX-XXXX con mensajes de formato,
  inexistente, vencido y demasiados intentos; un solo giro por código; un código usado muestra el
  premio guardado. Al terminar, el premio se amplía en pantalla con foto, marca, nombre, familia,
  público, descripción si existe, código y «Reclamar premio por WhatsApp»; al cerrarla sigue en la
  página, centrada en el teléfono. «Cómo funciona» en tres pasos.
- Acceso: enlace «Ruleta» en la cabecera (en dos filas entre 768 y 1199 px), mosaico «Ruleta de
  premios» en el menú principal y enlace en el pie; sin franja blanca entre la ruleta y el pie.
- Panel (sección «Ruleta» con el marco oscuro de Inventario R05): resumen por estado; generar código
  con referencia opcional (sin pedido), medida 3, 5 o 10 ml y vencimiento; copiar código y mensaje
  para el cliente; lista con búsqueda y estado (sin usar, usado, reclamado, vencido); detalle con
  referencia, medida, fechas, premio, probabilidades y participantes del giro, historial y «Marcar
  como reclamado» con confirmación; pestaña Probabilidades por familia (inicio 80 / 17 / 3, suma
  exacta de 100 %) con barra proporcional y franja de muestra.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/assets/ruleta-r01-panel.css` | `cc03f89185a248470fbe543ae8c9d637611faa80093237525eeceb24c600c63e` |
| `design/assets/ruleta-r01-rueda.js` | `fa6f3f69440c86126ce5db383bff9505a338156617f4e471d9a3916dfeaec371` |
| `design/assets/ruleta-r01-tienda.css` | `d0389b9aa735f17c2f2d7509507442a71f84060cd23b00f7013283950d84cf63` |
| `design/assets/ruleta-r01-tienda.js` | `31e3a30547ce7da6b151ec1f1131ae683357a345480d14f73a284d504fb38065` |
| `design/assets/ruleta-r02-panel.css` | `92078714a1b1b8d08b210646691b16a7e0bee00574afa4d23ecf26b018cb3a56` |
| `design/assets/ruleta-r03-catalogo.js` | `638c4e05f5d92c52eac6784e8341d9f66b61700dab6fe0cd1a5427b21ae5ae3a` |
| `design/assets/ruleta-r03-ruleta.css` | `898ece16dafb63151f5277b49f3f4d7cd38011bd449aceac2f2cbbf402339a77` |
| `design/assets/ruleta-r03-simulacion.js` | `aec21e1d2e520c82639507c08e497af2260fa2d879cceb0320b7b0b7fbd239e8` |
| `design/assets/ruleta-r04-acceso.js` | `8399a69b9c43535a6ed24ab12735e0ea760466a92c6bdb39c565704697b36461` |
| `design/assets/ruleta-r04-panel-marco.css` | `279c0f2018fd96ea6a27632bf1bef007d1efcf71acdc92287c277397622e7857` |
| `design/assets/ruleta-r04-panel.css` | `877f10c78c667ad4f2d2caad649eb86da7e849cf88d0ca709c113c49e2b2235d` |
| `design/assets/ruleta-r04-ruleta.css` | `d72672e024569ff109498dc034c983f20b478469a772a924da2a50597e2d105b` |
| `design/assets/ruleta-r05-carrete.js` | `7867ce6f1027c7ba33e507326378f954ef0b2bc95b44f0d6dd671520ad483358` |
| `design/assets/ruleta-r05-panel.css` | `aee8b5639915aa6e5f84204d74390a564838640043d41b53caf5ffa5e8d247b9` |
| `design/assets/ruleta-r05-panel.js` | `e744aafaf2fe03a7db44fb2fe3272accfc93d96324df475e5e406c2337d28e56` |
| `design/assets/ruleta-r05-ruleta.css` | `f6d8b904d721ca630d720cedc083be3c5b19852f3129b6f7989834ceabd84031` |
| `design/assets/ruleta-r05-ruleta.js` | `f573d132489f9e8e521fa56e1ae313ea76b4310999c8bc33cebca3b55ced88dc` |
| `design/prototypes/ruleta-r05-dispositivos.html` | `6c737cd65eb7b620ff39efb7619b20a42ec67522bfd28ad46ce3dfd0378c5036` |
| `design/prototypes/ruleta-r05-panel-en.html` | `b46186687ae161d118dd77fd496b6361b47f284c49e897c23c95e6ffdc7fbdb9` |
| `design/prototypes/ruleta-r05-panel.html` | `ac954b5c285b7f883750366b25d452b4ad4877d42255d12a1568ddb051ec7f7c` |
| `design/prototypes/ruleta-r05-ruleta-en.html` | `46229dbeb86a15053b43f64729c5026d48cfa0df5e44f8712451b8da05ac4257` |
| `design/prototypes/ruleta-r05-ruleta.html` | `c38438449eb7f5091d59974bc31548aacdac321b09f9037647ef28c6c06eaef8` |

Verificación del prototipo en `design/reviews/ruleta-r05-checks.json`: 8820 comprobaciones en
Chromium, Firefox y WebKit más los ajustes posteriores (4620 de maquetación con tres tamaños de
texto, 666 de la tarjeta centrada, 294 sin ml en la tienda y 216 del pie), todas sin fallos. No se
probaron dispositivos físicos. El propietario aprueba también el módulo `prizes`
(`docs/ARCHITECTURE.md`, 10 de diciembre de 2026) y se integra en `/[locale]/prize-wheel` y
`/[locale]/admin/prize-wheel`. Verificación de la implementación:
[498 comprobaciones de punta a punta](../design/reviews/ruleta-implementacion-checks.json) sin
fallos en Chromium, Firefox y WebKit, con servidores y base temporales.

## Retiro de Productos del panel — aprobado, 10 de diciembre de 2026

El propietario pide eliminar Productos del panel porque Inventario ya realiza sus acciones. Se
quita el enlace del menú lateral y las páginas de Productos; `/admin` y el inicio de sesión
abren Inventario. El resto del panel no cambia de aspecto. Cumple lo previsto en Inventario
unificado R05 (retirar Productos cuando la cobertura estuviera completa).

## Filtros R01 y lista de Perfumes completos — aprobado, 10 de diciembre de 2026

El propietario pide un botón de filtros, botones de filtro simétricos y la lista de Perfumes
completos en tarjetas como las de Decants, con el detalle a la derecha en computador y bajo la
tarjeta en celular. Elige aplicar los filtros en Decants y Perfumes completos. Revisa la
[revisión por dispositivo](../design/prototypes/filtros-r01-dispositivos.html) y aprueba:

- Buscador con botón «Filtros» del mismo alto y contador de opciones elegidas; panel plegable
  con Familia y Público en dos columnas desde 34rem de ancho del formulario, botones de igual
  ancho (fila de cuatro o dos por dos), orden y «Más filtros». Escape cierra el panel.
- Perfumes completos conserva el carrusel R05 y añade la lista de tarjetas. Desde 840 px la
  lista pasa a la izquierda y el detalle aparece a la derecha; en pantallas más estrechas se abre
  bajo la tarjeta (patrón de Decants R06). Elegir una tarjeta gira también el carrusel.
- Etiqueta «Agotado» de las tarjetas arriba a la derecha, sin tapar el nombre, y tarjetas de
  igual altura por fila. Sustituye la posición bajo el precio de la variante D del 6 de
  diciembre; el resto de la variante D no cambia.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/filtros-r01-completos-en.html` | `b13d127c9d158178b71ec80ec7a8793d0c864bbc7e006a743b94b22b5e9f43f6` |
| `design/prototypes/filtros-r01-completos.html` | `8d8aa426dc26bb7d05657e489fa478e7d3516c0fb967e77fbc065884ecf64339` |
| `design/prototypes/filtros-r01-decants-en.html` | `d249219ca243191234eee4a9d745558f17f1d87de72070fb99348bf9b2e08935` |
| `design/prototypes/filtros-r01-decants.html` | `28e7842a28f32953103a15a8c694b7fe652566ba19d73eadfed7b268a7507b50` |
| `design/prototypes/filtros-r01-dispositivos.html` | `b65a021db13b0c22138da46ddf0bac527fe5170dc6363c041b7e68f74be2c9a1` |
| `design/assets/filtros-r01-simulacion.js` | `010c5f73b5176b95ee0f23701fb26b34da8a46f0491a5c92ec7d3a17ffe590fc` |
| `design/assets/filtros-r01-tienda.css` | `36127c0fc34ab9f50c744efb162d76541b571094377171b0bf5db510fbb0b46a` |
| `design/assets/filtros-r01-decants.js` | `b53b45ed349582296cdb507cf559a50471827c1e17c3a4354e86c54e25fb647c` |
| `design/assets/filtros-r01-completos.js` | `46b2217f17913de457d016169da98f603b0a9e9c74f3e08904882a1c23ec447e` |

Verificación del prototipo: 702 comprobaciones en Chromium, Firefox y WebKit sin fallos (dos
páginas, ES/EN, texto muy grande, 13 anchos de 320 a 3840 px, lista, filtros abiertos y perfume
elegido; sin desbordes, botones de igual ancho, filas simétricas, detalle según el ancho,
etiqueta sin tapar el nombre, sin errores ni recursos faltantes). No se probaron dispositivos
físicos.

## Avisos de Inventario según CART_REQUIRES_STOCK — aprobado, 7 de diciembre de 2026

El propietario aprueba que la visibilidad de perfumes completos dependa de
`CART_REQUIRES_STOCK` (regla en `docs/ARCHITECTURE.md`, 7 de diciembre de 2026) y que la ficha
de Inventario lo refleje con un ajuste de texto en la vista R05 ya aprobada, sin cambios de
estructura ni estilos. Con `true` se conservan todos los avisos. Con `false` no se muestran
«Sin unidades: no se muestra en la tienda hasta reponer», «Empieza con 0 unidades…», «La
reserva no alcanza…» ni «Ninguna medida de perfume completo está a la vista» por falta de
unidades; el aviso de agotado manual se mantiene. Sustituye la decisión para la tienda del
20 de noviembre de 2026 registrada en «Inventario del panel R03».

## «Agotado» en rojo R01, variante D — aprobada, 6 de diciembre de 2026

El propietario pide que la etiqueta de agotado resalte más y se mezcle con rojo. Revisa tres
propuestas en el [comparador](../design/prototypes/agotado-r01-propuestas.html) y pide combinar
la B (contorno rojo) con los detalles de la C (tarjeta atenuada). Resultado, variante D
(`agotado-r01-tienda.html?v=d`):

- Etiqueta «Agotado» con fondo rojizo oscuro, borde, punto y texto rojo claro `#FF8A80`
  (8,6:1 sobre negro), colocada bajo el precio de la tarjeta para no tapar nombres largos.
- Tarjeta agotada con borde rojizo, franja roja `#C62828` a la izquierda y foto en gris atenuada.
- Botón «Agotado» del perfume abierto con contorno y texto rojo claro, sin la opacidad de
  desactivado; la foto del perfume abierto también pasa a gris.
- Se añade el rojo como color de estado (agotado), sin cambiar los tokens de marca.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/agotado-r01-tienda.html` | `c07376a50741c739a6482ec9186ab8096d37896230e619ced4cb35dede6ed984` |
| `design/prototypes/agotado-r01-tienda-en.html` | `9460ba34813dee12219b5bbc9fa39730d2419a2cbd3b4d3727a1af7bb7f08813` |
| `design/prototypes/agotado-r01-propuestas.html` | `48bb1b21c9065844c453bcc5c365a9b503780b0dba96bb49639aeee5a517bdac` |
| `design/assets/agotado-r01-propuesta.css` | `defdc94e40ccb85c6be02028e633023554e33d88055eaf30b03125d654fb1b38` |
| `design/assets/agotado-r01-propuesta.js` | `9e2bd8054d23bf54fdfed189d778664c7dd1be010f0b07133955b7bfa9b90223` |
| `design/assets/agotado-r01-simulacion.js` | `1c224f67cc45ebb6c04c9922b4fbe64c2f046be7891a7c85420c28ce3adce5a7` |
| `design/assets/agotado-r01-tienda.css` | `8dcc0a4d66c4df82cf28e9d7656b29185abc283b355b1d854e1b55bd79aa3208` |
| `design/assets/agotado-r01-tienda.js` | `4302aa320014c3faab55eb2ae879def00a12a2dbcdd539b223db6ec28ef7e1ea` |

Verificación del prototipo: A, B y C con 2646 comprobaciones y D con 882, en Chromium, Firefox
y WebKit (ES/EN, 17 anchos de 320 a 3840 px, texto muy grande, alto contraste, contraste de
etiqueta y botón de al menos 4,5:1, etiqueta sin tapar texto). No se probaron dispositivos
físicos.

Integrado el mismo día. `global.css`: colores de estado `--color-state-soldout` y
`--color-state-soldout-ink` en `@theme`, estilos de la tarjeta agotada, de la etiqueta y de
`.studio-add[data-soldout]`. `studio.ts` y `cylinder.ts` marcan el botón con `data-soldout`; en
Perfumes completos solo cambia el botón (allí no hay etiqueta y la foto no se atenúa). La ficha
del producto, de fondo claro, no cambia. Sin cambios de backend ni dependencias.
Verificación: tienda temporal en 42 combinaciones (tres motores, 320 a 3840 px, texto normal y
muy grande) sin desbordes ni texto tapado; `bun run test:app` 120 aprobadas y perfil solo
WhatsApp 24, sin fallos; 32 unitarias, Astro check, ESLint y Prettier. `application.spec.ts`
comprueba color, posición y franja de la etiqueta y el botón; `application-images.spec.ts` carga
existencia de decant para medir la foto de un perfume disponible, porque la de uno agotado se
atenúa a propósito.

## Pedido mínimo de decants R01, variante B «Medidor» — aprobada, 6 de diciembre de 2026

El propietario pide un pedido mínimo de $15 para decants, avisado la primera vez que se entra a
Decants y recordado en el navegador solo al aceptar, y la comprobación en el carrito. Entre las
tres propuestas del [comparador](../design/prototypes/minimo-r01-propuestas.html) elige la B
(`minimo-r01-tienda.html?v=b`): hoja inferior con barra hacia $15 y medidor permanente en el
carrito. Pide que con un monto menor no se permita enviar por WhatsApp y que el mensaje aclare
que el valor del envío no cuenta; se ajusta el texto antes de registrar la aprobación.

Decisiones de negocio confirmadas en la conversación:

- El mínimo se calcula solo con la suma de decants en productos, sin envío. Un carrito con solo
  perfumes completos no tiene mínimo.
- Se aplica a «Continuar por WhatsApp» y a «Continuar con la compra»; el backend no genera el
  enlace de WhatsApp ni crea el pedido si no se cumple.
- $15 queda fijo en el backend; cambiarlo requiere una actualización del sistema.

Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/minimo-r01-tienda.html` | `266a4085bd575376d52e2aa251c2ffd09e83d1c1547ae6f83525c3cb214014b9` |
| `design/prototypes/minimo-r01-tienda-en.html` | `6bb714ffb14d30361199ec0bc1eae98102468c23a14185c4f7be6383f003a23f` |
| `design/prototypes/minimo-r01-propuestas.html` | `0cb1adc9fae3dff02ef33a472b63e5edc08ea45595868790bc0d476851e69b2d` |
| `design/assets/minimo-r01-propuesta.js` | `17d090ced0dcbc3c42cffe28c7e3cd5c6dd4d2e8a1999a1a26a9b7d8aaebdf1d` |
| `design/assets/minimo-r01-propuesta.css` | `2b56cf248778b94efbcb0d07904e4b04afd2e5b089365850b3e1a1023f6f2c95` |
| `design/assets/minimo-r01-simulacion.js` | `a0201ad65ef6b6e92393f27ed5a766694a8064ad494ea890e8f9e99cd70dc98c` |
| `design/assets/minimo-r01-tienda.css` | `f29c19835e6765bb1c6514bb7402f4ed101cc392142497cc2d7475fc6643a31b` |
| `design/assets/minimo-r01-tienda.js` | `f94d1f8b0be88b3348b032e9ba64fae9f332ae800ee69584e828516e761ed745` |

Verificación del prototipo: 3084 comprobaciones en Chromium, Firefox y WebKit (tres propuestas,
ES/EN, 17 anchos de 320 a 3840 px, texto muy grande, alto contraste, teclado, aceptar, cancelar y
carrito bajo y sobre el mínimo), más el bloqueo de ambos botones de la variante B tras el ajuste.
No se probaron dispositivos físicos.

Integrado el mismo día. Backend: `DECANT_MINIMUM`, `decant_subtotal`, `decant_shortfall` y
`ensure_decant_minimum` en `cart/domain/policies.py`; la cotización del carrito devuelve
`decant_subtotal`, `decant_minimum` y `decant_shortfall` y omite `whatsapp_url` si falta el
mínimo; `checkout/quote` y `orders` responden 422 `DECANT_MINIMUM`, también ante una cotización
firmada que no lo cumpla. Frontend: aviso `DecantMinimum.astro` y `decantMinimum.ts` en Decants
(clave `beront.decantMinimum.v1`; el script se importa desde `studio.ts` para no quedar
incrustado y bloqueado por la CSP de producción; al cerrar, el foco pasa a `#main`), medidor y mensaje en `CartDialog.astro` y `dialog.ts`, icono
`check`, textos en `i18n/commerce.ts`, error `DECANT_MINIMUM` y estilos en `global.css`. Sin
migraciones ni dependencias nuevas. Diferencia deliberada: los importes del carrito usan el
formato de la tienda (`$15.00`); el aviso conserva «$15».

Verificación: backend 236 pruebas (unitarias, arquitectura e integración con PostgreSQL temporal)
y Ruff; frontend 32 unitarias, Astro check, ESLint y Prettier; `bun run test:app` 120 aprobadas
y el perfil solo WhatsApp 24, ambos sin fallos en Chromium, Firefox y WebKit (aviso, cancelar,
Escape, aceptar, tamaños de 320 a 3840 px con texto muy grande, carrito mixto, bloqueo de
WhatsApp y de la compra). La configuración de Playwright parte con el aviso aceptado; las
pruebas del aviso lo reinician. No se probaron dispositivos físicos.

Ajuste del propietario, 6 de diciembre de 2026: en computadoras (desde 840 px) el aviso se
muestra en el centro de la pantalla, con entrada suave, en lugar de la esquina inferior derecha;
en celular sigue como hoja inferior. Aplicado en `global.css` y en el prototipo
(`design/assets/minimo-r01-propuesta.css`, SHA-256
`ddbe01d2e837b87bbcd9886b129061dd22b792244b3b51778554a4b527ca86c2`). Verificado centrado en
Chromium, Firefox y WebKit de 840 a 3840 px y perfil solo WhatsApp: 24 pruebas aprobadas.

## Menú R01, «Iniciar sesión» — aprobado e integrado, 3 de diciembre de 2026

El propietario pide poder entrar como administrador desde el menú. En la tienda en modo solo
catálogo la sección «Administración» del menú no se mostraba. Elige mostrar siempre esa sección,
con la primera opción llamada «Iniciar sesión», y pide que tenga el mismo tamaño que las demás
opciones. Aprueba en la conversación el prototipo
[menu-r01-dispositivos.html](../design/prototypes/menu-r01-dispositivos.html) (página de Inicio
real compilada, con la sesión simulada) y la revisa también en una demo local completa con una
cuenta de prueba. Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/menu-r01-dispositivos.html` | `8d21fc66758a9efa928df30de73f511e2d9b0c062e3059c1ec76efdf3c89bd99` |
| `design/prototypes/menu-r01-menu.html` | `1903408f1cad4b904f0ed7cb2d90bab41dd6bff6ad55df6f43dfd51bf4eb33dc` |
| `design/prototypes/menu-r01-menu-en.html` | `07ec930bf2c976a7f0f07ca19fff0263c4b6517f1f957288f88182a4c6adc1ef` |
| `design/assets/menu-r01-propuesta.js` | `ac88c5443c67b15cce42e02e35fec926203b5f3898f77fdb1bd929cfb607122b` |
| `design/assets/menu-r01-propuesta.css` | `545c7a8b3e708ba4045a684e5c5abe98d45230265f08c1a9e35973befddb6980` |
| `design/assets/menu-r01-simulacion.js` | `59c39e707da5f2a32656347c766d040d9b815a6725bca1878e736775c19bbf25` |
| `design/assets/menu-r01-tienda-0.css` | `f29c19835e6765bb1c6514bb7402f4ed101cc392142497cc2d7475fc6643a31b` |
| `design/assets/menu-r01-tienda-1.css` | `4dafe339bbee3cead1ab0136f0946cf8d14b95b0cfcc2db85ab9092cffa65d0c` |
| `design/assets/menu-r01-tienda.js` | `1a7db7905e0871cb99fcb6db1c8af5bcb5c40d5c7ac867577b229332d8d62df2` |

- La sección «Administración» se muestra en todos los modos. Sin sesión ofrece «Iniciar sesión»
  (`/{idioma}/admin/login`); con sesión, los accesos del panel según permisos y «Salir».
- En modo solo catálogo la sección usa la misma cuadrícula que la tienda: ancho completo en
  celular y el mismo ancho que cada opción en pantallas anchas. Se conservan el candado de la
  cabecera y el resto del menú. El backend sigue comprobando sesión y permisos.

Integrado en `MainMenu.astro` y en los textos `signIn` de `i18n/es.ts` y `i18n/en.ts`.
Pruebas: `application-menu.spec.ts` (etiqueta nueva) y una prueba del modo solo catálogo en
`application-whatsapp.spec.ts`. Verificación del prototipo: 996 comprobaciones en Chromium,
Firefox y WebKit (16 anchos de 320 a 3840 px, visitante y administrador, texto muy grande, alto
contraste, ES/EN y teclado); demo local: 72 comprobaciones del recorrido completo (inicio de
sesión, panel, menú con sesión, salida, Decants, carrito y perfumes completos). No se probaron
dispositivos físicos.

## Decants R06, detalle bajo la tarjeta en celular — aprobado e integrado, 3 de diciembre de 2026

El propietario pide que en celular el detalle del decant (medidas en ml, precio, foto y frasco
que se llena) se abra debajo de la tarjeta elegida, en lugar de subir al estudio y obligar a bajar
de nuevo, que se cierre al abrir otro perfume y que todo lo demás, incluida la vista de PC, quede
igual. Aprueba en la conversación el prototipo
[decants-r06-movil-dispositivos.html](../design/prototypes/decants-r06-movil-dispositivos.html)
(página real de la tienda compilada, con una capa que añade solo el comportamiento nuevo).
Huellas aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/decants-r06-movil-dispositivos.html` | `22ac881b5d508f9a758644dcb474d47a110e66bcd57df92923db2ba3b1c0818a` |
| `design/prototypes/decants-r06-movil.html` | `de9a56cdd75681b733a5447fcb1459f45478356e593bd54573903adc60dbd005` |
| `design/prototypes/decants-r06-movil-en.html` | `7a35e49fa230e442a5ee7232945f7e3df15f759214b492e73684dd8df379cd89` |
| `design/assets/decants-r06-propuesta.js` | `9fe18dbfefc026cd57b42fc53146145d1c67cbecdc3afcf0b3f76f8f4ba99ea1` |
| `design/assets/decants-r06-propuesta.css` | `bf66630b27edc58a78366cde587407b07ab129d6b35260641222b37c335278a3` |
| `design/assets/decants-r06-simulacion.js` | `a3f75023a6c4f248f3fc8a78a36e14197f82bc49e869d752c1133c5fbc25c87d` |
| `design/assets/decants-r06-tienda.css` | `4856a72f2e4397ff0a53692bbbd5884af14368b47db28a56d5b71ed498fe11e2` |
| `design/assets/decants-r06-tienda.js` | `2b4bbfe1655d05fcb9574ebf3dc66503b8a05a4e1c67413a9c7daaa8ce00b5fe` |

- Con el estudio en una columna (menos de 840 px: celular y tablet vertical) el detalle se abre
  bajo la fila de la tarjeta elegida, con la tarjeta arriba de la pantalla. Abrir otro perfume
  cierra el anterior; tocar de nuevo el perfume abierto lo cierra. En dos columnas ocupa el ancho
  completo bajo la fila.
- Desde 840 px la vista no cambia. Tarjetas, filtros, frasco, animaciones, precios y carrito se
  conservan; la apertura respeta «Reducir animaciones».

Integrado en `features/catalog/inline.ts` (colocación del detalle), `studio.ts`,
`liveFilters.ts` (el detalle sale de la lista antes de reemplazar resultados),
`DecantStudio.astro` (`id` del detalle) y `global.css`. Sin cambios de backend, datos ni
dependencias. Prueba permanente `frontend/tests/e2e/application-studio.spec.ts`.

Verificación del prototipo: 1020 comprobaciones en Chromium, Firefox y WebKit (16 anchos de 320
a 3840 px, texto muy grande, alto contraste, animaciones reducidas, ES/EN y teclado). En la
integración, WebKit recortaba el desplazamiento hacia la tarjeta cuando la página aún no tenía
altura suficiente; se repite al terminar la apertura. `bun run test:app`: 111 aprobadas y 0
fallidas en los tres motores; Astro check, ESLint, Prettier y 32 pruebas unitarias sin errores.
No se probaron dispositivos físicos.

## Inventario unificado R05, variante A — aprobado e integrado, 1 de diciembre de 2026

El propietario aprueba en la conversación el prototipo A del
[comparador](../design/prototypes/admin-inventory-comparar-nombre.html): la ficha única de
Inventario R05 con el nombre en la pestaña Datos, aplicado con «Guardar cambios». Se descarta B
(edición junto a la foto) y se retira de la aplicación el editor del nombre en la cabecera.

Vista aprobada: `admin-inventory-unificado.html?name=data`. Huellas verificadas sin cambios:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-inventory-unificado.html` | `707eab1623e55e49009b28cfabb0aa4b517b0a9a95e83553c09774dada6348ae` |
| `design/prototypes/admin-inventory-comparar-nombre.html` | `cbada21d5adbe402d15142a5d1c71e672f457e9b3b1d357dc7f9fd172726f071` |
| `design/assets/admin-inventory-unificado.js` | `b1e7cacf2958e8f410aeca3a78713c9277ec800d240484531975c5d102fe9a78` |
| `design/assets/admin-inventory-unificado.css` | `5c2e5a56f80a89c90c3d2fce89ffbee849837fd8b696c7bbb48d645a1083b516` |
| `design/assets/admin-inventory-unificado-data.js` | `d1cee6b2a5bf0f86e365125e22a6ae502f158f75326d2c968859fab449abb6b9` |

Integrado: Datos como pestaña inicial también en perfumes existentes (nombre, casa, público,
dirección, descripciones, acordes, usos y perfiles), edición de casa, visibilidad (mostrar,
ocultar, archivar y recuperar como oculto), agotado global, filtro «Archivados» y acceso al panel
de accesibilidad con la ficha abierta. Diferencia deliberada respecto al prototipo: «Publicar» no
se ofrece en un perfume archivado; primero se recupera, porque publicarlo archivado no lo haría
visible. Productos permanece en el panel hasta que el propietario apruebe su retirada.
Auditoría y verificación en [AUDITORIA.md](AUDITORIA.md).

## Comparación de edición del nombre A/B — resuelta (A) el 1 de diciembre de 2026

El propietario pide ver la propuesta anterior y la nueva antes de decidir. Se ofrece un
[comparador](../design/prototypes/admin-inventory-comparar-nombre.html) con el mismo perfume:
A conserva el campo en Datos y guarda con «Guardar cambios»; B lo sitúa junto a la foto
y guarda con «Guardar nombre». Ambas usan la misma base R05 y permiten revisión independiente
por dispositivo, idioma y accesibilidad. Esta comparación no modifica la aplicación.

Verificadas ambas variantes en 1248 estados: tres motores, ES/EN, texto normal y muy grande,
13 anchos entre 320 y 3840 px y cuatro pestañas. El comparador pasa 99 estados, ocho tamaños
de dispositivo, cambio de idioma y preferencias de accesibilidad en los dos marcos. Sin
desbordamiento horizontal ni errores JavaScript; no se prueban dispositivos físicos.
[Resultados de variantes](../design/reviews/admin-nombre-variantes-checks.json) y
[resultados del comparador](../design/reviews/admin-nombre-comparador-checks.json).

Huella SHA-256 del comparador:
`cbada21d5adbe402d15142a5d1c71e672f457e9b3b1d357dc7f9fd172726f071`.
La elección sigue pendiente; la unificación completa y la retirada de Productos no están aprobadas.

## Nombre editable junto a la foto — integrado el 21 de noviembre, retirado el 1 de diciembre de 2026

El propietario señala la cabecera de la ficha real mediante una captura y solicita editar el
nombre allí mismo, junto a la fotografía, y que el guardado se refleje en las demás vistas.
Se implementa este ajuste concreto sobre la vista vigente: «Editar nombre» abre un campo con
«Guardar nombre» y «Cancelar». La unificación completa de R05 sigue pendiente de aprobación.

El guardado reutiliza `PATCH /api/v1/admin/products/{id}` con nombre y versión; conserva el
identificador y el slug. Actualiza la cabecera, la lista y los movimientos ya cargados, sin
perder los cambios pendientes de existencias, presentaciones o fotos. Las otras vistas leen
el nombre canónico del catálogo. No se añaden rutas, dependencias ni migraciones.

Verificado: 12 pruebas de navegador en Chromium, Firefox y WebKit, con escrituras interceptadas
y simuladas; incluyen guardado, versión posterior, borrador de stock, movimientos, escape HTML,
cancelación, nombre vacío, conflicto y 156 estados de idioma, texto y ancho de 320 a 3840 px.
Pasan las 31 unitarias, Astro check, ESLint y Prettier de los archivos modificados. La consulta
de solo lectura del perfume existente confirma el mismo nombre en decants, completos, ficha
de inventario, saldos, movimientos y selección del carrito. No se renombra un perfume real
como parte de las pruebas. La regresión PostgreSQL de `test_catalog.py` se añade y se valida
con Ruff y colección, pero no se ejecuta porque su fixture inicia PostgreSQL (regla 17).

## Inventario unificado R05 — propuesta del 21 de noviembre de 2026 (aprobada con la variante A)

El propietario aclara que se mantiene **Inventario** como ficha única. Las funciones que hoy
solo existen en Productos se trasladarán a Inventario; el acceso y las vistas duplicadas de
Productos se retirarán únicamente cuando la cobertura esté completa e integrada y verificada.
Se conserva el módulo de catálogo y sus contratos utilizados por la aplicación.

Decisión de negocio confirmada: **archivar y recuperar para todos los perfumes**, sin borrado
definitivo. R05 propone recuperar como oculto, con publicación posterior explícita.

- Nombre editable en la cabecera, junto a la foto. Datos de perfumes existentes y nuevos:
  casa, público, dirección, descripciones ES/EN,
  acordes, usos y perfiles obtenidos de las opciones configuradas. Se conserva la edición de la
  casa y su categoría, avisando que afecta a todos sus perfumes.
- Visibilidad: mostrar u ocultar, marcar todo el perfume agotado y archivar. Los cambios de la
  ficha se aplican al guardar. Los archivados tienen un filtro propio y acción de recuperación.
- Se mantienen existencias, movimientos, presentaciones y fotografías en la misma ficha.
- El panel de accesibilidad es único y se traslada a la cabecera de la ficha mientras está
  abierta, para poder utilizarlo también en móvil y volver a la cabecera general al cerrarla.

[Revisión por dispositivo](../design/prototypes/admin-inventory-unificado-dispositivos.html),
[vista completa](../design/prototypes/admin-inventory-unificado.html) y
[comprobaciones](../design/reviews/admin-inventory-unificado-r05-checks.json).
R04 se conserva. R05 es una simulación en memoria; no conecta con la API ni modifica datos
comerciales. La edición del nombre en cabecera ya se incorpora al producto por la solicitud específica
anterior; el resto de la propuesta todavía no está integrado.

Verificado: 624 estados (tres motores, ES/EN, texto normal y muy grande, 13 anchos entre 320 y
3840 px y cuatro pestañas) sin desbordamiento horizontal ni errores JavaScript. Flujos de
renombrar, ocultar, archivar, recuperar, publicar, editar casa, crear borrador, validación de
nombre y preferencias de accesibilidad comprobados en el prototipo. Navegación por teclado
verificada; no se prueban dispositivos físicos ni mandos de televisión reales.

Huellas de la propuesta pendiente:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-inventory-unificado.html` | `707eab1623e55e49009b28cfabb0aa4b517b0a9a95e83553c09774dada6348ae` |
| `design/prototypes/admin-inventory-unificado-dispositivos.html` | `978ff5b07324f5ab8f0847cbdee425d3969bfe08415e2c5483c5b395858661dd` |
| `design/assets/admin-inventory-unificado.js` | `b1e7cacf2958e8f410aeca3a78713c9277ec800d240484531975c5d102fe9a78` |
| `design/assets/admin-inventory-unificado.css` | `5c2e5a56f80a89c90c3d2fce89ffbee849837fd8b696c7bbb48d645a1083b516` |
| `design/assets/admin-inventory-unificado-data.js` | `d1cee6b2a5bf0f86e365125e22a6ae502f158f75326d2c968859fab449abb6b9` |

## Corrección del filtro de presentaciones del inventario — 21 de noviembre de 2026

El propietario solicita corregir que un perfume con decants y completos solo aparezca en
uno de los apartados. El guardado conserva ambos tipos; el filtro «Solo decants» excluía
los perfumes que también tenían completos. Se corrige a «Con decants» / «With decants» y
se filtra por presencia de decants, conservando la composición visual aprobada. El prototipo
vigente y el panel comparten la corrección. Nueva huella de `design/assets/admin-inventory.js`:
`1231fee8d5bac09361646fdad848797c1b1cde71d1132a1455e3d4561a9ed29b`.

Verificación sobre los servidores activos y datos existentes, sin crear productos ni ajustar
existencias: reproducción del fallo y corrección en Chromium, Firefox y WebKit; filtros ES/EN
en 11 anchos de 320 a 3840 px (66 estados), sin desbordamiento horizontal; el perfume con
ambos tipos aparece también en los dos catálogos públicos. Pasan las 31 pruebas unitarias,
Astro check, ESLint y Prettier de los archivos modificados. Se amplía la regresión de
`frontend/tests/e2e/application.spec.ts`; la suite integrada completa no se ejecuta porque
su harness inicia servidores, reservado al propietario por la regla 17 de `AGENTS.md`.

## Acceso administrativo en la cabecera R01 — aprobado e integrado el 21 de noviembre de 2026

El propietario aprueba el prototipo y pide integrarlo. Huellas SHA-256 aprobadas:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/header-admin-access.html` | `fe4771938b9295c0f3978fea1c77afb7a35a6740a854a9539f917c2967f42fce` |
| `design/prototypes/header-admin-access-dispositivos.html` | `c8d2e19ca8a545171b4d3cdbd95b3e3cbca206badb2c98cddc2ef80e10f493cd` |
| `design/assets/header-admin-access.css` | `723d741f0e22ec17684636dfca26af02932be093a67cdc4aebc9aee928935669` |
| `design/assets/header-admin-access-site.css` | `bb808bf08cfd90199267156ba23b425864dec7112cc1b5163c3143306ee75e97` |

Integración: `SiteLayout.astro` (enlace a `/{idioma}/admin` con el icono `lock`) y estilos en
`global.css` junto al botón de accesibilidad.


El propietario pide un botón para entrar al login y al panel. Elige un icono en la cabecera junto
al carrito, visible para todos. Prototipo: `design/prototypes/header-admin-access.html` y
revisión por dispositivo `header-admin-access-dispositivos.html`, con la cabecera y los estilos
compilados de la tienda vigente (`design/assets/header-admin-access-site.css`) y el botón en
`design/assets/header-admin-access.css`.

- Botón circular con candado entre accesibilidad y carrito, mismo tamaño y borde que el de
  accesibilidad (44 px; 40 px bajo 600 px; 36 px bajo 360 px). Abre `/{idioma}/admin`: sin sesión
  el panel redirige al login y con sesión entra directo. Se conservan los accesos del pie y del menú.
- Para que quepa entre 600 y 839 px el espacio entre botones de la cabecera baja a 8 px (4 px con
  texto muy grande).

Verificación: 288 estados (16 anchos de 320 a 3840 px, texto normal, grande y muy grande, ES/EN,
Chromium, Firefox y WebKit) sin desbordamiento y con el botón alineado al de accesibilidad.

Ajuste técnico del 1 de diciembre de 2026, pendiente de confirmación visual del propietario: en la
tienda real, con «Mi pedido» visible, la cabecera de tres columnas desbordaba 9 px entre 768 y
839 px con texto muy grande. En ese caso el carrito usa la forma de solo icono que ya tiene bajo
768 px (círculo de 44 px con el contador superpuesto). Verificado sin desbordamiento, sin
solapamientos y con los botones circulares en 1188 estados (22 anchos de 320 a 1920 px, tres
tamaños de texto, seis vistas públicas ES/EN, Chromium, Firefox y WebKit).

## Procesamiento de fotos subidas y vista en la tienda — 20 de noviembre de 2026

El propietario pide que el servidor procese las fotos subidas para que queden como las demás,
en decants y perfumes completos, y ver cómo se vería un producto nuevo en el resto de la tienda.
Decide: quitar fondos lisos y avisar si el fondo no es liso; recorte al frasco y 1200 px de alto
sin ampliar; ver Inicio, Decants, Completos, ficha y carrito.

Implementado en `catalog/infrastructure/images.py` (Pillow, sin dependencias nuevas) para las
fotos de la ficha y de la biblioteca; comprobantes e importaciones quedan como estaban. Pruebas
con fotos de proveedor: Neptune's Trident, 9 AM Dive, 9 PM Night Out, Most Wanted Intense,
Khamrah Qahwa, Angham Second Song y Dunescape quedan equivalentes a los recortes aprobados;
Triumph of Bacchus conserva dos puntos mínimos en las esquinas de la base y Most Wanted Parfum
conserva una sombra de color pegada al frasco. En esos casos la foto se ve en la pestaña Foto y
se puede reemplazar o quitar antes de guardar.

Vista en la tienda: entorno temporal con PostgreSQL propio, semilla vigente y un producto de
prueba («Angham Second Song · prueba», mismos precios que el original de la semilla) creado por
la API con la foto original del proveedor. Backend 5099 y tienda 4399; la fecha del Inicio se
fijó en ese entorno en un día en que la rotación diaria elige al producto nuevo. Sin cambios en
las vistas aprobadas ni en la base o los servidores del propietario.

## Fotos subidas sin quitar fondo — 20 de noviembre de 2026

El propietario pide retirar la eliminación automática del fondo porque subirá las fotos ya
tratadas. El servidor conserva el recorte de márgenes transparentes y la altura de 1200 px sin
ampliar; una foto opaca se guarda con su fondo y solo se reduce. Se eliminan el código de
eliminación de fondo y sus pruebas; 219 pruebas del backend pasan.

## Implementación del inventario R03/R04 en el panel — 20 de noviembre de 2026

Corrección de responsividad (mismo día, tras la observación del propietario de que el prototipo
se veía distinto en VS Code): el prototipo y el panel abrían la ficha a pantalla completa entre
840 y 1059 px y entre 1200 y unos 1250 px, contra lo aprobado («lista a la izquierda y ficha a la
derecha desde 840 px»). Ahora se ven lado a lado desde 840 px con un umbral en rem que respeta
el tamaño de texto, y el marco del panel de Inventario reproduce el del prototipo (barra de
15rem desde 1200 px, solo iconos entre 840 y 1199 px, oculta en móvil con el menú inferior, y
escala para monitores y televisores). Sin cambios de diseño. Nueva huella de
`design/assets/admin-inventory.css`: `cbaad4c5344dacc0bcb2b496c83037e00077bea5a5dd22744d1746847c662047`. Verificado: 720 estados del panel (16 anchos,
cinco vistas, texto normal, grande y muy grande, Chromium, Firefox y WebKit) sin desbordamiento
ni objetivos menores de 44 px, y paridad de modo y barra lateral con el prototipo en 21 anchos.

Construido sobre la aplicación real, primero el backend y luego la vista:

- Backend: `inventory/application/product_sheets.py` y rutas `GET/POST /admin/inventory/products`
  y `PUT /admin/inventory/products/{id}` (contrato en `docs/ARCHITECTURE.md`). Guardado «todo o
  nada» en una unidad de trabajo con versiones, motivo obligatorio y clave de operación; sin
  funciones SQL ni migraciones nuevas. Catálogo público: perfumes completos sin unidades o
  agotados ocultos (sustituido el 7 de diciembre de 2026: sin unidades solo con
  `CART_REQUIRES_STOCK=true`). Pruebas: 9 nuevas de la ficha y ajustes de 4 existentes al cambio de regla.
- Frontend: `pages/[locale]/admin/inventory.astro`, `features/admin/inventory.ts`,
  `shared/i18n/inventory.ts` y `shared/styles/admin-inventory.css` (clases `inv-` derivadas del
  prototipo aprobado). `AdminLayout` acepta `theme="dark"` solo para esta vista. Las fotos se
  suben a la biblioteca, el servidor las procesa y se vinculan al guardar.
- Verificación en la tienda temporal (base y servidores propios, sin tocar los del
  propietario): flujo completo con guardados reales (existencias con motivo, precio, medida
  nueva, ocultar, foto procesada, conflicto de versión, movimientos filtrados, crear borrador y
  publicar) y 420 estados de 320 a 3840 px en Chromium, Firefox y WebKit con texto normal y muy
  grande más alto contraste, sin desbordamiento ni objetivos menores de 44 px.

## Inventario del panel R04: nuevo perfume — aprobado el 20 de noviembre de 2026

El propietario aprueba R04 (creación de perfumes, ajustes de simetría y acciones de foto) y pide
construir R03 y R04 en el panel real. Decide guardar la ficha en una sola transacción («todo o
nada») y probarlo primero en la tienda temporal. Huellas SHA-256 de la versión aprobada:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-inventory.html` | `cefb754bb60d831cda734ceab19a10f48698da437b21329bc56225218d9058a5` |
| `design/prototypes/admin-inventory-dispositivos.html` | `7b968dcde99dac03e74cb114ce4978b51ab6d6a63db361a8cc105b4313568c7e` |
| `design/assets/admin-inventory.css` | `6cb1e23ddbee7ce494c44291746180fe2d0afd36f7f0b4e39912d4c204fa9d2e` |
| `design/assets/admin-inventory.js` | `67e028c789907b8210b95b1a4be96cf91bf8622f44c88f23b215513495ca7611` |
| `design/assets/admin-inventory-data.js` | `4178648cb16d6bd59c38546785e40b988db75385d8d31b8899c9e65269bfd4f0` |


El propietario pide añadir la creación de perfumes para decants y perfume completo. Decide:
botón «Nuevo perfume» dentro de Inventario, existencias iniciales con motivo automático y dos
salidas, «Guardar borrador» o «Publicar». Se amplía el prototipo aprobado R03 sin cambiar su
edición: la ficha de creación reutiliza el mismo diseño, con la pestaña nueva «Datos».

- Datos: casa existente o «Nueva casa…» (nombre y categoría; la categoría del perfume se toma
  de la casa), nombre y público. En «Más detalles»: dirección en la tienda (generada desde casa
  y nombre, editable) y descripciones ES/EN. Acordes, usos y perfiles quedan anunciados para
  cuando estén configurados; el prototipo no inventa opciones.
- Presentaciones: decants y perfume completo escribiendo ml y precio, como en la edición.
- Existencias: reserva inicial en ml y unidades por perfume completo, con los controles a la
  derecha; se registran como «Existencia inicial» con responsable y fecha.
- Foto: igual que en la edición.
- Validación: casa, nombre, público y dirección son obligatorios para guardar; se rechazan casa,
  perfume y dirección duplicados. Publicar exige además una presentación y una foto; el pie de la
  ficha indica lo que falta. Los borradores llevan la etiqueta «Borrador», aparecen en el filtro
  «Borradores» y su ficha muestra «Publicar».

Ajuste de simetría en Datos (mismo día, a petición del propietario): el campo del nombre se
estiraba a la altura de la fila de «Casa» y su nota de categoría. Ahora cada campo se alinea
arriba con su altura propia; el nombre ocupa todo el ancho y debajo van «Casa» y «Público» lado a
lado, con los paneles de casa nueva y «Más detalles» a todo el ancho. La dirección en la tienda
solo se marca como error si se editó a mano. Verificado en Chromium, Firefox y WebKit: 252 estados
de 320 a 3840 px con texto normal y muy grande, con alturas iguales y sin desbordamiento.

Fotos (mismo día, a petición del propietario): la pestaña Foto, en edición y en creación, separa
«Foto seleccionada · n de m», con cuatro botones del mismo ancho («Reemplazar foto» subiendo un
archivo, «Reemplazar desde la biblioteca», «Hacer principal» y «Quitar foto»), de «Añadir otra
foto». Reemplazar conserva la posición y el texto alternativo y se permite aunque haya cinco
fotos; quitar no borra la foto de la biblioteca. Los cambios se aplican al guardar y «Descartar»
los revierte. Verificado en Chromium, Firefox y WebKit: 17 comprobaciones por navegador y 252
estados de 320 a 3840 px con texto normal y muy grande, sin desbordamiento ni objetivos
menores de 44 px y sin errores de consola.

Backend necesario antes del frontend: decidir si la creación completa (perfume, presentaciones,
fotos y existencia inicial) es transaccional o por pasos con aviso de fallo parcial; la
existencia inicial necesita motivo, responsable e idempotencia.

Verificación: 33 comprobaciones del flujo de creación por navegador en Chromium, Firefox y
WebKit; 30 pasaron en cada uno. Las 3 fallidas (una por navegador) fueron un error de la prueba,
que leía el texto oculto de las pestañas, no de la vista; ese caso queda comprobado por la
navegación con teclado entre las cuatro pestañas. Además, 30 comprobaciones de regresión de la
edición aprobada y 588 estados de ancho de 320 a 3840 px (lista y cuatro pestañas de creación,
y creación y edición con el pie de acciones), con texto normal y muy grande más alto contraste,
sin desbordamiento ni objetivos menores de 44 px y sin errores de consola.

## Inventario del panel R03 — aprobado el 20 de noviembre de 2026

El propietario aprueba R03 con los ajustes de simetría (controles de Existencias alineados a la
derecha). Huellas SHA-256 de la versión aprobada:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-inventory.html` | `60f58061dca47ddcf16e0f221bb03f8ce5cae843508a60afa6cc653da21ccffc` |
| `design/prototypes/admin-inventory-dispositivos.html` | `26e4860dfa2dd951bf480d83bfdfff133f65505507ca21d91dd861058f7897dd` |
| `design/assets/admin-inventory.css` | `3c2938033f08522842d43c9d4044dfbb2f4d06f0b8358bba906340c7f4c99f50` |
| `design/assets/admin-inventory.js` | `33cb4aaf3e7fa732d59ead8c535206dfd86e2a8b5eacb5b9e31143769a596a11` |
| `design/assets/admin-inventory-data.js` | `4178648cb16d6bd59c38546785e40b988db75385d8d31b8899c9e65269bfd4f0` |


Tras aprobar R02, el propietario pide quitar medidas que ya no usa (por ejemplo decants de
1 ml) y que los perfumes completos agotados no se muestren. Se elige **ocultar** en lugar de
eliminar: la arquitectura pide archivar y no borrar registros con historial, y los pedidos y
cotizaciones anteriores referencian esas presentaciones.

- Cada medida tiene «Ocultar» (icono de ojo tachado). Las ocultas pasan al grupo plegado
  «Ocultas (n)» con «Mostrar». El estado queda en «A la venta» o «Agotado»; ocultar equivale
  a desactivar la presentación del perfume. Añadir una medida que existe oculta indica que se
  vuelva a mostrar. «Reemplazar» oculta la medida anterior.
- Decisiones del propietario para la tienda: una medida de perfume completo con 0 unidades
  o con marca manual de agotado no se muestra; si no queda ninguna, el perfume sale de
  Perfumes completos y sigue en decants si los tiene. Reaparece al reponer o quitar la marca.
  Los decants agotados siguen visibles con la etiqueta «Agotado». Sustituido el 7 de diciembre
  de 2026: ocultar por 0 unidades solo aplica con `CART_REQUIRES_STOCK=true`.
- La ficha avisa en Existencias y Presentaciones cuando una medida de perfume completo no se
  verá en la tienda, y cuando el perfume no tendrá ninguna a la vista.

Cambio de contrato pendiente de implementar: la arquitectura dice «Agotados visibles salvo
filtro available» (búsqueda) y que la ficha lista presentaciones agotadas. Para perfumes
completos pasa a excluirlas; se actualizará `docs/ARCHITECTURE.md` al implementar el backend.

Verificación: 18 comprobaciones del flujo en Chromium, Firefox y WebKit (ocultar 1 ml, foco,
grupo «Ocultas», guardado, medida oculta duplicada, aviso por 0 unidades y por agotado manual,
volver a mostrar, reemplazo que oculta e inglés) y 168 estados de ancho de 320 a 3840 px con
texto normal y muy grande más alto contraste, sin desbordamiento ni objetivos menores de 44 px.

Ajuste de simetría (mismo día, a petición del propietario): en Existencias, la reserva de
decants y cada perfume completo usan la misma fila: valor actual grande a la izquierda (ml
actuales o unidades de la medida) y «Nueva existencia» con sus controles alineados a la
derecha, por indicación posterior del propietario. Los controles −/+ de ambas secciones quedan
en la misma vertical; en contenedores estrechos se apilan alineados a la izquierda. Verificado en Chromium, Firefox y WebKit: alineación idéntica, guardado y 84 estados de
ancho de 320 a 3840 px con texto normal y muy grande, sin desbordamiento.

## Inventario del panel R02 — aprobado el 20 de noviembre de 2026

El propietario aprueba R02 con el ajuste del mismo día (lista a la izquierda, ficha a la derecha
y medida escrita en ml). Huellas SHA-256 de la versión aprobada:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-inventory.html` | `b0a23b13a118efe7e2adaf514ee38faaf495d0ca5870587294544af0ed0d3c1a` |
| `design/prototypes/admin-inventory-dispositivos.html` | `a2c6b5710555edab21fbf1d8b06bdfef515daecb11c0f3ccd5766811d5e711ba` |
| `design/assets/admin-inventory.css` | `637260c1cdb710ba76a09afe06afdf8fe5dffaed686ce674bc47373029e4c551` |
| `design/assets/admin-inventory.js` | `f430d329febdc521a5f7b79abe45a39fa8c22f42c404f31c8159ab5ba1abedfb` |
| `design/assets/admin-inventory-data.js` | `4178648cb16d6bd59c38546785e40b988db75385d8d31b8899c9e65269bfd4f0` |


Tras ver R01, el propietario indica que la vista está muy cargada de información y pide poder
modificar la foto, los precios y las presentaciones en ml de decants y perfumes completos.
Elige: lista compacta, ficha única por perfume con pestañas y respetar la arquitectura para
los ml (tipo y volumen inmutables; cambiar de medida desactiva la anterior y crea otra).
Se rehacen en el mismo lugar `design/prototypes/admin-inventory.html`,
`design/assets/admin-inventory.{css,js}` y la revisión por dispositivo
`design/prototypes/admin-inventory-dispositivos.html`; los datos no cambian.

- Lista: buscador, selector de existencias con recuentos y «Filtros» plegado (familia, público,
  casa, presentación y orden). Se retiran título grande, texto introductorio y tarjetas de
  resumen. Cada fila: foto, casa, nombre, ml y unidades, y un único estado.
- Ficha con pestañas Existencias, Presentaciones y Foto, un solo «Guardar cambios» y aviso
  de cambios sin guardar. El motivo solo aparece cuando cambian las existencias.
- Presentaciones: precio y estado (a la venta, agotado, desactivada); añadir una medida
  escribiendo sus ml; si no existe, también se crea en Configuración; «Reemplazar» desactiva
  la anterior y crea la nueva. Pedidos y cotizaciones conservan la presentación original.
- Foto: subir JPEG, PNG o WebP (5 MiB, 12,5 MP, hasta cinco por perfume), elegir de la
  biblioteca, marcar principal, quitar del perfume y texto alternativo ES/EN.

Pendientes de decisión: umbral de stock bajo (propuesto: menos de 15 ml o 1 unidad o menos),
motivos rápidos y colores de estado. Requiere backend previo: listado administrativo con
saldos y filtro por existencias, y definir si el guardado de la ficha (precios, estados,
presentaciones, fotos y ajustes, hoy en endpoints distintos) es transaccional o por partes
con aviso de fallo parcial; ambos cambian contratos y necesitan aprobación.

Verificación: recorrido de 27 comprobaciones por navegador (81 en total) en Chromium,
Firefox y WebKit: motivo obligatorio, precio inválido, medida duplicada, reemplazo, alta de
perfume completo, formato y megapíxeles rechazados, subida, principal, biblioteca, texto
alternativo obligatorio, guardado, movimientos filtrados, flechas en pestañas, aviso al cambiar
de perfume e idioma EN. 336 estados sin desbordamiento ni objetivos menores de 44 px en
320/360/390/600/768/840/1024/1200/1366/1440/1600/1920/2560/3840 px, lista y las tres
pestañas, con texto normal y con texto muy grande más alto contraste. Sin errores de consola.
Servidor estático temporal en 4367. Sin pruebas en dispositivos físicos ni lector de pantalla real.

Ajuste del mismo día, a petición del propietario: la lista pasa a la izquierda y la ficha a la
derecha desde 900 px de contenedor (en móvil la ficha sigue a pantalla completa), y la medida
de una presentación nueva o de reemplazo se escribe en ml en un campo de texto, sin selector de
medidas fijas. Si los ml escritos no existen en Configuración → Presentaciones, la ficha lo
indica y se crean al guardar; se mantiene que los ml de una presentación existente no se editan.
Verificado de nuevo en Chromium, Firefox y WebKit: 42 comprobaciones del flujo (orden de
columnas, medida escrita, 0 y duplicado rechazados, decimales con coma, Intro, reemplazo,
guardado, foto e inglés) y 336 estados de ancho, pestaña y accesibilidad sin fallos.

R01 (17 de noviembre de 2026, sustituida por R02 sin aprobarse): tarjetas con barra de
existencias, resumen de cuatro cifras, filtros en fichas visibles y editor solo de existencias.

## Animaciones controladas por accesibilidad — autorizado el 14 de noviembre de 2026

El propietario solicita mantener las animaciones del sitio aunque Windows u otro sistema
tenga desactivadas sus animaciones. La reducción se activa únicamente desde el panel
de accesibilidad y se conserva entre páginas y recargas. Desmarcarla o restablecer el
panel recupera el movimiento; la pausa y la navegación manual del carrusel se conservan.
Se autoriza este ajuste sobre las vistas vigentes, sin una propuesta visual nueva.
Sustituye las menciones anteriores al seguimiento de `prefers-reduced-motion` en el producto.

Verificación: 24 casos correctos en Chromium, Firefox y WebKit, con anchos de
320/360/390/768/1024/1440/1920 px. Se comprueban preferencia del sistema, activación,
desactivación, restablecimiento, persistencia, ES/EN, transiciones y pausa del carrusel.
Tipos (102 archivos), ESLint, 28 pruebas unitarias, build y formato de los archivos
modificados correctos. El chequeo global de formato detecta finales de línea preexistentes
en otros archivos. Chromium se verifica con el ejecutable completo instalado por faltar
su headless shell; los recorridos largos de WebKit usan un límite de 60 segundos.
Pruebas con el backend del propietario y un frontend temporal en 4322, sin escrituras
de negocio ni reiniciar los servidores habituales. Sin pruebas en dispositivos físicos.

## Navidad R01 — pendiente de elección, 14 de noviembre de 2026

El propietario solicita tres propuestas: una con nieve y dos fundamentadas en referencias
reconocidas. Se crean A · Noche de nieve, B · El arte de regalar y C · Gabinete de Navidad
en `design/prototypes/navidad-r01-*.html`, comparables en `navidad-r01-propuestas.html`.
Las tres conservan navegación, accesibilidad y adaptación por dispositivo. Se reutilizan
fotografías existentes, sin cambios de producto, promociones, precios ni inventario.
[Referencias y comprobaciones](../design/reviews/navidad-r01-referencias.md).
Estado: ninguna aprobada ni implementada. La vista vigente del producto se conserva.

## Última vista del proyecto — aprobación explícita, 13 de noviembre de 2026

El propietario declara: «apruebo todos los cambios de la ultima vista que me diste del proyecto,
agregarlos al proyecto». Queda aprobada la vista vigente mostrada en la aplicación local,
incluido el carrito con fotos de los completos y foto más decant animado para los decants,
con su adaptación móvil y accesibilidad. Se conservan Inicio, Decants y Perfumes completos,
el modo de solicitud abierto y el resumen legible de WhatsApp ya integrados.

Los cambios se encuentran en el código del producto, especialmente `features/cart/dialog.ts`,
`shared/components/vial.ts` y `shared/styles/global.css`; no requieren copiar archivos desde
prototipos ni modificar datos comerciales. Esta aprobación corresponde a la última vista
mostrada y no reactiva alternativas anteriores rechazadas. Se solicita comprobarla de nuevo
en Chrome mediante la aplicación habitual del puerto 4322.

Confirmación realizada en Chrome sobre `http://localhost:4322/es/`: navegación pública vigente
y carrito con las fotos de Dunescape y Odyssey Mandarin Sky completos, más Arabian Sky,
Bacio Immortale y Odyssey Limoni como decants con sus controles. Se observa el total vigente
$182.13 después de cambios realizados por el propietario durante la revisión. No se alteran
su selección ni cantidades; ambos servidores habituales se conservan. Se verifica la
integración existente; esta aprobación documental no requiere cambios adicionales de código.


## Carrito: fotos vigentes y decants animados, 13 de noviembre de 2026

El propietario solicita mostrar la foto del perfume en los completos y la foto junto al decant
animado en los decants, sobre el diálogo existente mostrado en su captura. Se integra ese ajuste
puntual en `features/cart/dialog.ts`, reutilizando `image_url` ya devuelto por la cotización.
No cambia el backend, la persistencia, los precios, las cantidades ni el resumen de WhatsApp.

Cada completo muestra solo su fotografía; cada decant añade el mini frasco SVG, con color de
la foto, llenado y ondas. El nivel responde a los ml elegidos y se respeta movimiento reducido.
Las fotos conservan su proporción con object-fit: contain y texto alternativo. Sin foto o con
error se indica su ausencia, sin sustituir el completo por un decant. El diálogo usa su Container
Query existente: foto y decant al lado en escritorio, apilados en compacto para dejar espacio
a los controles. Las acciones, precios y cantidades se conservan.

Verificación del ajuste: 12 escenarios en Chromium, Firefox y WebKit aprobados, con fotos
cargadas desde el backend temporal, ausencia de mini vial en completos, animación/nivel según ml,
movimiento reducido y recuperación ante foto fallida. Se recorren 320/360/390/768/1024/1440/1920/2560
px con texto normal y ampliado, sin desbordamientos ni superposición entre fotos y controles.
Astro check, ESLint, formato, build y 27 pruebas unitarias de frontend correctos.
Revisado también en Chrome con Dunescape y Odyssey Mandarin Sky completos, y Arabian Sky y
Bacio Immortale en decants: cuatro fotos, dos mini frascos y total $170.24 conservado. Los
servidores habituales no se reiniciaron; las pruebas temporales cerraron sus procesos y base.
No se verificaron dispositivos físicos.


## Carrito y WhatsApp — reactivación solicitada el 13 de noviembre de 2026

El propietario pide agregar productos, consultar el carrito, cambiar cantidades, eliminar y
preparar el resumen para WhatsApp. Se reutilizan el diálogo y controles de compra ya aprobados,
sin introducir otra vista ni alterar los diseños de Inicio, Decants o Perfumes completos.
Las tres secciones permanecen en el menú; el carrito vuelve como utilidad de cabecera y resumen.
En el modo limitado, WhatsApp es la acción principal del diálogo y se oculta el acceso a checkout.
Se indica que disponibilidad, pago y envío se confirman por WhatsApp. La autorización posterior
«por ahora coloquemos abierto, sin especificar cantidad» permite solicitar sin saldo registrado;
no se añaden existencias ni se omite el agotado manual. Ver contrato en ARCHITECTURE.md.


Verificación: 80 pruebas de backend (configuración, carrito/inventario, comercio, pedidos,
catálogo y seguridad), 27 unitarias de frontend y 15 escenarios integrados en Chromium,
Firefox y WebKit. El perfil WhatsApp recorre 320/360/390/768/1024/1440/1920/2560 px;
verifica cantidades, eliminación, persistencia ES/EN, total, enlace y nota de confirmación,
con navegación a WhatsApp interceptada. Pasan Astro check, ESLint, formato, Ruff y build.
No se verificaron dispositivos físicos. Las pruebas usaron bases y servidores temporales.

Activación local autorizada: backend 5000 reiniciado; frontend 4322 conservado. Se corrigió
FRONTEND_ORIGIN de localhost:4321 a localhost:4322 para aceptar el origen real de la tienda.
Comprobación adicional sobre la API real: decant Afnan 9 AM Dive 3 ml ($4.95) y completo
Amber Oud Gold Edition 120 ml ($90), total $94.95, enlace al número configurado. Chrome
verifica agregar, incrementar ($90 a $180), eliminar y WhatsApp habilitado; se retira el
producto de prueba del carrito. No se envían mensajes ni se modifican existencias.

La arquitectura fue aprobada el 23 de octubre de 2026.
Revisión visual 01 preparada y aprobada por el propietario el 24 de octubre de 2026.

El propietario aprobó la revisión 01 de las seis vistas y solicitó levantar el frontend.
Cualquier modificación visual posterior debe identificarse en otra revisión.

## Perfumes completos — Frascos protagonistas R05, 12 de noviembre de 2026 — Aprobado

El propietario solicita «agrega los cambios de los perfumes completos, donde se puede
visualisar mejor todos los elementos», autorizando integrar el prototipo vigente R05 con
su último ajuste: frascos grandes, ml junto al nombre, precio y compra debajo, sin cinta
de marcas y exactamente tres nombres decorativos detrás del carrusel. Se integra en los
componentes y estilos existentes; filtros, datos comerciales, carrito y menú conservan
sus contratos. Los párrafos siguientes documentan la preparación previa a esta aprobación.

Integración verificada: 288 casos (doce perfumes, tres navegadores y ocho tamaños), sin
desbordamientos ni superposición de nombre, ml, precio o compra con el menú. Navegación,
teclado, filtros sin recarga, ES/EN, alto contraste, texto ampliado y paneles comprobados.
Astro check (98 archivos), ESLint, formato, build y dos pruebas unitarias del carrusel
correctos. Evidencias `design/reviews/completos-r05-integrated-*`. Vista habitual en 4322
abierta y revisada en Chrome; servidores existentes conservados. Sin dispositivos físicos.

Ajuste previo a aprobación solicitado el 12 de noviembre: se oculta la cinta de marcas y
el nombre seleccionado aparece exactamente tres veces dentro del área del carrusel,
detrás de los frascos y ajustado a ancho/altura. Se conserva la geometría de R05: frascos
grandes, ml junto al nombre y precio con botón en una fila inferior. El producto no cambia.
Pasan 63 comprobaciones en tres navegadores/siete tamaños y la revisión de los doce nombres
a 320/1440 px. Evidencias `completos-protagonista-r05-fondo-*`. Continúa pendiente.

El propietario pide frascos mayores, mililitros junto al nombre y precio con el botón a
su lado en una fila inferior. Permite que las miniaturas queden fuera de la primera pantalla.
Prototipo vigente de esta petición: `design/prototypes/completos-protagonista-r05.html`.
Se conserva R04 para comparación; el producto no cambia.

R05 aumenta la altura del carrusel según el viewport, conserva navegación y menú inferior.
Su ajuste vigente sustituye la cinta por tres nombres decorativos detrás de los frascos. Agrupa el nombre y el selector real de volumen en una fila; el importe ya
no se duplica dentro de los botones de volumen. Precio y botón de compra se mantienen en
una fila debajo de la identificación. Se preservan todos los importes, variantes y estados
de disponibilidad. Las miniaturas siguen accesibles desplazándose hacia abajo.

Estilos y agrupación exclusivos de design/assets/completos-protagonista-r05.*. Se reutiliza
el motor del carrusel de la copia de R04. Las pantallas pequeñas y de poca altura ajustan
la escala para conservar los datos de compra sin superposición del menú.

Pasan 288 comprobaciones: doce perfumes en Chromium/Firefox/WebKit a 320×568, 360×667,
390×844, 768×1024, 1024×768, 1440×900, 1920×1080 y 2560×1440. Se verifican filas de
nombre/ml y precio/botón, visibilidad, márgenes y separación del menú. Texto ampliado al
125% y apertura de menú/accesibilidad comprobados en Chromium a 320/390 px.
Evidencias design/reviews/completos-protagonista-r05-*. Sin pruebas en dispositivos físicos.
Pendiente de aprobación; ningún cambio en el frontend del producto, backend ni servidores.

## Aprobación de Decants y revisión de completos, 12 de noviembre de 2026

El propietario aprueba el último diseño de Decants mostrado: R05, la vista original con
catálogo inicial a todo el ancho y estudio revelado tras seleccionar. Ya estaba integrado;
se registra esta aprobación expresa. No corresponde al R04 desplegable rechazado antes.

El propietario rechaza las alternativas A/B de completos R03 y pide conservar la vista
aprobada de su captura, ajustando tamaños y espacios para que nombre, mililitros, precio y
botón de compra sean visibles sin que el menú los tape. La nueva revisión se prepara solo
en `design/prototypes/completos-visibilidad-r04.html`, con estilos propios y copia compilada
de los controles originales en `design/assets/completos-visibilidad-r04*`.

Conserva carrusel centrado, cinta de marcas, nombre decorativo único, distribución centrada
de información y menú inferior fijo. Se reducen la altura de los frascos, las miniaturas
y los espacios verticales. Los móviles de poca altura tienen una adaptación adicional.
Los textos, productos, precios y estados de disponibilidad de la copia permanecen iguales;
no se simula disponibilidad ni se habilita compra de productos agotados.

Pasan 72 comprobaciones de apertura/visibilidad en Chromium/Firefox/WebKit a 320×568,
360×667, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 y 2560×1440; tres perfumes
por tamaño. Nombre, medidas, precio y botón permanecen dentro del viewport y sin
superposición del menú. También se verifican los doce nombres a 320×568 y 1440×900.
Evidencias `design/reviews/completos-visibilidad-r04-*`. Sin pruebas en dispositivos físicos.
Completos R04 queda pendiente de aprobación visual; el producto y sus servidores no cambian.

## Perfumes completos — Armonía R03 A/B, 11 de noviembre de 2026 — Rechazadas el 12 de noviembre

El propietario pide dos propuestas que armonicen la composición y dejen el precio visible
al abrir, sin que el menú lo tape. Prototipos independientes:
`design/prototypes/completos-armonia-r03-a.html` (Escaparate compacto) y
`design/prototypes/completos-armonia-r03-b.html` (Ficha junto al perfume).

A conserva el carrusel centrado en menor altura y agrupa nombre, medida, precio y acción
en una franja inferior; en móviles se ordenan verticalmente. B distribuye carrusel y ficha
lateral en anchos expandidos y los apila en compacto/mediano, conservando la ficha oscura.
Ambas reducen la prominencia del nombre decorativo y reservan un espacio en el flujo para
el menú después de las miniaturas: ya no flota sobre el precio. El precio aparece dentro
del primer viewport en los tamaños comprobados. Fotos copiadas sin modificación a
`design/assets/completos-armonia-r03-photo-*` para independizar la revisión de peticiones
repetidas al backend. Se conservan productos, importes y presentaciones de la copia inicial.

Pasan 126 comprobaciones de nombre/márgenes/fotos/precio/menú en Chromium/Firefox/WebKit,
a 360×667, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 y 2560×1440, con tres
perfumes por caso. Se comprueba apertura del menú y accesibilidad en ambas alternativas.
Capturas y resultados `design/reviews/completos-armonia-r03-*`. Sin pruebas en dispositivos
físicos. Prototipos servidos por el servidor estático existente 4330; sin cambios en el
producto ni en los servidores del propietario. Ambas alternativas esperan aprobación.

## Perfumes completos — Fondo R02, 11 de noviembre de 2026 — Pendiente

El propietario solicita un prototipo sin la cinta móvil de marcas y con el nombre del
perfume seleccionado repetido en el fondo, íntegro dentro de los márgenes. Referencia:
`design/prototypes/completos-fondo-r02.html`. Se conserva la vista vigente mediante una
copia de su HTML/estilos y una copia compilada de los controles existentes, exclusivamente
en `design/`; recursos `design/assets/completos-fondo-r02*`. El producto no se modifica.

El fondo tiene cinco filas con el nombre seleccionado, contorno y tipografía originales;
la medida se ajusta al ancho disponible y a la longitud real del nombre al cambiar de
perfume o de pantalla. La cinta queda oculta. Los frascos, información y controles se
conservan por encima del texto decorativo, que está excluido de lectores de pantalla.
El panel de accesibilidad reutiliza el comportamiento existente.

Pasan 54 verificaciones de nombre/márgenes en Chromium/Firefox/WebKit a
390/768/1024/1440/1920/2560 px y una revisión de todos los nombres a 390/1440 px.
Capturas y resultados `design/reviews/completos-fondo-r02-*`. Sin pruebas en dispositivos
físicos. El prototipo usa las fotos del servidor local 4322 y el servidor estático existente
4330 para su revisión interactiva. Pendiente de aprobación antes de integrarlo.

## Decants R05 — Conservación de la vista vigente, 11 de noviembre de 2026 — Aprobado el 12 de noviembre

El propietario rechaza R04 y ordena conservar exactamente la vista del producto que
adjunta en su captura: filtros directos, tarjetas, tipografía, colores, distribución del
estudio, frasco y animación vigentes. Autoriza únicamente iniciar con el catálogo a todo
el ancho disponible y contraerlo hasta su distribución actual cuando el usuario elige
un perfume, revelando el estudio. Esta instrucción sustituye la propuesta R04; no se
integran sus controles ni estilos. Se conserva como referencia rechazada.

Se modifica exclusivamente la selección inicial de `DecantStudio.astro`, la revelación
del estudio en `studio.ts` y las reglas de estado/transición en `global.css`. Sin selección
explícita no se elige un producto automáticamente. Una URL con `selected` válido conserva
la vista seleccionada al recargar. Los filtros del componente original no se modifican.
No se cambia backend, datos, dependencias ni arquitectura.

Verificación: 18 combinaciones de Chromium/Firefox/WebKit a 390/768/1024/1440/1920/2560 px,
sin desbordamientos. En Chromium a 390/1440/1920 px, los estilos y dimensiones registrados
de lista, filtros, tarjetas, estudio y visuales coinciden con la versión anterior al ajuste.
Se prueban filtros sin apertura automática, selección, transición con movimiento y recarga
con `selected`. `astro check`: 0 errores/advertencias; cuatro pruebas unitarias del estudio
correctas. Evidencias `design/reviews/decants-r05-*`. No se probaron dispositivos físicos.
Se conserva el servidor del propietario y se cierra únicamente el frontend temporal 4323.

## Decants R04 — Catálogo desplegable, 11 de noviembre de 2026 — Rechazado

Ajuste solicitado: Familia y Público conservan botones directos visibles, con estado
seleccionado y combinación de ambos filtros; no se presentan como desplegables en R04.
Verificadas doce combinaciones de navegador/ancho y limpieza de filtros; evidencias
`design/reviews/decants-r04-filtros-*`.

El propietario solicita iniciar Decants con el catálogo a todo el ancho disponible y
revelar el estudio únicamente tras seleccionar un perfume. Prototipo vigente de esta
petición: `design/prototypes/decants-r04-desplegable.html`. No está aprobado ni integrado.

El catálogo adapta sus columnas con Grid; al seleccionar se contrae a la izquierda y
entra el detalle a la derecha con perfume sin fondo, decant animado, medidas y precios.
En compacto y mediano, el detalle sustituye visualmente la lista; volver o Escape
recupera búsqueda, página y foco. Reutiliza los controles y filtros de los prototipos R03.
Los datos comerciales son la copia del 9 de noviembre, con fotografías sustituidas
recientemente; el prototipo no modifica carrito, catálogo ni base de datos.

Verificación: 21 combinaciones de Chromium, Firefox y WebKit a 360, 390, 768, 1024,
1440, 1920 y 2560 px, incluida apertura directa del HTML. Estados inicial/selección/regreso
sin desbordamiento; pruebas adicionales de teclado, filtros y ajustes de accesibilidad.
Evidencias `design/reviews/decants-r04-*`. Las resoluciones representan rangos de dispositivos;
no se realizaron pruebas físicas de Android, iOS ni televisores. Pendiente de aprobación
visual antes de modificar el producto, conforme a la regla 9.

## Fotografías Argos Neptune’s Trident y Triumph of Bacchus, 11 de noviembre de 2026

El propietario aporta ambas referencias para sustituir las fotografías del catálogo. Se
recupera la toma exacta de Neptune’s Trident del sitio oficial de Argos (4162 × 4162) y la
de Triumph of Bacchus de Essence Garden (1000 × 1000). El MCP de Inkscape aplica sendos
contornos vectoriales conservando tapa, cuello, frasco y pedestal físico con ARGOS; excluye
fondo y reflejos inferiores. Exporta PNG transparentes de 1000 × 2368 y 520 × 1232 px y
SVG nativos. Originales y maestros: `design/assets/argos-neptune-*` y
`design/assets/argos-triumph-of-bacchus-*`.

Se sustituyen dos vínculos mediante `ImportCatalogPhotos`, conservando las fotografías
anteriores en biblioteca y los campos ajenos a imágenes. Ambos WebP conservan RGBA exacto.
Pasan doce verificaciones en Chromium/Firefox/WebKit a 390/1440 px: fotos nuevas cargadas,
contenidas y sin desbordamientos; se revisan las cuatro capturas sobre fondo oscuro.
Evidencias y fuentes en `design/reviews/argos-neptune-*` y
`design/reviews/argos-triumph-of-bacchus-*`. Sin pruebas en dispositivos físicos.
Se cierra solo el frontend temporal de revisión; se conservan los servidores del propietario.

## Fotografía de Orto Parisi Megamare, 11 de noviembre de 2026

El propietario aporta una referencia de Megamare para sustituir su foto. Se recupera la
misma toma de My Perfume Shop (1000 × 1000 px). El MCP de Inkscape aplica el contorno que
excluye la sombra exterior y conserva tapa, cuello y base. Exporta PNG transparente de
338 × 765 px y SVG nativo; original y maestros en `design/assets/orto-megamare-*`.

Se sustituye un vínculo mediante `ImportCatalogPhotos`, conservando la foto anterior en
biblioteca y los campos ajenos a imágenes. El WebP mantiene RGBA exacto. Pasan seis
verificaciones en Chromium/Firefox/WebKit a 390/1440 px: imagen nueva cargada, contenida
y sin desbordamiento. Evidencias `design/reviews/orto-megamare-*`. Sin pruebas en
dispositivos físicos. Se cierra solo el frontend temporal de revisión.

## Fotografía de Parfums de Marly Delina, 11 de noviembre de 2026

El propietario aporta una referencia nueva de Delina. Se recupera la misma imagen oficial
de 1080 × 1080 px y el MCP de Inkscape aplica un contorno vectorial que excluye la sombra
exterior conservando frasco, tapa, cordón y borlas. Exporta PNG transparente de 338 × 673 px
y SVG nativo. Original y maestros: `design/assets/pdm-delina-*`.

Se sustituye un vínculo mediante `ImportCatalogPhotos`, conservando la imagen anterior
en biblioteca y los campos ajenos a imágenes. El WebP conserva RGBA exacto. Pasan seis
verificaciones en Chromium/Firefox/WebKit a 390/1440 px: imagen nueva cargada, contenida y
sin desbordamiento. Evidencias `design/reviews/pdm-delina-*`. Sin pruebas en dispositivos
físicos. Se cierra solo el frontend temporal y se conservan los servidores del propietario.

## Fotografía de Lorenzo Pazzaglia Speachless, 11 de noviembre de 2026

El propietario aporta una foto nueva de Speachless para reemplazar la del catálogo. Se
recupera la misma toma de Fragrantica a 700 × 700 px. El MCP de Inkscape aplica un contorno
vectorial suavizado y exporta PNG transparente de 342 × 626 px y SVG nativo. Original y
maestros en `design/assets/lorenzo-speachless-*`.

Se revisa el recorte sobre el fondo oscuro y se sustituye un vínculo mediante
`ImportCatalogPhotos`, conservando la imagen anterior y los campos ajenos a imágenes.
El WebP conserva RGBA exacto. Pasan seis verificaciones en Chromium/Firefox/WebKit a
390/1440 px: imagen nueva cargada, contenida y sin desbordamiento. Evidencias
`design/reviews/lorenzo-speachless-*`. Sin pruebas en dispositivos físicos. Se cierra
solo el frontend temporal y se conservan los servidores del propietario.

## Fotografía de Lorenzo Pazzaglia Summer Hammer, 11 de noviembre de 2026

El propietario aporta la referencia de Summer Hammer para reemplazar su foto. Se recupera
el mismo original de Fragrantica (1600 × 1600 px). El MCP de Inkscape aplica el contorno
vectorial suavizado y exporta PNG transparente de 762 × 1402 px y SVG nativo. Maestros y
original en `design/assets/lorenzo-summer-hammer-*`.

Se revisa el recorte y se sustituye un único vínculo mediante `ImportCatalogPhotos`,
conservando la imagen anterior en biblioteca y los campos ajenos a imágenes. El WebP
conserva RGBA exacto. Pasan seis verificaciones en Chromium/Firefox/WebKit a 390/1440 px:
imagen nueva cargada, contenida y sin desbordamiento. Evidencias
`design/reviews/lorenzo-summer-hammer-*`. Sin pruebas en dispositivos físicos.
Se cierra únicamente el frontend temporal; los servidores del propietario se conservan.

## Fotografía de Zoologist Rabbit, 11 de noviembre de 2026

El propietario aporta la foto oficial de Rabbit para reemplazar la del catálogo. Se conserva
el original de 2200 × 2200 px y el MCP de Inkscape aplica el contorno vectorial del frasco,
incluida su base de cristal. Exporta PNG transparente de 990 × 1830 px y SVG nativo en
`design/assets/zoologist-rabbit-bottle.{png,svg}`; original `zoologist-rabbit-original.jpg`.

Se sustituye un vínculo mediante `ImportCatalogPhotos`, conservando la fotografía anterior
en biblioteca y los campos ajenos a imágenes. El WebP conserva RGBA exacto. Pasan seis
verificaciones en Chromium/Firefox/WebKit a 390/1440 px: imagen nueva cargada, contenida y
sin desbordamiento. Se revisan las capturas sobre el fondo oscuro. Evidencias
`design/reviews/zoologist-rabbit-*`. Sin pruebas en dispositivos físicos. Se cierra solo
el frontend temporal de revisión y se conservan los servidores del propietario.

## Fotografía de Zoologist Nightingale, 11 de noviembre de 2026

El propietario aporta una referencia y solicita continuar su sustitución. Se recupera la
misma foto de The Perfume Apothecary (2048 × 2048 px). Se contrasta la base con una foto
oficial de Zoologist para conservar su pie de cristal completo. El MCP de Inkscape aplica
un contorno Bézier, elimina el fondo floral y exporta un PNG transparente de 770 × 1456 px.
Original y maestros: `design/assets/zoologist-nightingale-{original.png,bottle.svg,bottle.png}`.

Se revisa sobre el fondo oscuro del estudio y se sustituye un único vínculo mediante
`ImportCatalogPhotos`, conservando la foto anterior en biblioteca y los campos ajenos a
imágenes. El WebP mantiene los píxeles RGBA exactos del PNG. Pasan seis verificaciones en
Chromium, Firefox y WebKit a 390/1440 px: imagen nueva cargada, contenida y sin desbordamiento.
Evidencias `design/reviews/zoologist-nightingale-*`. Sin pruebas en dispositivos físicos.
Se cierra únicamente el frontend temporal de revisión; los servidores del propietario se conservan.

## Fotografías de cuatro Xerjoff, 11 de noviembre de 2026

El propietario solicita reemplazar Erba Pura, Naxos, Torino21 y Tony Iommi Monkey Special
con las referencias aportadas, dejando solo los frascos. Para Erba Pura proporciona después
el enlace de Falabella que se utiliza como fuente vigente. Naxos se recupera de LEVEL,
Torino21 de Xerjoff y Tony Iommi de Perfumes Bogotá. Originales y maestros en
`design/assets/xerjoff-{erba-pura,naxos,torino21,tony-iommi}-*`.

El MCP de Inkscape aplica contornos vectoriales y exporta los cuatro PNG transparentes:
Erba Pura 422 × 844, Naxos 449 × 981, Torino21 626 × 1362 y Tony Iommi 522 × 1124 px.
Se excluyen fondos, sombras y reflejos inferiores; se conservan tapas, placas y bases.
La entrada WebP de Falabella se normaliza a PNG con `sips` para la lectura de Inkscape,
comprobando RGBA exacto; el recorte y la exportación finales se realizan en Inkscape.
La revisión visual detecta un borde claro en la tapa de Tony Iommi y se afina su contorno
antes del cierre, manteniendo ambas versiones en biblioteca.

`ImportCatalogPhotos` sustituye los cuatro vínculos y conserva las fotos anteriores.
Los campos del producto ajenos a imágenes no cambian; cada WebP conserva RGBA exacto
del PNG final. Pasan 24 comprobaciones finales: cuatro perfumes, Chromium/Firefox/WebKit
y anchos 390/1440 px, con imagen nueva cargada, contenida y sin desbordamiento. Las seis
pruebas de Tony Iommi se repiten tras afinar la tapa. Evidencias en
`design/reviews/xerjoff-four-replacements.json` y `xerjoff-*-app-{390,1440}.png`.
Sin pruebas en dispositivos físicos. Los servidores del propietario no se reinician.

## Fotografía de Argos Bacio Immortale, 11 de noviembre de 2026

El propietario aporta una foto para reemplazar la del catálogo. Se recupera la misma imagen
de Sayhar (2000 × 2000 px), conservada en diseño. El contorno vectorial excluye fondo y reflejo
inferior, conservando tapa, cuello, cuerpo y base de cristal con ARGOS. El MCP de Inkscape
aplica el recorte nativo y exporta el PNG transparente de 585 × 1377 px. Maestros:
`design/assets/argos-bacio-immortale-{original.webp,bottle.svg,bottle.png}`.

Se revisa sobre el fondo oscuro del estudio y se sustituye un único vínculo mediante
`ImportCatalogPhotos`. La foto anterior permanece en biblioteca y los demás campos del
producto no cambian. El WebP conserva RGBA exacto del PNG. Pasan seis comprobaciones en
Chromium, Firefox y WebKit a 390/1440 px: imagen nueva cargada, contenida y sin desbordamiento.
Evidencias `design/reviews/argos-bacio-immortale-*`. Sin pruebas en dispositivos físicos.

## Fotografía de YSL Y Iced Cologne, 11 de noviembre de 2026

El propietario aporta una foto para reemplazar la del catálogo, dejando solo la botella.
Se recupera de Fragrantica una versión de la misma toma a 605 × 1200 px. El contorno SVG
suavizado conserva tapa, cristal, base y muesca lateral; el MCP de Inkscape aplica el recorte
nativo y exporta el PNG transparente. Original y maestros:
`design/assets/ysl-y-iced-cologne-{original.jpg,bottle.svg,bottle.png}`.

Se revisa sobre el fondo oscuro del estudio y se sustituye un único vínculo mediante
`ImportCatalogPhotos`. La fotografía anterior permanece en biblioteca. Los campos ajenos
a imágenes no cambian y el WebP conserva RGBA exacto del PNG. Pasan seis verificaciones
en Chromium, Firefox y WebKit a 390/1440 px: imagen nueva cargada, contenida y sin
desbordamiento. Evidencias `design/reviews/ysl-y-iced-cologne-*`. Sin pruebas en dispositivos físicos.

## Fotografía de Valentino Purple Melancholia, 11 de noviembre de 2026

El propietario aporta una fotografía nueva para reemplazar la del catálogo, conservando solo
el frasco. Se recupera la misma referencia de Fragrantica (1433 × 1791 px) y se conserva el
original. Un contorno SVG suavizado sigue la tapa, los relieves y la base; el MCP de Inkscape
aplica el recorte nativo y exporta el PNG transparente de 425 × 727 px. Maestros en
`design/assets/valentino-purple-melancholia-{original.jpg,bottle.svg,bottle.png}`.

Se revisa sobre el fondo oscuro del estudio y se sustituye un único vínculo mediante
`ImportCatalogPhotos`. La imagen anterior permanece en biblioteca; los demás campos del
producto no cambian. El WebP conserva los píxeles RGBA exactos del PNG. Pasan seis
comprobaciones en Chromium, Firefox y WebKit a 390/1440 px: imagen nueva cargada, contenida
y sin desbordamiento. Evidencias `design/reviews/valentino-purple-melancholia-*`.
No se probaron dispositivos físicos.

## Fotografía de Azzaro The Most Wanted Parfum, 11 de noviembre de 2026

El propietario aporta otra referencia, correspondiente al Parfum de líquido ámbar. Se recupera
la misma foto de Las Fragancias (4167 × 4167), conservada en diseño. Un contorno Bézier excluye
el fondo y las sombras lateral e inferior; el MCP de Inkscape aplica el recorte y exporta el PNG
transparente de 1000 × 1793 px. Maestros: `design/assets/azzaro-most-wanted-parfum-{original.jpg,bottle.svg,bottle.png}`.

Se revisa antes de sustituir una única imagen mediante `ImportCatalogPhotos`. Los campos
comerciales no cambian; el archivo anterior permanece en biblioteca. El WebP conserva los
píxeles RGBA exactos del PNG. Pasan seis comprobaciones de Chromium/Firefox/WebKit a 390/1440 px,
con la foto nueva cargada, contenida y sin desbordamiento. Evidencias
`design/reviews/azzaro-most-wanted-parfum-*`. No se probaron dispositivos físicos.

## Fotografía de Azzaro The Most Wanted EDP Intense, 11 de noviembre de 2026

El propietario solicita reemplazar la foto por su referencia. Se localiza la misma fuente de
Venba, se conserva en `design/assets/azzaro-most-wanted-intense-original.png` y se obtiene un
contorno SVG suavizado desde los límites de la botella, sin modificar los píxeles del original.
El MCP ejecuta el recorte nativo de Inkscape y exporta `azzaro-most-wanted-intense-bottle.{svg,png}`,
PNG RGBA de 499 × 949 px. Se revisa sobre blanco y dentro de la escena oscura del producto.

Se sustituye exactamente un vínculo mediante `ImportCatalogPhotos`, conservando la foto anterior
en biblioteca. Los demás campos del producto no cambian y el WebP conserva RGBA exacto del PNG.
Pasan seis comprobaciones de Chromium/Firefox/WebKit a 390/1440 px: imagen nueva cargada,
contenida y sin desbordamiento. Evidencias `design/reviews/azzaro-most-wanted-intense-*`.
No se probaron dispositivos físicos.

## Fotografía nueva de Valentino Extradose, 11 de noviembre de 2026

El propietario solicita sustituir la fotografía de Uomo Born in Roma Extradose por la referencia
aportada, conservando solo la botella. Se localiza la misma imagen en la fuente abierta por el
propietario y se guarda como `design/assets/valentino-extradose-original.png`. La fuente ya
contiene transparencia; el MCP de Inkscape aplica `object-set-clip` para excluir la caja y exporta
`valentino-extradose-bottle.{svg,png}` a 402 × 710 px, sin alterar el alfa del contorno original.
Se revisa el PNG antes de sustituir un único vínculo mediante `ImportCatalogPhotos`.

El archivo anterior permanece en biblioteca. Los campos del producto ajenos a imágenes se
comparan antes/después y no cambian; el WebP público conserva exactamente los píxeles RGBA del
PNG. Verificado en Chromium, Firefox y WebKit a 390/1440 px: fotografía nueva cargada, contenida
y sin desbordamiento. Evidencias `design/reviews/valentino-extradose-replacement.json` y
`valentino-extradose-app-{390,1440}.png`. Sin pruebas en dispositivos físicos.

## Fotos de los perfumes completos nuevos, 10 de noviembre de 2026

El propietario sustituye la oferta de perfumes completos y aporta cinco fotografías con fondo
blanco: Dunescape, Odyssey Mandarin Sky Vintage Edition, Bharara King, Angham Second Song y
Eilish No. 2. Elige recortarlas y revisarlas antes de publicarlas. Los recortes conservan los
píxeles RGB originales y solo vuelven transparente el fondo conectado con el borde y el hueco
del asa de Mandarin Sky Vintage. Originales y PNG en `design/assets/completos-r01-*`; revisión
en `design/prototypes/completos-nuevos-r01.html`. Pasan 48 combinaciones de tres motores, ocho
anchos de 320 a 3840 px y texto normal/125 %. Evidencias `design/reviews/completos-nuevos-r01-*`.
Aprobados por el propietario el mismo día («se ven bien los recortes») y aplicados con
`CatalogService.add_image`: WebP RGBA con fondo transparente, un vínculo por perfume. En
Second Song la foto nueva sustituye al vínculo anterior; el archivo anterior sigue en la
biblioteca. Sección de completos verificada a 1440 y 390 px: 12 miniaturas, ninguna imagen
rota y sin desbordamiento. Evidencias `design/reviews/completos-nuevos-app-*`.

El propietario aporta después las fotos de Lattafa Khamrah Qahwa y de Parfums de Marly Delina
Eau de Parfum, que nunca tuvo fotografía. Se recortan con el mismo método aprobado, con umbral
de blanco 251 para conservar los reflejos de la tapa de cristal de Khamrah Qahwa, y se vinculan
como foto principal. Originales y PNG en `design/assets/completos-r01-*`. Revisadas en la
tienda: completos a 1440 px y decants a 1440/390 px, sin imágenes rotas ni desbordamiento.
Evidencias `design/reviews/completos-nuevos-app-qahwa-1440.png` y `decants-delina-app-*`.
Con esto, todos los perfumes publicados tienen fotografía.

El 11 de noviembre el propietario aporta la foto de Lorenzo Pazzaglia Speachless, perfume nuevo
solo en decants. Se recorta con el mismo método (umbral 238) y se vincula como foto principal.
Original y PNG en `design/assets/decants-r01-lorenzo-pazzaglia-speachless*`. Revisado en decants
a 1440/390 px junto con los decants nuevos de Khamrah Qahwa y Dunescape, sin desbordamiento.
Evidencias `design/reviews/decants-nuevos-*`.

Ese mismo día aporta las fotos de Afnan 9 AM Dive y Jo Milano Paris Game of Spades Emerald,
recortadas con el mismo método (umbral 238). La de 9 AM Dive (349×720) sustituye como foto
principal a la anterior de 183×450, cuyo archivo permanece en la biblioteca. Originales y PNG
en `design/assets/decants-r01-*`; revisadas en decants sin desbordamiento ni imágenes rotas.
Después aporta una foto nueva de Carolina Herrera Bad Boy Extreme; recortada igual (umbral 238),
sustituye como foto principal a la anterior, que tenía el frasco cortado por el borde izquierdo
y permanece en la biblioteca. Evidencias `design/reviews/decants-bad-boy-extreme-app-*`.
El propietario observa bordes irregulares y pide alisarlos. Se rehace el recorte: el contorno
se suaviza a 4x (desenfoque gaussiano 2.6 y umbral) y se reduce con antialias, limitado al
área de la máscara original para no invadir el fondo; los píxeles semitransparentes del borde
se desmezclan del blanco para eliminar el halo. Sustituye a la versión anterior.
Evidencia `design/reviews/decants-bad-boy-extreme-bordes-lisos.png`.
Con el mismo criterio de bordes lisos se sustituye la foto de Afnan 9 PM Night Out (la anterior
cortaba la tapa y la base). Fondo gris uniforme (239) con sombra: el relleno de fondo solo avanza
por transiciones suaves, de modo que absorbe la sombra y se detiene en el canto del frasco; la
desmezcla del borde se hace contra ese gris. Reducida a 1400 px de alto. Evidencias
`design/reviews/decants-9-pm-night-out-*`.
Se sustituyen también las fotos de Parfums de Marly Althaïr y Layton con bordes lisos. Althaïr
(fondo blanco puro): solo cuenta como fondo el blanco igual o superior a 253, para no invadir
la tapa plateada (251), y el contorno se contrae 2 px para quitar el halo claro del JPEG. Layton
llega con transparencia y sombra negra semitransparente: se usa su canal alfa (opaco igual o
superior a 128), lo que elimina la sombra. Evidencias `design/reviews/decants-parfums-de-marly-*`.
Después aporta una foto de Althaïr de mayor resolución (1800 px, `...-althair-original-2.png`) que
sustituye a la anterior. Trae transparencia, sombra semitransparente y una banda gris opaca
desplazada a la derecha y abajo: se elimina el gris neutro conectado al fondo solo a la derecha
de la tapa o por debajo de ella, para no tocar la tapa plateada; contorno contraído 1 px y suavizado.
Se sustituyen las fotos de Afnan 9 PM Rebel y Al Haramain Amber Oud Aqua Dubai. Las fuentes traen
un logotipo ajeno en la esquina: se conserva solo la pieza conectada más grande (el frasco).
Fondo blanco igual o superior a 252, contorno contraído 1 px y suavizado. Evidencias
`design/reviews/decants-9-pm-rebel-*`, `decants-amber-oud-aqua-dubai-*` y `decants-afnan-9-pm-rebel-app-*`.
El propietario envía otra foto de Aqua Dubai sin logotipo (`...-aqua-dubai-original-2.png`, 375×500),
que se recorta con el mismo método y queda como foto principal; la anterior permanece en la biblioteca.
Igual con una foto nueva de 9 PM Rebel (`...-rebel-original-2.png`, 1080 px, fondo gris 239 con
sombra), recortada con el relleno por transiciones suaves; sustituye a la anterior.
Armaf Arabian Sky recibe una foto nueva (`decants-r01-armaf-arabian-sky*`, 1000 px, fondo blanco):
umbral 252, pieza mayor, contorno contraído 1 px y suavizado; corona, joya y listón completos.
El propietario observa bordes irregulares en el cuerpo y la base: la fuente ya llega con un recorte
escalonado pegado sobre blanco. Se rehace con suavizado fuerte (radio 9) desde la base de la tapa
hacia abajo, limitado a 2 px fuera de la máscara, y la corona conserva el suavizado fino; se eliminan
los píxeles blancos atrapados junto al listón. Sustituye a la versión anterior.
Armaf Club de Nuit Iconic recibe una foto nueva (`decants-r01-armaf-club-de-nuit-iconic*`, 900 px):
umbral 253 para conservar la tapa plateada (bordes de hasta 247), pieza mayor, contorno contraído
1 px y suavizado. Revisada en decants a 1440/390 px, sin desbordamiento ni imágenes rotas.
Después la sustituye una foto frontal de mayor resolución (`...-iconic-original-2.png`, 1052 px;
umbral 250, tapa hasta 236), recortada igual y revisada en decants a 1440/390 px.
Jo Milano Paris Game of Spades Wildcard recibe una foto nueva (`decants-r01-jo-milano-paris-game-of-spades-wildcard*`,
800×1200). Halo claro y suelo beige bajo la base: relleno por transiciones suaves con tolerancia de
tono 28 (el dorado de la tapa queda muy por encima) y corte bajo la última fila oscura de la base.
Rasasi Hawas Verde recibe una foto nueva (`decants-r01-rasasi-hawas-verde*`, 1200 px) que sustituye a
la anterior (frasco inclinado y deformado). Vidrio claro: relleno por transiciones suaves (umbral 235),
suavizado fuerte (radio 7) bajo la tapa y limpieza de blancos solo en la franja del borde, para no
perforar los reflejos interiores.
Rasasi Hawas Ice recibe una foto nueva (`decants-r01-rasasi-hawas-ice*`, 1080 px) con tapa casi blanca
y reflejo bajo el frasco: umbral 253 (borde de la tapa hasta 251), corte de la fuente en la base y
eliminación de los grises claros del reflejo en las últimas filas. Sustituye a la anterior.
Rasasi Hawas Fire recibe una foto nueva (`decants-r01-rasasi-hawas-fire*`, 1000 px): relleno por
transiciones suaves (umbral 230), suavizado fuerte (radio 10) desde los hombros y limpieza de grises
claros en la franja del borde; se conserva el borde de vidrio transparente de los hombros.
Rasasi Hawas Tropical recibe una foto principal nueva (`decants-r01-rasasi-hawas-tropical*`, 1790 px,
reducida a 1400 px de alto): umbral 245 y suavizado fuerte (radio 10) bajo la tapa. Solo se sustituye
la foto principal; la secundaria (posición 1) se conserva.
Lattafa Khamrah recibe una foto nueva (`decants-r01-lattafa-khamrah*`, 1500 px, fondo gris plano 246).
La tapa de cristal es más clara que el fondo, así que solo cuenta como fondo el color a ±4 del gris;
pieza mayor, suavizado (radio 4) y desmezcla contra ese gris. Sustituye a la anterior, desenfocada.
Armaf Arabian Sky recibe otra foto, sobre fondo negro (`...-arabian-sky-original-2.png`, 1080×1350),
que sustituye a la anterior de bordes escalonados: fondo negro ±12, pieza mayor, suavizado (radio 4)
y desmezcla contra el negro para evitar halo oscuro sobre fondos claros.
Lattafa Pride Art of Universe recibe una foto nueva (`decants-r01-lattafa-pride-art-of-universe*`,
1200 px, fondo gris 234 con sombra): relleno por transiciones suaves hasta luminancia 140, que absorbe
la sombra y se detiene en el marco azul y la tapa oscura; contorno suavizado. Sustituye a la anterior.
Armaf Odyssey Mandarin Sky recibe una foto principal nueva (`decants-r01-armaf-odyssey-mandarin-sky*`,
2000 px, reducida a 1400 de alto): semilla de fondo dentro del asa para vaciar el hueco, eliminación
del reflejo cian bajo la base curva (luminancia igual o superior a 192 en esa franja) y suavizado
fuerte (radio 9) en el cuerpo. La foto secundaria se conserva; visible en decants y completos.
French Avenue Vulcan Feu recibe una foto nueva (`decants-r01-french-avenue-vulcan-feu*`, 1548 px):
corte de la fuente bajo el aro dorado de la base para quitar el reflejo, umbral 248 y suavizado.
Sustituye a la anterior, que tenía la tapa cortada.
Dolce & Gabbana Devotion Eau de Parfum: el propietario envía una foto de la versión Intense (frasco
más coral) y decide usarla igualmente como foto principal. Se recorta solo el frasco, sin la caja
(`decants-r01-dolce-gabbana-devotion-eau-de-parfum*`); umbral 245 y suavizado fuerte (radio 5) en
el cuerpo para corregir los artefactos JPEG del borde.
Después el propietario envía una foto de Devotion Pour Homme e indica cambiarla por la existente: pasa
a ser la foto principal de Devotion (solo el frasco, sin caja; umbral 246, suavizado fuerte radio 5 en
el cuerpo). Original en `decants-r01-dolce-gabbana-devotion-pour-homme-original.png`. Nombre, público
y precios del perfume no se modificaron.
Dior Homme Cologne recibe una foto nueva (`decants-r01-dior-dior-homme-cologne*`, 1136×2132). El vidrio
es casi blanco y un relleno de fondo invadiría el frasco, así que el contorno se construye como
rectángulo de esquinas redondeadas a 4x sobre los bordes medidos (izquierda 151-155, derecha 966-968,
arriba 60, abajo 2082, radio 12). Sustituye a la anterior, con el lateral izquierdo deformado.
Versace Eros Eau de Toilette recibe una foto nueva (`decants-r01-versace-eros-eau-de-toilette*`, 399×501,
fondo gris plano 242): fondo ±8, pieza mayor y suavizado (radio 3). Sustituye a la anterior.
Después la sustituye otra foto con el frasco más grande (`...-eros-eau-de-toilette-original-2.png`, 900×1200):
se recorta solo el frasco, sin caja ni logotipo, y se corta la fuente en el borde inferior para quitar la sombra.
Versace Dylan Blue recibe una foto nueva (`decants-r01-versace-dylan-blue*`, 1000 px, fondo gris 241): corte
de la fuente en la base para quitar la sombra, relleno por transiciones suaves y suavizado. Sustituye a la
anterior, borrosa y con la tapa cortada.
Versace Eros Energy recibe una foto de escena (pared con sombras y pedestal de mármol,
`decants-r01-versace-eros-energy*`, 1208×1500). Sin fondo liso, el contorno se construye con formas medidas
por saturación: cuerpo rectangular con hombro curvo (Bézier 512/491/512) y esquinas inferiores de radio 12,
tapa y cuello rectangulares; el remate tallado de la tapa se toma de la máscara de saturación. Sustituye a la
anterior, de colores verdosos.
Rabanne Invictus Parfum recibe una foto nueva (`decants-r01-rabanne-invictus-parfum*`, 1200 px con marco
blanco y recuadro gris 242): se recorta al recuadro, semillas de fondo dentro de las dos asas y tolerancia
de tono 8 para conservar la base celeste. Sustituye a la anterior, borrosa y con un asa cortada.
Jean Paul Gaultier Le Beau Eau de Toilette recibe una foto nueva (`decants-r01-jean-paul-gaultier-le-beau-eau-de-toilette*`,
2000×3123, reducida a 1400 de alto): umbral 248, pieza mayor y relleno por filas en la base (desde y 2650)
para que el cristal blanco del fondo del frasco no se confunda con el fondo. Sustituye a la anterior.
Le Beau Flower Edition recibe una foto nueva (`decants-r01-jean-paul-gaultier-le-beau-flower-edition*`, 1268×2388):
mismo método (umbral 246, relleno por filas en la base desde y 1950). Sustituye a la anterior, con halo blanco.
Le Beau Le Parfum recibe una foto principal nueva (`decants-r01-jean-paul-gaultier-le-beau-le-parfum*`, 1000 px):
mismo método (relleno por filas desde y 800). La foto secundaria se conserva.
Le Beau Paradise Garden recibe una foto nueva (`decants-r01-jean-paul-gaultier-le-beau-paradise-garden*`,
1433×1791, fondo gris 242): relleno por transiciones suaves con tolerancia de tono 8 y relleno por filas
en la base desde y 1150. Sustituye a la anterior.
Jean Paul Gaultier Le Male Eau de Toilette recibe una foto de escena en blanco y negro con letras superpuestas
(`decants-r01-jean-paul-gaultier-le-male-eau-de-toilette*`, 1024 px). El torso se separa por tono (H 112-148,
S igual o superior a 18), apertura 9 px, pieza mayor, huecos rellenos, contracción 3 px y suavizado fuerte
(radio 6); la tapa plateada, sin color, se traza con rectángulos medidos (cilindro, conector y collarín).
Sustituye a la anterior, desenfocada.
Jean Paul Gaultier Le Male Elixir recibe una foto nueva (`decants-r01-jean-paul-gaultier-le-male-elixir*`, 1000 px):
semillas de fondo en los huecos del anillo del cuello y suavizado fuerte (radio 6) desde los hombros para que
las vueltas del hilo dorado no dejen el contorno dentado. Sustituye a la anterior.
Le Male Elixir Absolu recibe una foto nueva que ya llega con transparencia
(`decants-r01-jean-paul-gaultier-le-male-elixir-absolu*`): se usa su canal alfa y suavizado fuerte (radio 5)
desde los hombros. Frasco de 268×612 frente a 177×417 de la anterior, que tenía una línea blanca en la base.
Le Male Le Parfum recibe una foto nueva (`decants-r01-jean-paul-gaultier-le-male-le-parfum*`, 1200×620): pieza
mayor para excluir el logotipo ajeno de la esquina y suavizado fuerte (radio 6) bajo el cuello. Sustituye a la
anterior, con halo blanco en los hombros.
Versace Pour Homme recibe una foto nueva (`decants-r01-versace-pour-homme*`, 1000 px). El vidrio del borde es
casi blanco, así que el contorno se traza con rectángulos medidos de esquinas redondeadas a 4x: tapa
(404-597 × 59-161), cuello (426-573 × 158-262) y cuerpo (249-750 × 260-945). Sustituye a la anterior,
recortada por arriba y con colores apagados.
Dior Sauvage Elixir recibe una foto nueva (`decants-r01-dior-sauvage-elixir*`, 1000 px): umbral 240, pieza mayor
y suavizado fuerte (radio 6) bajo la tapa. Sustituye a la anterior, que se veía casi negra.
Valentino Uomo Born in Roma Intense recibe una foto principal nueva (`decants-r01-valentino-uomo-born-in-roma-intense*`,
1179×1570, fondo en degradado con foco): relleno por transiciones suaves (paso 2) y suavizado moderado (radio 2)
para conservar el relieve real de las tachas del contorno. La foto secundaria se conserva.
Jean Paul Gaultier Ultra Male recibe una foto nueva (`decants-r01-jean-paul-gaultier-ultra-male*`, 1000×1356):
umbral 242, pieza mayor y suavizado fuerte (radio 6) desde los hombros. Sustituye a la anterior, con halo blanco.
Valentino Uomo Born in Roma Coral Fantasy: el propietario pide usar una foto publicitaria (Coliseo, salpicaduras,
manzana y lima; `decants-r01-valentino-uomo-born-in-roma-coral-fantasy*`, 1024 px) tras advertirle que no tiene
fondo liso. El contorno se traza con medidas tomadas a 4-5x: tapa, cuello y collar con sus tachas laterales,
hombros con perfil distinto a cada lado (el derecho queda junto a la lima) y cuerpo de semiancho 166 px con
esquinas inferiores de radio 18. Las tachas del borde quedan dentro de un contorno liso. Sustituye a la anterior,
de 143×238 y borrosa.
Azzaro Forever Wanted Elixir recibe una foto nueva del frasco dorado (`decants-r01-azzaro-forever-wanted-elixir*`,
1460×2292, reducida a 1400 de alto): umbral 242 y suavizado fuerte (radio 6) bajo el tambor. Sustituye a la
anterior, recortada por arriba y los lados. Revisada en decants a 1440/390 px, sin desbordamiento ni imágenes rotas.

## Armonía del estudio y tres propuestas nuevas, 9 de noviembre de 2026

El propietario solicita centrar y equilibrar el estudio actual de decants y, por separado,
preparar tres alternativas para elegir o rechazar. Su indicación aprueba el ajuste del diseño
vigente: selección a la izquierda en escritorio, perfume y decant agrupados a alturas
equivalentes a la derecha, información y controles centrados debajo y encabezado equilibrado.
Se refleja primero en el prototipo R02. Las tres propuestas nuevas permanecen pendientes
de elección y no sustituyen al estudio actual.

Cierre del 10 de noviembre. Propuestas R03: A Vitrina, B Galería y C Selección guiada
(`design/prototypes/decants-r03-{vitrina,galeria,guiada}.html`), más la página de comparación
`decants-r03-propuestas.html`, enlazada desde «Comparar», que faltaba. Esa página muestra las
tres a escala en Android, iPhone, tablet, laptop, escritorio, monitor LCD y televisor, y aplica
a la vez el tamaño de texto, el contraste y la reducción de animaciones. Se corrige el título de
Vitrina, que desbordaba a 320 px con texto muy grande. Pasan 234 combinaciones: tres motores,
13 anchos de 320 a 3840 px y texto normal/125 %, sin desbordamiento ni errores de consola.
Evidencias en `design/reviews/decants-r03-*`. **Siguen pendientes de elección**; ninguna se
implementa en el producto sin aprobación expresa.

El 10 de noviembre el propietario pide conservar la idea original del estudio, con los
elementos alineados y el perfume completo al lado de la animación del decant. Su indicación
aprueba este ajuste: las marcas de mililitros pasan al lado exterior del frasco, de modo que
decant y perfume quedan contiguos, con la misma base y centrados sobre la información; las
marcas conservan su línea de ancho fijo y la seleccionada solo se alarga hacia el frasco.
Sin cambios de estructura, datos ni comportamiento. Medidos sin desbordamiento a 390, 820,
1280 y 1920 px. Evidencias `design/reviews/decants-side-by-side-*`.

Ajuste del estudio vigente: la etiqueta «Agotado» tapaba el nombre de la casa en las tarjetas
estrechas. La casa ahora reserva el espacio de la etiqueta y se recorta con puntos suspensivos.
Corrección de alineación del diseño aprobado, sin cambios de estructura. Evidencia
`design/reviews/decants-badge-app-1280.png`.

## Fondos por categoría del Home, 9 de noviembre de 2026

Ajuste de densidad indicado por el propietario: los iconos de completos se ven demasiado
separados. Se revisa primero el patrón del prototipo, pasando de dos a cuatro motivos por
fila, con separación horizontal uniforme. Se conservan los cuatro dibujos, su tamaño,
el color champán y la opacidad aprobada. La indicación aprueba este ajuste del patrón vigente.
Aplicado al recurso público con copia idéntica: ocho apariciones de los cuatro iconos por
repetición, separadas uniformemente por 90 unidades SVG. Pasan 72 comprobaciones de
prototipo/aplicación en tres motores, seis anchos de 320 a 1920 px y texto normal/125 %.
Revisado visualmente en móvil y escritorio; enlace y compilación correctos. Evidencias
`design/reviews/home-bottles-density-*`. No se probaron dispositivos físicos.

Revisión de completos con cuatro fotografías del propietario: solicita convertir sus frascos
en iconos y sustituir con ellos el fondo de «Perfumes completos». Esta indicación aprueba la
sustitución del patrón vigente. Se redibujan en SVG champán el frasco con tapa en punta y
placa trapezoidal, el torso con franjas y atomizador descubierto, el frasco redondeado con
picos y el trofeo con asas. Se revisa primero el recurso en el prototipo de `design/`.
Integrado con copia idéntica en `frontend/public/brand/home-bottles-pattern.svg`. Se revisan
los cuatro dibujos ampliados y el patrón en prototipo y aplicación. Pasan 240 combinaciones
de tres motores, ES/EN, diez anchos de 320 a 1920 px, texto normal/125 % y ambas versiones.
SVG válido, cuatro motivos autónomos, enlaces y compilación correctos. Evidencias
`design/reviews/home-four-bottles-*`. No se probaron dispositivos físicos.

Revisión del decant con referencia del propietario: solicita sustituir el icono genérico por
el atomizador de su fotografía. Se redibuja como SVG champán con pulsador descubierto y orificio,
cuello ancho, vidrio alargado, resorte y tubo curvo. Esta indicación aprueba la sustitución
del motivo del patrón vigente; se actualiza y revisa primero en `design/`.
Integrado con copia SVG idéntica en `frontend/public/brand/`. Revisados el icono ampliado y
su uso en las tarjetas; pasan 120 combinaciones de prototipo/aplicación, tres motores,
diez anchos entre 320 y 1920 px y texto normal/125 %. Enlace de decants y compilación
correctos. Evidencias `design/reviews/home-decant-reference-*`. Sin pruebas en dispositivos físicos.

El propietario indica centrar el texto de las dos opciones, retirar sus fotografías y usar
fondos con varios iconos champán: atomizadores para decants y siluetas de torso, frasco
cilíndrico y frasco con picos para perfumes completos. Esta indicación aprueba ese ajuste del
selector vigente. Se refleja primero en `design/prototypes/home-menu-principal.html` con
los SVG de `design/assets/home-{decants,bottles}-pattern.svg`. Se conservan la pregunta grande
y centrada, las dos opciones y su distribución adaptativa. Los dibujos son decorativos, sin
logotipos, y toman el color champán aprobado; las fotografías del carrusel no cambian.

Integrado en el Home con copias idénticas de los SVG en `frontend/public/brand/`. Patrones
revisados visualmente en prototipo y aplicación a 390/1440 px. El selector pasa 360
combinaciones de idioma, ancho, texto normal/125 %, prototipo/aplicación y tres motores,
más 12 comprobaciones de alto contraste. Enlaces y foco por teclado correctos; Astro,
ESLint, formato y compilación correctos. Evidencias `design/reviews/home-category-patterns-*`.
Se corrige el ajuste de la cabecera del simulador en anchos menores de 1200 px para que sus
controles se reorganicen sin desbordar. La pasada final verifica también la ausencia de
desbordamiento horizontal de prototipo y aplicación. Home actualizado abierto en Chrome;
servidores del propietario conservados. No se prueban dispositivos físicos.

## Selección del catálogo en el Home, 9 de noviembre de 2026

Ajuste posterior indicado por el propietario: centrar la pregunta y darle mayor presencia.
El título usa tamaño fluido de 2,5 a 4 rem, peso 600, líneas equilibradas y mayor separación
respecto de las opciones. Se actualiza primero el prototipo y después la misma regla del Home.
Verificado el ajuste en 360 combinaciones de prototipo/aplicación, ES/EN, 15 anchos, texto
normal/XL y tres motores, sin desbordamientos. Capturas revisadas a 390/1440 px y resultados
en `design/reviews/home-choice-centered-*`. Astro, ESLint y compilación correctos.

El propietario solicita «¿Qué estás buscando hoy?» sobre las opciones de decants y perfumes
completos. Se actualiza primero el prototipo vigente y después el Home: el bloque contiene esas
dos opciones, con sus fotografías sin fondo y datos del catálogo. Traducción EN: «What are you
looking for today?». Se reutiliza la cuadrícula adaptativa existente, apilada en móvil y con dos
columnas desde 600 px. Los accesos a pedidos y carrito siguen disponibles en la navegación.

Verificados prototipo y aplicación en Chromium, Firefox y WebKit: 360 combinaciones de ES/EN,
15 anchos y texto normal/XL; ambas opciones abren su catálogo. Se ajustan las miniaturas del
prototipo para 320 px con texto ampliado. Astro sin diagnósticos, ESLint y compilación correctos.
Capturas y resultados: `design/reviews/home-choice-*`. Bloque real abierto en Chrome; los
servidores existentes no se reinician y se retira el frontend temporal de comprobación.

## Implementación del Home con recortes, 8 de noviembre de 2026

El propietario solicita implementar el Home aprobado el 3 de noviembre utilizando las imágenes
sin fondo. Se conserva el carrusel informativo, sus controles, la cinta de marcas, los accesos
rápidos y el menú integrado. Los recortes R02 sustituyen los marcos ovalados y fotografías con
fondo del prototipo. Los datos del catálogo se consultan al backend y la promoción de ejemplo
no se publica. Se completa primero el backend de mensajes y luego la portada y su gestión,
reutilizando los patrones del panel de configuración aprobado.

Integración terminada el 9 de noviembre: inicio en `/es/` y `/en/`, cinco mensajes activos y
una promoción de ejemplo desactivada. Nueve fotografías del carrusel coinciden píxel por píxel
con los PNG R02; accesos rápidos y cinta toman fotos, cifras y marcas del catálogo actual.
El panel añade «Inicio y mensajes» en Configuración. Se conservan precios e inventario.

Backend completado antes del frontend: suite de 157 pruebas y una prueba posterior de reversión
y reaplicación de la migración `de252c02c932`, sin diferencias con los modelos. Pasan 27 unitarias
y 57 pruebas de aplicación en Chromium, Firefox y WebKit, más 900 combinaciones de la portada
real (ES/EN, 15 anchos, texto normal/XL y cinco mensajes). Se comprueban pausa, teclado, movimiento
reducido, gestión, transparencia, CSRF, versiones y ausencia de interpretación de HTML.
Un fallo inicial al preparar una página Firefox se resolvió fijando el tiempo de prueba también
para la preparación; la ejecución completa posterior pasa sin fallos.

El propietario autoriza expresamente reiniciar solo el backend 5000. Se activa el código nuevo
sin detener el frontend 4322 y se abre `http://localhost:4322/es/` en Chrome. Evidencias:
`design/reviews/home-implemented-{checks,data}.json` y capturas a 390/820/1440/1920 px.
No se probaron dispositivos físicos ni lectores de pantalla.

## Ajuste de distribución de decants, 8 de noviembre de 2026

El propietario señala la captura de la aplicación y solicita la selección de modelos a la
izquierda y la fotografía con el decant animado a la derecha. Esta indicación aprueba ese ajuste
de la disposición vigente; se refleja primero en el prototipo R02 y después en el estudio real.
Desde 840 px se intercambian las dos columnas conservando sus proporciones y funcionalidades.
Por debajo de ese ancho se conserva la vista apilada: frasco seleccionado y después lista.
Prototipo vigente: `design/prototypes/inkscape-catalog-r02.html?preview=decant`.

Aplicado en el CSS compartido, reutilizando Grid y el corte de 840 px existente. Pasan 180
comprobaciones del prototipo y de la aplicación en Chromium, Firefox y WebKit: 15 anchos,
texto normal/muy grande, selección por teclado, filtros en vivo y cambio de nivel por mililitros.
Astro sin diagnósticos, ESLint, Prettier y compilación correctos. Evidencia:
`design/reviews/decants-left-selection-checks.json` y capturas de ambas vistas a 390/1440 px.

## Aprobación e integración de Inkscape R02, 8 de noviembre de 2026

El propietario solicita implementar R02 en el proyecto, levantar la aplicación local y mostrarla
funcionando. Quedan aprobados los recortes del catálogo y su presentación sin cajas en las vistas
de completos y decants. Se integran también en las fotografías compartidas del producto.
Los originales se conservan en la biblioteca. Los PNG maestros de Inkscape se importan mediante
el almacenamiento existente, como WebP con alfa y codificación sin pérdida, conservando sus píxeles.
Se mantiene el contrato `/media/<identificador>.webp`, la autorización y las ubicaciones aprobadas.
Delina conserva su estado sin fotografía original.

Integración aplicada: 132 recortes, 129 perfumes y 135 vínculos. Verificados los 132 RGBA contra
los maestros; originales, precios, 154 saldos y movimientos intactos. Pasan 152 pruebas de
backend, 27 unitarias del frontend y 48 de aplicación en tres motores. Revisión de lectura del
catálogo real: 360 combinaciones de vista/ancho/texto y los 132 medios decodificados en cada
motor; medios descargados una vez y reutilizados para respetar el límite de peticiones.
Capturas revisadas a 390 y 1440 px de completos, decants y ficha:
`design/reviews/implemented-r02-{bottles,decants,product}-{390,1440}.png`.
Resultados en `design/reviews/implemented-r02-{data-check,browser-check}.json`.
Aplicación abierta en Chrome en `http://localhost:4322`; servidores existentes conservados.

## Inkscape R02, 7 de noviembre de 2026: catálogo completo, solo frascos

Después de revisar R01, el propietario pide: «quiero solo el frasco, ahora aplicalo con todos
lo perfumes, el catalogo completo». Autoriza extender el flujo Inkscape/MCP al catálogo.
El caso B con caja deja de ser la presentación propuesta. Esta ampliación no constituye una
aceptación anticipada de cada PNG nuevo ni de las vistas del conjunto.

- 130 perfumes, 135 vínculos de fotografía y 132 fuentes distintas; Delina no tiene imagen.
- 132 PNG RGBA y 132 SVG, con solo el frasco, exportados mediante el binario real de Inkscape.
- Prototipo vigente: `design/prototypes/inkscape-catalog-r02.html`, con galería y vistas de
  24 completos y 119 decants. Fotografías alternativas, comparación, revisión y descargas.
- Fases, límites y evidencias: `design/INKSCAPE_WORKFLOW.md`. Originales intactos y RGB conservado
  en los documentos editables. Las ediciones previas a Inkscape siguen descartadas.
- Verificados Chromium, Firefox y WebKit: 180 combinaciones de vista/ancho/texto, 858 comprobaciones
  de productos a 390/1440 px y los 132 PNG por motor, más controles de revisión y accesibilidad.
- Estado al 7 de noviembre: pendiente de aprobación visual por imagen y presentación. Todo permanece en `design/`.
  El producto y sus datos conservan las fotografías actuales. Sin pruebas en dispositivos físicos.

## Antecedente: ensayo Inkscape R01, 7 de noviembre de 2026

Nueva solicitud del propietario: instalar Inkscape, conectarlo mediante MCP y recortar dos
fotografías originales elegidas aleatoriamente, un frasco y dos objetos en la misma foto.
Las propuestas anteriores siguen descartadas. El ensayo no autoriza un proceso masivo ni cambia
la decisión del catálogo de mostrar solo frascos; frasco y caja se conservan únicamente en el caso B.

- Caso A: Dior Sauvage Eau de Toilette; caso B: Lattafa Fakhar Black (frasco y caja).
- Prototipo: `design/prototypes/inkscape-pilot-r01.html`; PNG y SVG R01 en `design/assets/`.
- Fases, configuración y evidencias: `design/INKSCAPE_WORKFLOW.md`. El MCP usa el motor CLI
  real de Inkscape, sin control de su ventana en vivo. PNG exportados por Inkscape 1.4.4.
- Se muestran en el carrusel y sus miniaturas con comparación original/PNG y revisión ampliada
  sobre negro, blanco, champán y cuadrícula. Solo estos dos casos usan los recortes nuevos.
- Verificadas 180 combinaciones de dos casos, 15 anchos y dos tamaños de texto en Chromium,
  Firefox y WebKit, además de los controles y las capturas. Sin prueba en dispositivos físicos.
- Pendientes por separado: PNG A, PNG B y su presentación en el carrusel. Ninguno está aprobado.
  La resolución de A (147 × 348 px útiles) también debe evaluarse. No se modifica el producto.

## Decisión del 7 de noviembre de 2026: imágenes sin fondo descartadas

El propietario descarta la propuesta de imágenes sin fondo, incluida la revisión 04 de recortes,
su galería y las presentaciones en completos y decants. Dejan de estar pendientes de aprobación.
Los archivos de diseño se conservan como antecedentes descartados; las fotografías originales
y su presentación actual en el producto se conservan. No se implementará el proceso de derivados
sin fondo a partir de esta propuesta.

El propietario señala que no ve el menú aprobado en el producto. Se integra el botón inferior
central y su panel del prototipo `home-menu-principal.html`, usando las rutas, la sesión y los
permisos existentes. El carrito se accede desde la cabecera y el panel; se retira su botón flotante
central para dar lugar al menú, como en el prototipo aprobado. La portada con mensajes destacados
permanece pendiente del backend correspondiente; esta integración no la da por implementada.

Verificación ejecutada: tipos, lint, formato y compilación; 27 pruebas unitarias y 45 de navegador
aprobadas en Chromium, Firefox y WebKit. El menú se verifica en 14 anchos de 320 a 1920 px y con
texto muy grande, contraste, reducción de movimiento y navegación por Tab/flechas. Se comprueban
carrito, idioma, permisos y cierre de sesión con servidores y base temporales. No son pruebas en
dispositivos físicos ni con lectores de pantalla.

## Menú principal: prototipo de inicio con carrusel y menú inferior (3 de noviembre de 2026)

Solicitado por el propietario: página de inicio con carrusel de mensajes y promociones destacadas,
accesos rápidos a decants y perfumes completos, cinta de marcas en diagonal sutil sin cubrir el
contenido del carrusel, y un botón central inferior que abre el menú de toda la página.

Prototipo: `design/prototypes/home-menu-principal.html`. Estado: aprobado por el propietario el
3 de noviembre de 2026. El 7 de noviembre se integra su navegación inferior; la portada y el
carrusel de mensajes siguen pendientes del backend de mensajes.

- Carrusel de 6 mensajes con pausa visible, anterior/siguiente, indicadores y teclado; sin avance
  con "Reducir animaciones". Los textos usan datos reales (119 decants desde $3.00, 24 perfumes
  completos de $63.00 a $255.00, envíos con Servientrega, pago por transferencia o WhatsApp).
- El último mensaje es un ejemplo de diseño para una promoción; no se inventó ninguna oferta.
- Cinta de marcas en flujo normal bajo los controles del carrusel, inclinada 1,7 grados, translúcida,
  sin superponerse a textos ni botones.
- Botón central inferior "Menú" con panel de toda la navegación: tienda, preferencias (idioma y
  accesibilidad) y administración (acceso o secciones tras iniciar sesión).
- Las demás vistas se muestran como capturas de las pantallas actuales para recorrerlas; no son
  nuevos diseños.
- Versiones por dispositivo: selector iPhone, Android, tablet, laptop, escritorio y TV, con
  rangos 600/840/1200/1600 y navegación con flechas para control remoto.
- Integración del 7 de noviembre: el menú ocupa la posición inferior central y el carrito conserva
  el acceso desde la cabecera y el panel.
- Requisito de backend si se aprueba: tabla y endpoints de mensajes destacados (texto ES/EN, imagen,
  enlace, orden, vigencia y activo) con gestión en el panel, antes de implementar el frontend.

## Presentación del perfume sin marco ovalado (3 de noviembre de 2026): propuestas rechazadas

El propietario pidió eliminar las siluetas semiovaladas blancas y mostrar solo la imagen sin fondo.
Se presentaron tres propuestas (silueta de frasco en el color representativo, sin silueta, y foco con
plinto) y el propietario no aprobó ninguna. Sus archivos se eliminaron de `design/prototypes/`.
Vigente: la presentación actual con marco ovalado. Pendiente: nueva petición del propietario.

## Perfumes sin fondo (4 de noviembre de 2026)

Solicitado por el propietario: quitar solo el fondo de las fotografías, sin silueta, sombra ni marco.

- Primera versión rechazada: el modelo de segmentación dejaba transparente el vidrio y el interior
  de algunos frascos.
- Segunda versión rechazada: aún recortaba bordes y restos de la base.
- Tercera versión rechazada: el modelo solo delimita el perfume y la caja, que se conservan
  intactos junto con todo lo que encierran; fuera de ellos se descuenta únicamente el color del
  fondo. Recompuesto sobre el fondo original, el resultado reproduce la foto (diferencia máxima de
  16 sobre 255, solo en ruido del fondo). Sombras y reflejos del suelo quedan como parte de la foto.

El propietario señaló restos del suelo en Khamrah Waha y Valentino, y fondo blanco dentro del asa
de Odyssey Mandarin Sky. También confirmó que deben mostrarse únicamente los frascos, sin cajas.

Revisión vigente 04: `design/prototypes/perfumes-sin-fondo-catalogo.html`.

- Galería de los 130 perfumes de la semilla y sus 135 fotografías vinculadas (132 archivos únicos).
  Delina Eau de Parfum figura sin fotografía porque no tiene una en la fuente.
- Contornos SVG por fotografía sobre los bytes originales, con huecos explícitos para las asas.
  El interior conserva la fotografía, incluidos blancos, etiquetas, vidrio y reflejos. Se separan
  las cajas y los reflejos del suelo mediante el contorno; no se regenera ni se recolorea el frasco.
- Comparación ampliada a igual escala, fotografía completa, zoom, fondos oscuro/claro/cuadrícula,
  buscador, filtro por casa, fotografías alternativas y los tres casos señalados al principio.
- Marcas y notas de revisión guardadas solo en el navegador, con descarga JSON. Estas marcas no
  constituyen una aprobación para implementar ni cambian el catálogo.
- Panel de accesibilidad con tamaño del texto, contraste y reducción de movimiento; navegación
  con teclado y flechas. Adaptación comprobada a 320, 360, 390, 412, 600, 768, 820, 840, 1024,
  1280, 1440, 1600 y 1920 px en Chromium, Firefox y WebKit, además de texto muy grande.
- Verificación de fidelidad: las 135 referencias contienen los bytes de sus archivos originales;
  505 218 píxeles opacos muestreados tras renderizar los recortes tuvieron diferencia RGB cero.
  Comprobados el hueco del asa de Mandarin, el tapón y la base de Waha, y la base de Valentino.
  Esto comprueba la conservación del contenido visible; los contornos siguen sujetos a revisión.
- La apertura directa del HTML local se comprobó. Capturas en
  `design/reviews/perfumes-frascos-{390,1440}.png`.

Estado: descartada por el propietario el 7 de noviembre de 2026. No se ha implementado nada en Astro ni se han
modificado las fotografías, el backend o las dependencias. La fotografía de origen limita lo que
puede conservarse: los tramos que ya llegan cortados en la fuente no se reconstruyen.

Presentación de la revisión 04 en las vistas, solicitada por el propietario:

- `design/prototypes/perfumes-sin-fondo.html#/bottles` muestra los mismos contornos de la galería
  en el carrusel de los 24 perfumes completos, su frasco principal y las miniaturas.
- `design/prototypes/perfumes-sin-fondo.html#/decants` incluye los 119 decants de la semilla,
  búsqueda por nombre/casa, filtros y fotografía principal. Las fotos alternativas de los decants
  reutilizan sus contornos correspondientes. Delina conserva el aviso de fotografía ausente.
- Los tamaños y precios proceden de la semilla; se mantienen los estilos de las vistas y el
  conmutador de comparación con la presentación anterior. La galería enlaza a ambas vistas.
- Fuentes locales, navegación por URL, selector de dispositivo y panel de accesibilidad. Teclado
  para el carrusel y la lista de decants; el foco regresa al control de accesibilidad al cerrar.
- Verificadas ambas vistas en Chromium, Firefox y WebKit en los mismos 13 anchos de 320 a 1920 px,
  incluidos texto muy grande, filtros, selector de perfume, modos de imagen y los tres casos
  señalados. Capturas `design/reviews/recortes-{bottles,decants}-{390,1440}.png`.

La presentación en estas vistas también se descarta el 7 de noviembre; solo cambió el prototipo.

La preparación contemplaba, antes del frontend, un proceso de imágenes en el backend de medios
(generar y guardar la versión con transparencia, con revisión en el panel). Si se elige un modelo
para automatizar el proceso, su dependencia requiere una decisión aparte (regla 15). La revisión
04 no incorpora modelos ni dependencias nuevas.

## Regla de UX/UI, accesibilidad y responsividad (2 de noviembre de 2026)

El propietario incorporó la regla 10 de `AGENTS.md`, que aplica de forma retroactiva a los
diseños aceptados y de forma obligatoria a los nuevos y al proyecto final. Cada prototipo y cada
alternativa debe tener versiones por dispositivo (rangos compacto, mediano, expandido, grande y
extragrande, incluidos televisores) y un panel de accesibilidad (texto, contraste, animaciones).

Estado frente a la regla (aún no cumplen; se adaptan antes de pedir aprobación):

| Diseño | Estado |
|---|---|
| Revisiones 01 a 05 implementadas en Astro | Pendiente de revisión: panel de accesibilidad y verificación en el rango extragrande y televisores |
| Perfumes completos: Cilindro con cinta | Aprobado e implementado el 2 de noviembre de 2026 con panel de accesibilidad y verificación por rangos; no se prepararon prototipos por dispositivo |
| Decants C (con lista y carrito) | Aprobado e implementado el 2 de noviembre de 2026 con panel de accesibilidad y verificación por rangos; no se prepararon prototipos por dispositivo |
| Decants A y B | Descartados; B solo aporta las tarjetas del carrito |

## Referencias de revisión

Prototipos y capturas: [design/README.md](../design/README.md).

| Vista | Revisión | Estado | Archivo | SHA-256 del HTML |
|---|---|---|---|---|
| Catálogo y filtros | 01 | Aprobada | [catalog.html](../design/prototypes/catalog.html) | `35eb153cf3863a7acb748a90163e7ddb7313bffdf49c5af59ce8e2e879136a39` |
| Producto (decant y botella completa) | 01 | Aprobada | [product.html](../design/prototypes/product.html) | `32b72f42ce3a7119f1af241af7916655dae77ac081842eb1183401ee92f087f1` |
| Carrito | 01 | Aprobada | [cart.html](../design/prototypes/cart.html) | `1527e023fbbed37b121cf64f2df517e040bb07058a41bd0aa394ee91f6ef40d5` |
| Acceso administrativo | 01 | Aprobada | [login.html](../design/prototypes/login.html) | `ef0e042c89c50fe7776c301e2624fc88c520497732a0725e9e351995f6b9bf75` |
| Administración de catálogo | 01 | Aprobada | [admin-catalog.html](../design/prototypes/admin-catalog.html) | `7d768edf55fb219deda5663f38740db7b01b21946f5fe6d297998307e931d8e0` |
| Inventario y movimientos | 01 | Aprobada | [admin-inventory.html](../design/prototypes/admin-inventory.html) | `4c4bdd61654b12deed65550dd02483a709c8e90e718b8541fe86d75892ca0ce1` |

SHA-256 del conjunto HTML + CSS + JavaScript + fuentes, en el orden indicado arriba:

`c8ccac9dc863a0246246fff27d9e233f028280085b6b2edf6cb2b3379a7e416b`

La huella incorpora las rutas relativas y separadores NUL antes y después de cada contenido.

## Verificación técnica realizada

- 82 pruebas de backend aprobadas; cobertura global 96,53 %.
- Cobertura de ramas de dominio y aplicación: 96,43 %.
- 36 pruebas de prototipos aprobadas en Chromium, Firefox y WebKit.
- Tamaños comprobados: 320, 360, 390, 768, 1024 y 1440 px.
- Capturas de escritorio y móvil generadas con Chromium.
- Verificar técnicamente una vista no constituye aprobación visual del propietario.

## Implementación aprobada

Las seis vistas se integraron en Astro, con sesiones verificadas por Flask,
proxy de un único origen, formularios administrativos e inventario y carrito reales.
Se conservaron la paleta y la composición de la revisión aprobada.

Verificación del frontend: 12 pruebas unitarias y 6 pruebas de aplicación aprobadas,
con Chromium, Firefox y WebKit. La aplicación se verificó con Flask y PostgreSQL
temporales. Tipos, lint, compilación y auditoría de dependencias completados.

La conexión comercial continúa pendiente de backend/.env y de los datos reales
del catálogo, el teléfono de WhatsApp y los archivos originales de marca.

## Revisión 02: catálogo importado

Solicitada el 25 de octubre de 2026. Estado: no aprobada por el propietario.
La autorización para crear esta demostración no constituye aprobación de su resultado.

Prototipo: [catalog-import.html](../design/prototypes/catalog-import.html).
Capturas de catálogo, ficha y carrito en escritorio y móvil:
[índice de revisión](../design/README.md#revisión-02-catálogo-importado).

Utiliza 130 perfumes, 400 presentaciones y 132 fotografías del HTML proporcionado,
con filtros, cantidades y carrito simulados mediante HTTP. La fotografía de Delina
está pendiente. Mantiene disponibilidad sin confirmar y no envía compras.

La revisión 01 conserva sus archivos y aprobaciones. La aplicación principal continúa
conectándose a Flask. Los recursos temporales del frontend se retiraron el 1 de noviembre de 2026.

## Extensión sin prototipo: acordes, usos y perfiles (2 de noviembre de 2026)

Por instrucción del propietario se incorporaron al frontend, sin un prototipo nuevo, los controles
de acordes, tipos de uso y perfiles olfativos que el backend ya admitía: grupos de casillas en el
editor de perfumes y en los filtros públicos, y etiquetas en la tarjeta y la ficha. Reutilizan los
componentes aprobados (`filter-group`, `check-label`, `attribute`). No constituyen una aprobación
visual nueva; un prototipo posterior puede reemplazarlos. En configuración, cada fila incorpora un
botón Activar/Desactivar con el mismo estilo de «Editar».

## Presentación de la portada (2 de noviembre de 2026): propuestas rechazadas

La franja de degradado bajo la portada se rechazó porque desplazaba el catálogo hacia abajo y se
retiró del código. Los tres prototipos siguientes (degradado a media pantalla con tarjetas en
negativo) también se rechazaron y sus archivos se eliminaron.

## Presentación de la portada (2 de noviembre de 2026): nuevas propuestas con animación

El propietario pidió tres propuestas de tendencia que armonicen con la marca. Pendientes de elección:

| Prototipo | Archivo | Idea | Estado |
|---|---|---|---|
| 1 Luces apagadas | `design/prototypes/home-1-luces-apagadas.html` | Showroom oscuro con foco que sigue el cursor e interruptor de luces (negro a blanco con tarjetas en negativo) | Pendiente de elección |
| 2 Cilindro | `design/prototypes/home-2-cilindro.html` | Carrusel 3D de frascos con tipografía fantasma y color ambiente tomado de la foto | Gusta; se usará para perfumes completos |
| 3 Bento vivo | `design/prototypes/home-3-bento-vivo.html` | Mosaico claro con inclinación 3D, contadores y filtro por familia | Solo se conserva la cinta de marcas |

Respuesta del propietario: el Cilindro se reserva para perfumes completos con la cinta inclinada de
marcas del Bento (revisión 2.1) y los decants necesitan una propuesta propia, simple de usar.

### Revisión 2.1 y propuestas para decants (2 de noviembre de 2026)

| Prototipo | Archivo | Idea | Estado |
|---|---|---|---|
| Perfumes completos: Cilindro con cinta | `design/prototypes/home-2-cilindro.html` | 24 frascos completos de la semilla, cinta de marcas en movimiento que resalta la casa del frasco activo | Aprobado e implementado el 2 de noviembre de 2026 |
| Decants A: Cata en cartas | `design/prototypes/decants-a-cata-en-cartas.html` | Cartas que se deslizan (probar o pasar), bandeja "Tu cata" con tamaños y total | Descartado |
| Decants B: Estuche de cata | `design/prototypes/decants-b-estuche-de-cata.html` | Catálogo con filtro por familia y estuche de 4 huecos con frasquitos que se llenan | Descartado como página; sus tarjetas pasan al carrito |
| Decants C: Frasco vivo | `design/prototypes/decants-c-frasco-vivo.html` | Un frasco con líquido animado cuyo nivel es el tamaño elegido; color tomado de la foto | Aprobado e implementado el 2 de noviembre de 2026 |

### Decants C elegido: revisión con lista y carrito (2 de noviembre de 2026)

Decisión del propietario: se elige C (Frasco vivo). B no se usará como página; sus tarjetas con
frasquito, mililitros y precio pasan al carrito. Cambios pedidos y reflejados en
`design/prototypes/decants-c-frasco-vivo.html`, aprobado por el propietario el 2 de noviembre de 2026
y implementado en `frontend/src/features/catalog/DecantStudio.astro`:

- Lista de decants a la derecha, en tarjetas, con búsqueda, filtros por familia y público y orden.
- Frasco animado, datos del perfume y precio a la izquierda; al elegir otro perfume cambian.
- Mililitros por botones visibles junto al frasco, y también por las marcas del frasco y el arrastre.
- Tras agregar, el propietario no eligió entre a) resumen con total y cantidad en la página y
  b) solo el contador del carrito. Se implementó a) por defecto; pasar a b) es un cambio menor
  pendiente de su decisión.
- Carrito en panel lateral con una tarjeta por línea: frasquito, mililitros editables, cantidad,
  precio y total.

Diferencias de la implementación respecto del prototipo:

- La lista conserva los filtros del backend (casa, acordes, usos, perfiles, tamaños, precio y
  disponibilidad) dentro de "Más filtros", además de los chips de familia y público.
- El carrito muestra el frasquito con el color de la fotografía y los ml editables a partir de la
  cotización del backend; el límite de 20 unidades por presentación sigue vigente.
- Se retiró el avance automático y el conmutador a/b propio del prototipo.
- Con el inventario sin existencias (estado actual de `beront-bd`) todo figura "Agotado".

Límite de 4 huecos del estuche (B) es solo ilustrativo: cualquier límite o combinación es una decisión
comercial del propietario, no se ha definido ni se implementará sin su aprobación.

Datos de los prototipos: fotos, nombres, casas y precios reales de la semilla (130 perfumes, 42 casas,
decants desde $3.00). Respetan `prefers-reduced-motion` y no usan emojis.

### Perfumes completos: implementación del Cilindro con cinta (2 de noviembre de 2026)

Implementado en `frontend/src/features/catalog/CylinderPage.astro` y `cylinder.ts`. Diferencias
respecto del prototipo:

- Sin avance automático: el carrusel es manual (flechas, miniaturas, teclado, arrastre y botones
  visibles en todos los tamaños), como en la tienda aprobada; la cinta de marcas sí se mueve y se
  detiene con "Reducir animaciones" o con la preferencia del sistema.
- La cinta usa las casas de los perfumes que se están mostrando y resalta la del frasco activo.
- Búsqueda, familia, público, orden y "Más filtros" quedan debajo de las miniaturas, para no bajar el
  carrusel; filtran sin recargar la página y la paginación del backend se conserva.
- Tras agregar se muestra el resumen con cantidad y total (opción a) y no se abre el carrito.
- La portada (`/es/`) muestra el estudio de decants, igual que `/es/catalog/decants`.
- Se retiraron los componentes de catálogo anteriores (cuadrícula, héroe y filtros laterales) y
  sus estilos.

## Revisión 03: simplificación del catálogo

Solicitada el 25 de octubre de 2026. Estado: aprobada por el propietario el 31 de octubre de 2026,
con modificaciones por detallar; cada una se registrará en una revisión posterior.
El propietario confirmó un carrusel de fotografías en el bloque principal.

SHA-256 de los archivos aprobados:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/catalog-refined.html` | `3673ab593cc3d6eff667a131e1894415d6359f39e9970513e2a719a9cb5d45cf` |
| `design/assets/catalog-refined.css` | `bdc585ca238e7327aa0069050952311619551a79496442e908f5cb7cffad9d8e` |
| `design/assets/catalog-refined.js` | `91b33b243fe929741532c29e55b3d63b02b11f6b10a94839895e8149b7698239` |

Prototipo: [catalog-refined.html](../design/prototypes/catalog-refined.html).

Cambios sometidos a revisión: cabecera, bloque principal y pie negros; carrusel manual;
selección de presentación y agregado desde tarjetas; resumen automático y continuación
WhatsApp simulada; controles amplios, accesibilidad y armonización CSS de fondos de fotografías.
No se modificaron las vistas de la aplicación principal conectada a Flask.

Referencias visuales y recorrido medido de tres acciones:
[índice de revisión 03](../design/README.md#revisión-03-recorrido-y-controles).
Nueve pruebas de navegador de esta revisión aprobadas. Tipos, lint y compilación sin errores.


## Revisión 04: checkout, seguimiento y administración

Preparada el 27 de octubre de 2026. Decisiones del propietario el 31 de octubre de 2026:

| Vista | Decisión |
|---|---|
| `checkout.html` (datos y envío) | Aprobada. |
| `order-tracking.html` (pedido recibido y seguimiento) | Aprobada; el diálogo de recuperación cambia por la decisión descrita en la revisión 05. |
| `admin-media.html` (biblioteca de fotografías) | Aprobada. |
| `admin-orders.html` (gestión de pedidos) | Aprobada; se retira la pestaña de recuperación de códigos (revisión 05). |
| `admin-settings.html` (configuración) | No aprobada: la pestaña de catálogo mezclaba conceptos. Rehecha en la revisión 05. |

La huella conjunta siguiente corresponde a la preparación original del 27 de octubre y ya no
es reproducible, porque los archivos modificados por la revisión 05 comparten fuentes con ella.
SHA-256 de los archivos aprobados sin modificación posterior:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/checkout.html` | `9a9217c4df9dfdbdb71db54f6311264785121c596e5ed81f0d691b5919c14ce2` |
| `design/prototypes/admin-media.html` | `b8dd2c4232020ad9fc4561fff7167176d375b368f64d91881d44145a32306570` |
| `design/assets/checkout.css` | `5b8027bcc5c43cad956b25fd112c0bbd6b3e565d1632fc7d82ac23f401641a8a` |
| `design/assets/admin-commerce.css` | `290346e6fdb44b867acea8c49f76d10cca8d347fe5b5da9becb3ee3ea38cdb35` |

Vistas: `checkout.html`, `order-tracking.html`, `admin-settings.html`, `admin-media.html`
y `admin-orders.html`. Apertura e interacciones: [design/README.md](../design/README.md).
Las rutas de revisión leen la semilla y fotografías de `backend/semillas/catalogo/`;
no son páginas Astro comerciales ni envían formularios a la API real.

Huella SHA-256 conjunta de los cinco HTML y cuatro CSS/JS, ordenados por ruta,
con separadores NUL antes y después del contenido:

`187455823a6f1e47e98b948aaacf2ac450f10e795116e5d37dd8a90e5e9a9052`

Fuente de datos de esta revisión (SHA-256 del JSON de semilla):
`cd38e9946fb1771a02f82f27c31f8cd50014a4cc5fa47504c32e94bc729a4256`.

Verificación: 12 pruebas aprobadas entre Chromium, Firefox y WebKit;
anchos 320, 360, 390, 768, 1024 y 1440 px, ES/EN, controles, foco y ausencia de desbordamiento.
Capturas de las cinco vistas a 390 y 1440 px en `design/reviews/commerce-<vista>-<ancho>.png`.
La verificación técnica no constituye aprobación visual.


## Revisión 05: ajustes de la revisión 04

Preparada el 31 de octubre de 2026. Estado: aprobada por el propietario el 31 de octubre de 2026.
Aplica las decisiones del propietario sobre la revisión 04; no modifica la revisión 03.

Configuración (`admin-settings.html`), pestañas separadas por concepto:
- Categorías: agrupan casas comerciales (árabe, diseñador, nicho). Cada categoría muestra sus
  casas y cada casa pertenece a una sola categoría; sus perfumes la heredan.
- Género: mujer, hombre y unisex, separado de las categorías.
- Acordes, Tipo de uso y Perfil olfativo: listas propias, sin valores precargados. Los nombres
  de pestaña "Tipo de uso" y "Perfil olfativo" son propuestas pendientes de confirmar.
- Presentaciones en ml: pestaña propia, con nombres ES/EN.
- Envíos, Bancos y contacto y Estados: sin cambios.

Gestión de pedidos (`admin-orders.html`): se retira la pestaña de recuperación de códigos.
Seguimiento (`order-tracking.html`): la recuperación verifica la cédula y anuncia el envío del
código al correo registrado, con respuesta uniforme. El tiempo de espera de 10 minutos entre
reenvíos no se representa todavía: está pendiente de confirmar su alcance.

La semilla corrige el nombre de la categoría "Árabe" (antes "Arábe").

SHA-256 de los archivos modificados:

| Archivo | SHA-256 |
|---|---|
| `design/prototypes/admin-settings.html` | `090ddb6de4489bc0b8ca01a3f1e288e840518238fe8f1c9eddd2636892804f8d` |
| `design/prototypes/admin-orders.html` | `2f913300ac2f082780a8955565a7ce290df386d479894810e970252aaad88535` |
| `design/prototypes/order-tracking.html` | `fb93010c41a711ae6929c39f144512f5e472811a10ecf10389859b0bc5fe8480` |
| `design/assets/checkout.js` | `95601402124a877acb238c5ffc6d0dd5cdfd4ed803487857fecdd60e132032a6` |
| `design/assets/admin-commerce.js` | `a41bae6626e68e838e21b5579c4b5910c9464f51318900680dfb34fba568a65e` |
| `backend/semillas/catalogo/catalogo.json` | `34aa443bfd3bfac7d6172937dcf7a7178fd339257fe3a51a8cc48c9788f9e764` |

Verificación del prototipo: 12 pruebas de navegador aprobadas en Chromium, Firefox y WebKit; anchos
320, 360, 390, 768, 1024 y 1440 px, ES/EN y sin desbordamiento. Capturas regeneradas en
`design/reviews/commerce-<vista>-<390|1440>.png`.

## Implementación de las revisiones 04 y 05

El 31 de octubre de 2026 el propietario aprobó las revisiones 04 y 05 y pidió implementarlas.
Se integraron en Astro, con backend completo y probado, las cinco vistas: checkout, pedido recibido
y seguimiento, biblioteca de fotografías, gestión de pedidos y configuración. Diferencias respecto
de los prototipos, por no existir su equivalente en la aplicación:

- La configuración reemplaza el selector de escenarios por datos reales de la API y crea los
  identificadores (slug) a partir del nombre.
- La biblioteca vincula una fotografía a un perfume desde su diálogo de detalle, en lugar del
  selector de hasta cinco fotografías del prototipo.
- El resumen del checkout muestra texto sin fotografía, igual que el carrito aprobado.
- Si el propietario no configuró el WhatsApp comercial, el pago por WhatsApp se deshabilita.
- El carrito añade el enlace "Continuar con la compra" hacia el checkout.
- La navegación administrativa incorpora Pedidos, Biblioteca y Configuración.
- El editor de perfumes (revisión 01) recibe el género y la categoría de la casa desde la API;
  la asignación de acordes, tipos de uso y perfiles al perfume y sus filtros públicos requieren un
  prototipo que todavía no existe.

La revisión 03 se implementó mediante la revisión 06.


## Revisión 06: tienda unificada de las revisiones 03, 04 y 05

Solicitada y preparada el 31 de octubre de 2026 como un prototipo único que unía el catálogo
negro de la revisión 03 con el checkout, el seguimiento y la administración de las revisiones 04
y 05. El propietario la aprobó el 31 de octubre de 2026 y pidió implementarla y retirar el
prototipo temporal; sus archivos, capturas y pruebas se eliminaron tras la implementación.
Los prototipos de las revisiones 03 a 05 se conservan como referencia en `design/`.

Decisiones aprobadas e implementadas en Astro (`frontend/src/`):

- Cabecera, franja de envíos y pie negros en toda la tienda, con "Mi pedido" en la cabecera y
  "Acceso administrativo" en el pie. La administración conserva su navegación lateral negra.
- Bloque principal negro con carrusel manual (flechas, indicadores, teclado y gesto táctil, sin
  avance automático) con perfumes que tienen fotografía; sin fotografías muestra la ilustración.
- Tarjetas con presentaciones visibles, precio por tamaño, cantidad con botones SVG y
  "Agregar" directo; una presentación agotada deshabilita su botón.
- Un solo carrito, abierto como diálogo desde la cabecera, la barra flotante o al agregar.
  "Continuar con la compra" es la acción principal; "Continuar por WhatsApp" queda como
  secundaria y revisa precios y disponibilidad antes de abrir WhatsApp.
- Checkout y seguimiento comparten cabecera y pie; el primer paso del checkout vuelve al catálogo.

Diferencias respecto del prototipo, por no existir su equivalente en la aplicación:

- Los datos proceden de la API real: sin la línea de totales del catálogo importado ni disponibilidad
  "por confirmar"; la disponibilidad es la del backend.
- El resumen de WhatsApp simulado y copiable se sustituye por el enlace real configurado por el
  propietario; sin teléfono configurado, el botón se deshabilita con aviso.
- La ficha del perfume sigue siendo una página (`/products/<slug>`), con el mismo pie, cabecera y
  apertura del carrito al agregar, en lugar del diálogo del prototipo.
- Se retiró la página `/cart`; el carrito vive en el diálogo.
- Los filtros móviles conservan el panel lateral de la revisión 01.

Verificación: 24 pruebas de navegador de la aplicación real (Flask y PostgreSQL temporales) en
Chromium, Firefox y WebKit, incluidas las del catálogo, el carrito y el checkout; tipos, lint y
formato sin errores.

## Home: fotografías vigentes y selección diaria — 12 de noviembre de 2026

El propietario solicita usar en el carrusel las fotografías nuevas que reemplazaron a las
anteriores en el catálogo y cambiar los tres perfumes cada día al azar, siempre un árabe,
un diseñador y un nicho. Se conserva la vista aprobada; esta autorización comprende la fuente
de imágenes y la rotación, sin una propuesta visual nueva. Se consulta la foto principal
vigente, sin modificar fotografías ni sus vínculos. Los mensajes personalizados conservan
su configuración. El propietario autoriza expresamente reiniciar solo el backend del puerto
5000 para activar este cambio; se conserva el frontend 4322.

Verificación: 18 pruebas de dominio, integración PostgreSQL temporal y arquitectura; Ruff y
formato correctos. 45 comprobaciones de imágenes y desbordamientos en Chromium, Firefox y
WebKit a 390/768/1024/1440/1920 px. Se verifican la estabilidad durante el día, el cambio a
medianoche de Ecuador, las tres categorías y la actualización inmediata tras sustituir una
foto. El Home habitual en 4322 sirve las nueve fotos vigentes de los tres mensajes iniciales.
Evidencias `design/reviews/home-daily-*`. Sin pruebas en dispositivos físicos.

## Orden de ambos catálogos por marca y modelo — 12 de noviembre de 2026

El propietario solicita ordenar alfabéticamente los catálogos por marcas, con sus modelos
ordenados dentro de cada marca. Se autoriza este cambio de orden en Decants y Perfumes
completos, conservando las vistas aprobadas. El orden predeterminado del backend se aplica
antes de paginar; la opción existente pasa a decir «Marca y modelo» / «Brand and name».
Se conservan los órdenes explícitos por precio y el listado privado.

19 pruebas de catálogo correctas en PostgreSQL temporal, incluyendo marcas, modelos,
paginación, filtros y precios en ambos tipos. Ruff, formato, ESLint y Astro check (98
archivos, sin errores ni advertencias) correctos. Lectura de los 127 decants y 12 completos
ordenados comprobada; evidencia `design/reviews/catalog-brand-order-data.json`.

Con autorización expresa del propietario, se reinicia solo el backend 5000 para activarlo.
14 comprobaciones correctas del orden completo de la API y del listado inicial de ambas
vistas en Chromium, Firefox y WebKit a 390/1440 px; etiqueta y márgenes correctos. Evidencia
`design/reviews/catalog-brand-order-checks.json`. Se conserva el frontend habitual 4322 y
se cierra la instancia temporal 4323. Sin pruebas en dispositivos físicos.

## Ajuste de completos y Home — 12 de noviembre de 2026 — Autorizado e integrado

El propietario solicita quitar la deformación y reducción progresiva de los frascos
laterales en completos, manteniendo el seleccionado algo mayor, y ampliar los perfumes
del Home al pasar el cursor. Se retiran perspectiva, profundidad y giro del carrusel:
los cuatro vecinos usan la misma escala 0,9 y el activo conserva escala 1. La revisión
vigente de `design/prototypes/completos-protagonista-r05.html` usa su propio runtime
actualizado; R04 conserva su motor anterior. El Home amplía cada imagen un 8% con puntero
preciso, respetando la reducción de movimiento y sin sustituir el movimiento del grupo.

315 comprobaciones correctas en Chromium, Firefox y WebKit: doce perfumes en ocho tamaños,
proporciones sin giro, escalas laterales iguales, activo mayor y datos de compra visibles;
y ampliación de las nueve imágenes de los tres primeros mensajes del Home. Astro check,
ESLint, formato, build y dos pruebas unitarias correctos. Capturas y resultados en
`design/reviews/{completos-frontal-*,home-bottle-hover.png,frontal-hover-checks.json}`.
Vista real de completos revisada en Chrome. Servidores habituales conservados y frontend
temporal 4323 cerrado al terminar. No se probaron dispositivos físicos.

## Navegación pública de catálogo — 13 de noviembre de 2026 — Autorizada e integrada

El propietario solicita ocultar por ahora los demás menús y dejar Home, Decants y Perfumes
completos. Se conserva la identidad del menú aprobado, mostrando sus tres accesos en una
columna compacta y tres columnas cuando hay espacio. Cabecera y pie usan esas secciones;
idioma y accesibilidad permanecen en cabecera. Pedidos, carrito, compra y accesos de
administración se omiten de las vistas públicas. Los catálogos conservan precios, fotos,
selección, animación y filtros; el Home muestra sus tres mensajes dirigidos al catálogo.
El menú privado permanece completo. Es una configuración reversible, sin borrar funciones.

75 comprobaciones correctas en Chromium/Firefox/WebKit, ocho tamaños y las tres secciones,
incluyendo teclado, precios/variantes en ficha, idioma, accesibilidad y carrito previamente
guardado. No se emiten solicitudes de cotización desde estas vistas. Otras 15 pruebas de
menú completo, sesión, permisos y fotos pasan con PostgreSQL y servidores temporales;
27 pruebas unitarias, Astro check, ESLint, Ruff, formato y build correctos. Evidencias
`design/reviews/catalog-only-*`. No se reinician los servidores del propietario ni se
modifica la base de datos. No se probaron dispositivos físicos.
