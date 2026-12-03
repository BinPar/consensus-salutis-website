# Empleo (`?lab=jobs`)

Sección de empleo de la web antigua (`t3-binpar-web`, `/jobs`) llevada a la web nueva con los datos reales del backoffice. Se abre en `/casos-lab?lab=jobs`.

## Qué se trae de Directus

Solo las ofertas, en solo lectura:

- `Offers` publicadas, en su orden (`sort`): título, descripción, `salaryText` y `note`. En la página de la oferta, `salaryText` se muestra como el último requisito (sin el «Nota:» inicial) y `note` no se pinta: el correo de talento ya está en el lateral.
- Sus listas con su título por oferta: `requeriments`, `willValue`, `weOffer`.
- Sus grupos de preguntas (`groups` → `experienceQuestions`): cada pregunta define tipo, obligatoriedad, mínimo y máximo, archivos admitidos y tamaño, opciones del desplegable con «Otro» y un mensaje de error por regla.

No se traen `jobsConfig` (cabecera, textos de éxito, plantilla del correo) ni `offerConfig` (botones, RGPD): esos textos están en `jobs-copy.ts`, reescritos con la voz de marca, y pasarán a `messages/<idioma>/jobs.json`.

La lectura usa `DIRECTUS_URL` y `DIRECTUS_TOKEN` de `.env.local` (fuera de git), los mismos que la web antigua. Sin ellos, la propuesta muestra el estado vacío con un aviso.

## Idiomas y URL

- `es` y `en` con contenido propio de Directus; `ca`, `gl` y `eu` muestran la oferta en castellano; `pt` se descarta.
- URL de cada oferta: título sin tildes ni marca de género más los 8 primeros caracteres del id (`/empleo/programador-analista-full-stack-12fce0a1`). Solo cuenta el código final: si cambia el título, el enlace antiguo sigue funcionando y se corrige al actual. El UUID completo de la web antigua también se acepta.
- En el laboratorio: `jobsOffer=<slug>`, `jobsLang=es|en` y `jobsVariant` con la propuesta de listado: 01 Índice (`index`), 02 Fichas (`cards`), 03 El hueco en el equipo (`gap`), 04 Lo que construirías (`build`), 05 Pregunta abierta (`ask`), 06 Tablero (`board`), 07 Vídeo (`video`), 08 Editor con IA (`ai`) y 09 Fichas 2 (`cards2`). La 09 es la aprobada: Fichas con la cabecera «Por qué BinPar» (`jobs-why.tsx`) sobre las ofertas abiertas.

## Envío

El formulario se genera con las preguntas de cada oferta como un asistente: un paso por grupo (`wizardSteps`), con línea de tiempo numerada, «Anterior» y «Siguiente». Los nodos de la línea de tiempo también llevan a cualquier paso sin validarlo; solo «Siguiente» valida los campos del paso, con el aviso bajo cada uno (sin resumen). La privacidad y el envío van en el último. Si el servidor devuelve errores de un paso anterior, el asistente vuelve a él. Valida en el navegador y, al enviar, una Server Action (`jobs-actions.ts`) vuelve a leer la oferta y valida en el servidor con las mismas reglas (`jobs-validation.ts`).

En el laboratorio **no se escribe nada**: no se crea la candidatura, no se sube el CV y no se envían ni el aviso de Discord ni el correo. La pantalla de éxito muestra lo que haría el envío real: la candidatura (`candidacies`), las respuestas (`answers`), el mensaje de Discord (igual que el de la web antigua, con `<nombre>_other` y sin avisar si el correo es de `@binpar.com`) y el correo al candidato desde `talent@binpar.com`.

## Diseño

No hay estilos propios: empleo se compone con las piezas de la web.

- Listado: la portada del blog (fondo animado, texto a la izquierda y ficha destacada a la derecha), la banda fija del listado y las filas numeradas de `BlogArticleList`. La propuesta 02 cambia las filas por fichas. En las portadas con ficha destacada, las ofertas rotan con fundido y los números de `PlaybackControls`, y la ficha se ancla a la retícula de 44 px.
- Listado 09 Fichas 2: las fichas muestran la descripción completa; en móvil se corta a cuatro líneas con «Ver más». Toda la ficha es un enlace (enlace estirado en el título).
- Oferta: la página de artículo del blog (vuelta al listado en el antetítulo, titular a dos tonos con el tamaño de los encabezados de sección de la home, cuerpo con `articleBodyClassName` y secciones en `h2`). Bajo el titular va la fecha de actualización (o de publicación) y, en móvil, un enlace «Inscribirme en la oferta» que baja al formulario. Un velo blanco cubre toda la columna de texto para que se lea sobre el fondo animado.
- Desde 1024 px el formulario va fijo a la derecha, con la altura limitada a la pantalla: la línea de pasos y los botones quedan siempre a la vista y las preguntas hacen scroll. Entre 1024 y 1439 px la columna mide 384 px y las preguntas van a una columna; desde 1440 px, 544 px y dos columnas. Con dos columnas, etiqueta y campo se alinean por filas (subgrid) y la pregunta que quedaría sola ocupa todo el ancho.
- Formulario: la tarjeta, los campos, la casilla de privacidad, el botón y el aviso de éxito del formulario de contacto. Los desplegables usan `SelectMenu`, el selector propio de la web.
- Pie de página y enlace lateral de LinkedIn de producción.

Las barras de scroll de toda la web (finas, en primary) se definen en `src/styles/globals.css`.

Las clases salen de `jobs-ui.ts`, que reexporta las del blog y copia las de contacto (no están exportadas). El idioma y la URL futura se cambian desde la píldora ámbar de abajo a la izquierda, que solo existe en el laboratorio.

## Para producción

- Rutas `/empleo` y `/empleo/[slug]` en `[locale]`, con `pathnames` traducidos (`/en/careers`) y redirecciones 301 desde `/jobs` y `/jobs/<uuid>`.
- Ruta `POST /api/empleo` (multipart): mismo origen, límite de tamaño, trampa para bots, validación con `validateApplication`, comprobación del tipo real del archivo, y escritura en Directus (candidatura, archivo, respuestas) deshaciendo lo creado si algo falla. Después, Discord y el correo con Resend.
- JSON-LD `JobPosting`, entrada en el sitemap y enlace en la navegación o en Equipo.
- La lectura de Directus pasará a `fetch` con revalidación de Next (aquí usa `node:https` porque la prueba de aislamiento prohíbe `fetch` en el laboratorio).
