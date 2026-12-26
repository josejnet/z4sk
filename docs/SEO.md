# SEO internacional de Z4SK

## Auditoría inicial — 21 de diciembre de 2026

El dominio de referencia es `https://z4sk.xyz`. Z4SK es una aplicación Next.js 16 en Vercel con Neon. Permite crear cuestionarios sin registro, enviar un enlace y recibir respuestas en un panel privado. El proyecto mide por separado la creación, la apertura y la respuesta mediante eventos internos. La conversión orgánica prioritaria para este trabajo es la creación del cuestionario. Los buscadores informan de clics e impresiones y sus métricas no se atribuyen a sesiones o conversiones individuales.

| Comprobación | Producción antes de los cambios | Implementación local |
| --- | --- | --- |
| HTML y códigos | Portada y páginas legales en HTML. Una URL desconocida devolvía 404. | HTML localizado desde el servidor y 404 comprobado en rutas sin traducción o inexistentes. |
| Idiomas | La portada pública era `en-US`. La interfaz traducía en el navegador. `/es` devolvía 404. | Doce idiomas con portada, listado y detalle de guías y páginas legales estables. El selector conserva la página cuando existe traducción. La auditoría completa sigue en inglés. |
| Metadatos | Canónica en la portada. Las páginas legales tenían título y descripción. No había hreflang. | Canónica propia, títulos, descripciones, Open Graph, Twitter, JSON-LD y hreflang recíproco con `x-default`. |
| Sitemap y acceso | Cinco URLs inglesas. El acceso a Founder mostraba el formulario público con noindex y utilizaba una clave para sus datos. | 73 URLs indexables. Las invitaciones, cancelaciones, campañas QR y Founder quedan fuera del sitemap y emiten noindex. La API SEO exige la clave Founder y responde sin caché. Los previews excluyen la indexación. |
| Buscadores | En los archivos y la configuración de producción inspeccionada no figuraban credenciales para estas integraciones. | Adaptadores de Google y Bing y cola persistente de IndexNow. Pendiente configurar y comprobar cuentas reales. |
| Imágenes | El PNG social de marca pesaba 1,63 MB. Las ilustraciones del recorrido ya tenían WebP local. | JPEG social de 39 KB derivado del mismo recurso. Texto alternativo localizado para la tarjeta social. Las ilustraciones del recorrido son decorativas y el texto adyacente explica cada paso. No se incorporaron imágenes de terceros. Los archivos revisados no identifican una atribución individual para las ilustraciones existentes. |

El sitemap y las etiquetas HTML comparten el mismo registro de URLs. Las antiguas variantes con `?lang=` de idiomas admitidos redirigen con 308 y conservan los demás parámetros. La cabecera `lang` describe el idioma del documento. Los parámetros de seguimiento conservan la canónica sin parámetros. El modo Machine/JSON es una opción de interfaz fuera del sitemap y tiene noindex. Se omite `lastmod` hasta disponer de una fecha editorial fiable para cada URL.

## Referencia por idioma e intención

El inglés de Estados Unidos es el idioma predeterminado existente. El resto de idiomas se publican sin asociarlos a un país concreto. El chino usa `zh-Hans` para identificar la escritura simplificada. Las consultas son hipótesis editoriales para búsquedas sin marca. La línea de base en Google y Bing está pendiente de acceso para los doce idiomas. Una celda sin datos en el panel no representa cero tráfico.

| Idioma | Portada canónica | Consulta inicial sin marca | Guía informativa |
| --- | --- | --- | --- |
| Inglés | `/` | private questionnaire for WhatsApp | `/guides/private-whatsapp-questionnaire` |
| Español | `/es` | cuestionario privado para WhatsApp | `/es/guides/private-whatsapp-questionnaire` |
| Italiano | `/it` | questionario privato WhatsApp | `/it/guides/private-whatsapp-questionnaire` |
| Francés | `/fr` | questionnaire privé WhatsApp | `/fr/guides/private-whatsapp-questionnaire` |
| Alemán | `/de` | privater Fragebogen für WhatsApp | `/de/guides/private-whatsapp-questionnaire` |
| Neerlandés | `/nl` | privévragenlijst voor WhatsApp | `/nl/guides/private-whatsapp-questionnaire` |
| Esperanto | `/eo` | demandaro por WhatsApp | `/eo/guides/private-whatsapp-questionnaire` |
| Portugués | `/pt` | questionário privado para WhatsApp | `/pt/guides/private-whatsapp-questionnaire` |
| Chino simplificado | `/zh` | WhatsApp 私密问卷 | `/zh/guides/private-whatsapp-questionnaire` |
| Hindi | `/hi` | WhatsApp के लिए निजी प्रश्नावली | `/hi/guides/private-whatsapp-questionnaire` |
| Japonés | `/ja` | WhatsApp 非公開アンケート | `/ja/guides/private-whatsapp-questionnaire` |
| Turco | `/tr` | WhatsApp için özel soru formu | `/tr/guides/private-whatsapp-questionnaire` |

La portada responde a la intención de crear. El listado de guías y el detalle enlazan al creador de su idioma. El ejemplo informativo localiza las preguntas para organizar un fin de semana. Privacidad, Términos y Seguridad reutilizan los resúmenes traducidos del producto y enlazan con el texto completo en inglés. La búsqueda de fuente y evidencia técnica se asigna a `/audit`.

## Activar medición

