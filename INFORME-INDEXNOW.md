# Implementación de IndexNow

17 de diciembre de 2026 · Dominio canónico: https://www.dravictoriagomez.com.br

IndexNow está implementado en el repositorio local. No se hizo commit, push, despliegue ni ningún envío a IndexNow. La clave todavía no está en producción (HTTP 404).

## Cambios

| Archivo | Contenido |
| --- | --- |
| `public/4939bde980127e21ca2537eb9998f24f.txt` | Clave de verificación, de 32 caracteres hexadecimales |
| `scripts/indexnow.mjs` | Script de notificación, sin dependencias nuevas |
| `tests/indexnow.test.mjs` | 11 pruebas con respuestas simuladas |
| `package.json` | Comandos `indexnow` y `test:indexnow` |
| `README.md` | Comandos e instrucciones para futuras actualizaciones |

No se modificó nada en `app/`: diseño, contenido clínico, metadatos, sitemap y robots siguen igual.

## Comportamiento

- **Simulación por defecto.** El envío real exige `--send`. Ni el build ni las visitas ejecutan el script.
- **URLs.** Solo acepta URLs absolutas del dominio canónico con HTTPS. Rechaza el dominio sin www, otros puertos, credenciales y fragmentos. Una sola URL no válida detiene toda la solicitud. Elimina duplicados y aplica el límite oficial de 10 000.
- **Envío inicial.** `--sitemap` lee las URLs del sitemap publicado, sin mantener una segunda lista.
- **Comprobación previa.** Antes de enviar, verifica que la clave esté publicada. Si no lo está, no envía nada.
- **Respuestas.** Acepta 200 y 202. Explica 400, 403, 422, 429, errores 5xx, redirecciones, fallos de red y esperas de más de 15 segundos. Muestra `Retry-After`, no reintenta y termina con código 1 si hay error.

## Pruebas

| Comprobación | Resultado |
| --- | --- |
| `npm run test:indexnow` | 11 de 11 correctas |
| `npm run build` y `npm run lint` | Correctos |
| `tests/seo.py` contra el build local | 2 de 2 correctas |
| Archivo de clave en el servidor local | HTTP 200, texto UTF-8, contenido exacto |
| Simulación con el sitemap local y el de producción | 12 URLs válidas en ambos |
| `tsc --noEmit` | Un error en `.next/dev/types/validator.ts`, archivo generado que apunta a una ruta anterior a la reorganización de `app/`. Sin `.next/dev`, correcto. No se borró. |

La aceptación de la clave por IndexNow no está comprobada: requiere desplegar y hacer un envío real.

## Pasos pendientes de autorización

1. Hacer commit y desplegar.
2. Abrir https://www.dravictoriagomez.com.br/4939bde980127e21ca2537eb9998f24f.txt y comprobar que muestra la clave.
3. Ejecutar `npm run indexnow -- --sitemap --dry-run` y revisar las 12 URLs.
4. Ejecutar una sola vez `npm run indexnow -- --sitemap --send`.

IndexNow está pensado para cambios recientes, no para reenviar contenido antiguo. Después del envío inicial, conviene notificar solo las URLs que cambien. La notificación no garantiza la indexación.
