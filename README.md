This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## IndexNow

Avisa a los buscadores compatibles de URLs nuevas, modificadas o eliminadas. El envío es siempre manual: ni el build ni las visitas lo ejecutan. Sin `--send`, el comando solo simula.

```bash
npm run indexnow -- --help

# Simular y enviar las URLs del sitemap publicado (envío inicial)
npm run indexnow -- --sitemap --dry-run
npm run indexnow -- --sitemap --send

# Simular y enviar URLs concretas
npm run indexnow -- https://www.dravictoriagomez.com.br/terapia-de-casal
npm run indexnow -- https://www.dravictoriagomez.com.br/terapia-de-casal --send

# Pruebas, sin acceso a la red
npm run test:indexnow
```

En futuras actualizaciones:

1. Despliega el cambio y comprueba que se ve en producción.
2. Simula con las URLs afectadas y revisa la lista. Si cambió el contenido en los dos idiomas, incluye ambas URLs.
3. Repite el comando con `--send`.

- Envía solo lo que haya cambiado. `--sitemap` es para el envío inicial o para cambios que afecten a todas las páginas.
- Para una página eliminada o redirigida, envía la URL antigua cuando ya responda 404, 410 o con la redirección.
- Espera al menos 10 minutos antes de reenviar la misma URL. Ante un error 429, respeta el tiempo de `Retry-After`. El script no reintenta.
- HTTP 200 indica recepción y HTTP 202, que falta validar la clave. Ninguno garantiza la indexación. Si algo falla, el comando termina con código 1.

La clave es pública por diseño. Para cambiarla, genera otra con `openssl rand -hex 16`, actualiza `KEY` en `scripts/indexnow.mjs`, sustituye `public/<clave>.txt` por un archivo con el nuevo nombre y contenido, ejecuta las pruebas y despliega antes de enviar.

Referencias: [documentación](https://www.indexnow.org/documentation) y [preguntas frecuentes](https://www.indexnow.org/faq) de IndexNow.