1. **Google Search Console.** Verificar `sc-domain:z4sk.xyz` mediante DNS, o usar la propiedad de prefijo `https://z4sk.xyz/` ya verificada. Dar acceso de lectura a la cuenta que autorizará la app, habilitar Search Console API en Google Cloud y crear un cliente OAuth. Obtener un refresh token con acceso sin conexión y únicamente el alcance `https://www.googleapis.com/auth/webmasters.readonly`. Configurar `GOOGLE_SEO_PROPERTY`, `GOOGLE_SEO_CLIENT_ID`, `GOOGLE_SEO_CLIENT_SECRET` y `GOOGLE_SEO_REFRESH_TOKEN` como variables del servidor. Enviar el sitemap una vez en la consola con una cuenta autorizada. El panel verifica su estado mediante lectura. [OAuth de Google](https://developers.google.com/identity/protocols/oauth2/web-server) · [API de Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
2. **Bing Webmaster Tools.** Añadir o importar el sitio, verificarlo y obtener una clave de API en el portal. Configurar `BING_SEO_SITE` con la URL registrada y `BING_SEO_API_KEY` en el servidor. Enviar el sitemap desde el portal. El panel consulta `GetUserSites` y `GetFeeds`, y separa los datos diarios globales de las consultas y páginas semanales. [API de Bing](https://learn.microsoft.com/en-us/bingwebmaster/)
3. **IndexNow.** Aplicar la migración `2026-12-21-seo-indexnow-queue` con la conexión propietaria del esquema. Comprobar que el rol de ejecución puede hacer `SELECT`, `INSERT` y `UPDATE` en `seo_indexnow_queue`. Configurar `INDEXNOW_KEY` y conservar `CRON_SECRET` en el entorno de producción. Confirmar que `/<clave>.txt` devuelve la clave en texto plano desde el dominio canónico. El cron diario examina exclusivamente las URLs del sitemap. La primera ejecución registra el inventario inicial. Las siguientes encolan cambios en el contenido o los metadatos visibles. La cola deduplica por URL, procesa lotes de hasta cien, registra el último resultado y reintenta errores transitorios hasta ocho veces. `202` indica recepción con validación pendiente. [Protocolo IndexNow](https://www.indexnow.org/documentation)
4. **Referencia orgánica.** En Founder → SEO, consultar 28 días por idioma cuando haya datos. Anotar fecha, impresiones, clics, CTR, posición cuando exista y las consultas objetivo visibles. Google permite filtrar el país del visitante por separado del idioma de la página. Bing solo permite aplicar el idioma al listado de URLs. Registrar por separado las conversiones del panel de producto.

Las credenciales se guardan en la configuración privada del alojamiento. Las pruebas locales usan respuestas sintéticas. La configuración de OAuth y Bing, la comprobación de propiedades y sitemaps con datos reales y la línea de base de tráfico requieren acceso a las cuentas de los buscadores.

## Verificación local

La suite comprueba las 73 respuestas 200, metadatos en el encabezado HTML, reciprocidad de hreflang, JSON-LD, URLs excluidas, redirecciones 308, errores 404 y rechazo de solicitudes sin autenticación. Los adaptadores de Google y Bing se prueban con respuestas sintéticas. En Chrome de escritorio con viewport móvil de 390 px, las 73 páginas mostraron el encabezado principal sin JavaScript y sin desbordamiento horizontal. Con JavaScript activado, el selector conservó la página de detalle al pasar del español al inglés. En una pasada local de portada, listado y detalle en inglés y español, LCP osciló entre 0,10 y 1,09 s y CLS entre 0 y 0,013. Son valores orientativos de laboratorio. Las métricas de campo quedan pendientes del despliegue.

La versión de producción preparada usa Next.js 16.5.3, que incorpora las correcciones de seguridad de diciembre de 2026. [Aviso de Next.js](https://nextjs.org/blog/december-2026-security-release)

## Mejoras del 26 de diciembre de 2026

- La portada muestra un H2 con la consulta objetivo de cada idioma.
- Privacidad, Términos y Seguridad tienen títulos descriptivos en los doce idiomas.
- Las páginas emiten `og:locale` y una imagen social con el lema traducido (`/og-<idioma>.jpg`; el inglés conserva `/og.jpg`).
- El sitemap incluye `lastmod`. Las fechas están en `publicLastModified` y se cambian a mano cuando cambia el contenido de la página.
- Se añaden los datos estructurados `WebApplication` en la portada y `Article` en la guía.
- Search Console: los avisos de redirección, página alternativa y duplicada corresponden a variantes `http`, `www` y `?lang=en`, que ya responden 308. No requieren cambios. Las 19 URLs «rastreadas, sin indexar» son en su mayoría guías y páginas legales breves o traducidas.
- La guía principal añade ajustes y preguntas frecuentes en los doce idiomas. Los datos proceden de `Builder.tsx` y `docs/PRODUCT.md`.
- Nueva guía `/guides/questions-for-whatsapp`, solo en inglés y español. El sitemap pasa de 73 a 75 URLs.
- Founder → SEO consulta los informes al abrir la pestaña e indica qué variables faltan.

### Conectar Google Search Console

1. En Google Cloud, habilitar **Google Search Console API** y configurar la pantalla de consentimiento. Si queda en «Testing», el refresh token caduca a los siete días; hay que pasarla a «In production».
2. Crear un cliente OAuth de tipo **App de escritorio** y descargar su JSON fuera del repositorio.
3. Ejecutar `node scripts/google-seo-connect.mjs "<ruta del JSON>"` y autorizar la cuenta con acceso a z4sk.xyz. El script guarda las tres credenciales en Vercel sin mostrarlas.
4. Volver a desplegar.
