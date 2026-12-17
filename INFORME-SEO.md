# Auditoría SEO, internacionalización y rendimiento

17 de diciembre de 2026 · Next.js 16.2.6 · App Router · React 19.2.4 · TypeScript 5.9.3 · Tailwind CSS 4

## Resumen

Se conservan las seis direcciones en portugués y se incorporan seis equivalentes en español. Las doce páginas se generan en el build y se pueden leer sin JavaScript. La intervención se limita al repositorio local. No se hizo commit, push, despliegue ni modificación de dominios.

## Diagnóstico inicial por prioridad

| Prioridad | Evidencia antes del cambio | Consecuencia y decisión |
| --- | --- | --- |
| Alta | El host raíz devolvió 307 a www en /terapia-de-casal. El layout, cinco páginas, robots y sitemap usaban el dominio sin www. | El canonical apuntaba a una redirección. Se unificaron todas las referencias públicas con www. La política del host raíz sigue en la plataforma. |
| Alta | Dos componentes cliente arrancaban en portugués y conmutaban con useState. El layout declaraba pt-BR y las tarjetas y enlaces eran portugueses. | El HTML inicial sí incluía portugués. El español carecía de una URL compartible e indexable. Ahora tiene páginas propias y enlaces recíprocos. |
| Alta | El mismo JSON-LD genérico de tipo Psychologist se repetía en todas las URL, sin identificadores ni relación con cada servicio. | Se distinguen persona, perfil, sitio, servicio y página. Se reutilizan los datos ya publicados. |
| Media | Sitemap con fecha de generación como fecha de modificación y sin alternativos. Metadatos repetidos entre archivos. | Se genera desde una tabla de rutas y se omite lastmod hasta tener fechas editoriales fiables. |
| Media | JPEG de 4000 × 6000 de unos 13 MiB, priority obsoleto, dos fuentes Geist descargadas pese a usar Arial y serif del sistema. | Se optimizó la fuente de imagen y se retiraron las descargas tipográficas sin uso. Next Image ya transformaba imágenes antes del cambio. |
| Media | Hidratación de componentes completos para cambiar idioma, enlaces repetidos de “Saiba mais”, etiquetas de idioma fijas y movimiento sin alternativa. | Componentes de servidor, enlaces descriptivos, foco visible y movimiento reducido. |
| Media | En las pruebas de pantalla aparecieron desbordes en portada y crisis a 320 px y en el menú español a 1024 px. | Espaciado adaptable y división de palabras largas. Se ajustó el tono de los rótulos pequeños sobre fondos claros manteniendo la paleta. |
| Seguimiento | El proyecto tenía scripts de build, lint y servidor, sin pruebas automatizadas de rutas. | Se añadió una prueba HTTP con biblioteca estándar de Python. |

El árbol de Git estaba limpio. Se revisaron las páginas, sus configuraciones, el layout, las imágenes, los estilos, robots, sitemap, scripts, dependencias y configuración de Next.js, TypeScript y ESLint. Se mantuvieron Google Analytics, Vercel Analytics, la verificación de Google y el icono. No se añadieron paquetes al proyecto ni se cambiaron package.json, package-lock.json o next.config.ts. Los SVG de plantilla sin referencias se conservaron para evitar eliminar recursos públicos. No se realizó una auditoría de vulnerabilidades de paquetes.

## Rutas y decisiones de implementación

| Portugués | Español |
| --- | --- |
| / | /es |
| /terapia-de-casal | /es/terapia-de-pareja |
| /brasileiros-no-exterior | /es/brasilenos-en-el-exterior |
| /intervencao-em-crise | /es/intervencion-en-crisis |
| /saude-mental-no-trabalho | /es/salud-mental-en-el-trabajo |
| /supervisao-clinica | /es/supervision-clinica |

- **app/(pt)/ y app/es/** contienen los dos layouts raíz y las entradas estáticas. El grupo (pt) es invisible en la URL. La navegación entre idiomas carga un documento nuevo para aplicar el idioma desde el primer byte del HTML. El cambio abre la página equivalente desde el inicio. No hay redirección por IP, cookies o idioma del navegador.
- **app/site-layout.tsx, app/site.ts y app/navigation.tsx** centralizan el documento, las integraciones, el origen público, las rutas, los contactos, los iconos y el selector. La versión general en español usa es. El portugués de Brasil es x-default. La variante es_ES solo se usa como locale de Open Graph.
- **app/home.tsx, app/service-landing-page.tsx y app/content/*.ts** reutilizan las traducciones de las seis páginas previas. Se compararon los dos diccionarios de portada y las cinco configuraciones de servicios con HEAD. Son idénticos. Se mantienen las FAQ nativas, los contactos y los enlaces relacionados en el idioma elegido. El asunto del correo se adaptó al idioma.
- **app/seo.tsx** genera títulos, descripciones, canonical, hreflang, Open Graph, Twitter Cards y JSON-LD. La portada destaca terapia de pareja y el perfil. La página de pareja destaca Brasília, modalidad online, alcance internacional e idiomas. No se añadieron resultados garantizados ni recomendaciones clínicas.
- **app/social-image.tsx y app/{es/,}opengraph-image/route.ts** generan las dos imágenes PNG de 1200 × 630 durante el build. La ruta anterior /opengraph-image se conserva. Las imágenes se asignan explícitamente para evitar que la página 404 herede una imagen de localhost.
- **app/robots.ts y app/sitemap.ts** permiten el rastreo general, anuncian el sitemap con www e incluyen las doce páginas con sus tres alternativos. No se incluyen recursos ni páginas de error en el XML.
- **app/globals.css y public/victoria-hero.webp** añaden foco, margen de desplazamiento para la barra fija y reducción de movimiento. La portada usa preload y tamaños adaptables. Se conserva el JPEG anterior. La variante WebP de 1600 × 2400 ocupa 632 644 bytes.
- **tests/seo.py** comprueba el HTML inicial y los recursos en el servidor de producción. La lista de rutas esperada es independiente de la configuración de la aplicación para detectar pérdidas de URL.

### Identidad y preguntas frecuentes

El grafo comparte /#person y /#website. Cada idioma tiene su propio identificador de página. Los dos idiomas de un servicio comparten el identificador de la ruta portuguesa con el sufijo #service. ProfilePage tiene como entidad principal a la profesional. Cada WebPage de servicio referencia Service, su proveedor y BreadcrumbList. Las preguntas y respuestas proceden del contenido visible y están asociadas a la sección #faq mediante WebPageElement. No se promete que generen resultados enriquecidos ni citas de asistentes.

El CRP 01/19626 se representa como identificador profesional. La formación y las universidades proceden de la sección académica de la portada. Los idiomas proceden de las opciones de atención publicadas. No se añadieron números, acreditaciones, licencias extranjeras, reseñas, precios ni direcciones. La revisión comprobó la correspondencia con el repositorio. No se realizó validación independiente con registros profesionales o universidades.

## Validaciones

La instalación local inicial incluía archivos pendientes de descarga de iCloud y faltaba el binario nativo de SWC. El intento de build con WASM falló. También quedaron tipos de desarrollo generados para el layout anterior. Se apartaron esos tipos de .next/dev, se instaló una copia limpia con npm ci a partir del lockfile y se conservó la instalación anterior en node_modules/.cache/previous-install/node_modules. Se repitieron con éxito el build, TypeScript, ESLint y la prueba HTTP en la propia carpeta del proyecto.

| Comprobación | Resultado |
| --- | --- |
| Sitio público anterior | Respuestas 200 en la portada, terapia de pareja, robots y sitemap con www. La página de pareja respondió 200 para Googlebot, Bingbot y OAI-SearchBot simulados. |
| Producción en copia limpia con npm ci y el mismo lockfile | npm run build correcto. 19 entradas estáticas incluyendo páginas, recursos y rutas internas. Se verificó la igualdad del árbol app con el repositorio. |
| Tipos y lint | node_modules/.bin/tsc --noEmit y npm run lint correctos en la copia limpia y en el proyecto, sin advertencias. |
| Python contra next start | Dos pruebas correctas. Doce páginas, 36 peticiones simuladas de bots, reglas de robots, XML, alternativos, títulos y descripciones únicos, H1, enlaces, anclas, contactos, tarjetas, dos PNG y dos respuestas 404. |
| Datos estructurados | JSON parseable, entidades e identificadores vinculados y FAQ coincidentes con el HTML. No incluye validación externa de Schema.org ni de resultados enriquecidos. |
| Navegación en Chrome local | Portada y pareja, 390 y 1440 px. PT → ES → PT, apertura de FAQ y clics en WhatsApp, correo e Instagram con navegación externa interceptada. No se enviaron mensajes ni se verificó la titularidad o recepción en las cuentas. |
| Adaptación | Doce páginas a 320, 360, 390, 768, 1024 y 1280 px sin desbordamiento horizontal del documento o del extremo derecho de la navegación en la pasada final. |
| Integridad | git diff --check correcto. No había suite de pruebas previa. |

### Rendimiento observado

Chrome local sin limitación de CPU ni red, con conexiones externas bloqueadas. En la última pasada, el LCP observado en la portada fue de 84 ms a 390 px y 36 ms a 1440 px. En terapia de pareja fue de 56 y 32 ms respectivamente. El CLS observado fue 0 en esas cuatro cargas. La imagen optimizada de portada tuvo un cuerpo de 19 172 y 44 152 bytes respectivamente. El navegador identificó elementos de texto como candidatos de LCP.

La duración de los eventos registrados al abrir una FAQ en esa pasada fue de 24 a 40 ms. Una interacción aislada no permite calcular el INP real. Los datos varían con la caché y el equipo. No hay una línea base comparable ni se atribuye una mejora porcentual a estas cifras. Falta medir el percentil 75 de LCP, CLS e INP en producción, con analítica y redes reales. La comprobación de accesibilidad fue parcial y no constituye certificación WCAG.

### Reproducción

Con las dependencias instaladas, ejecutar en el proyecto los siguientes comandos. El último mantiene el servidor en primer plano.

```sh
npm run build
node_modules/.bin/tsc --noEmit
npm run lint
npm start -- --hostname 127.0.0.1 --port 3214
```

En otra terminal, ejecutar `python3 tests/seo.py http://127.0.0.1:3214`. Las pruebas de Chrome fueron adicionales y se ejecutaron con una instalación temporal de Playwright Core externa al proyecto.

## Pendientes tras autorización de publicación

1. Comprobar en la plataforma si se puede sustituir el 307 del dominio sin www por una redirección permanente 301 o 308, conservando ruta y consulta. Verificar también HTTP y evitar cadenas. No se duplicó la regla en Next.js.
2. Tras publicar, verificar en el dominio público canonical, hreflang, robots, sitemap, tarjetas, cabeceras de indexación, cookies y analítica. Repetir las pruebas de navegación con lectores de pantalla, zoom y dispositivos físicos.
3. Enviar el sitemap actualizado en Search Console y Bing Webmaster Tools. Inspeccionar ambas páginas de pareja y atención internacional, comprobar la canónica elegida y revisar registros de CDN para distinguir rastreadores reales de simples cadenas de agente.
4. Validar los grafos publicados en Schema Markup Validator y Rich Results Test. Revisar con la profesional cualquier actualización de formación, matrícula, disponibilidad internacional o contenido clínico antes de incorporarla.
5. Comparar impresiones, clics, consultas, visitas desde asistentes y contactos por idioma y servicio. Medir Core Web Vitals de campo cuando haya suficientes visitas. La accesibilidad técnica no garantiza indexación, posiciones, menciones ni citas.

## Referencias técnicas

Se siguieron las guías instaladas en node_modules/next/dist/docs/01-app sobre internacionalización, layouts raíz, grupos de rutas, metadatos, JSON-LD, imágenes y Route Handlers. Para las variantes lingüísticas se consultó la [guía de Google sobre versiones localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions). También son relevantes las guías de [perfiles de Google](https://developers.google.com/search/docs/appearance/structured-data/profile-page) y [rastreadores de OpenAI](https://developers.openai.com/api/docs/bots/).
