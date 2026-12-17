import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

export const ORIGIN = "https://www.dravictoriagomez.com.br";
export const ENDPOINT = "https://api.indexnow.org/indexnow";
// Public by design: IndexNow verifies it against public/<KEY>.txt.
export const KEY = "4939bde980127e21ca2537eb9998f24f";
const KEY_URL = `${ORIGIN}/${KEY}.txt`;
const MAX_URLS = 10_000;
const TIMEOUT_MS = 15_000;

const HELP = `Uso: npm run indexnow -- [opciones] [URL ...]

Notifica a IndexNow URLs nuevas, modificadas o eliminadas.
Sin --send solo simula: muestra la solicitud y no la envía.

  --sitemap           Añade todas las URLs del sitemap publicado
  --sitemap-url URL   Igual, leyendo otro sitemap (por ejemplo, el local)
  --dry-run           Simulación explícita (comportamiento por defecto)
  --send              Envía la solicitud real
  --help              Muestra esta ayuda`;

const ERRORS = {
  400: "formato no válido",
  403: "clave no válida: el archivo no existe o no contiene la clave",
  422: "las URLs no pertenecen al host o la clave no cumple el protocolo",
  429: "demasiadas solicitudes (posible spam)",
};

export function validateUrls(inputs) {
  const urls = new Set();
  const errors = [];
  for (const input of inputs) {
    const url = URL.canParse(input) ? new URL(input) : null;
    if (!url) errors.push(`${input}: no es una URL absoluta válida`);
    else if (url.origin !== ORIGIN) errors.push(`${input}: debe pertenecer a ${ORIGIN}`);
    else if (url.username || url.password) errors.push(`${input}: no puede incluir credenciales`);
    else if (url.hash) errors.push(`${input}: no puede incluir un fragmento (#)`);
    else urls.add(url.href);
  }
  if (errors.length) throw new Error(`URLs rechazadas:\n  ${errors.join("\n  ")}`);
  if (!urls.size) throw new Error("No hay URLs que notificar. Usa --help para ver las opciones.");
  if (urls.size > MAX_URLS) throw new Error(`Máximo ${MAX_URLS} URLs por solicitud; hay ${urls.size}.`);
  return [...urls];
}

export function parseSitemap(xml) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return [...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/gs)].map(([, loc]) =>
    loc.replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => entities[entity]),
  );
}

async function request(fetcher, url, options = {}) {
  try {
    const response = await fetcher(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...options,
    });
    return { status: response.status, headers: response.headers, body: await response.text() };
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "tiempo de espera agotado" : (error.cause?.message ?? error.message);
    throw new Error(`Sin respuesta válida de ${url}: ${reason}`, { cause: error });
  }
}

async function readSitemap(fetcher, url) {
  const { status, body } = await request(fetcher, url);
  if (status !== 200) throw new Error(`El sitemap ${url} respondió HTTP ${status}.`);
  const urls = parseSitemap(body);
  if (!urls.length) throw new Error(`El sitemap ${url} no contiene URLs.`);
  return urls;
}

async function checkPublishedKey(fetcher) {
  const { status, body } = await request(fetcher, KEY_URL);
  if (status !== 200 || body.trim() !== KEY) {
    throw new Error(`La clave no está publicada en ${KEY_URL} (HTTP ${status}). Despliega el sitio antes de enviar.`);
  }
}

async function submit(fetcher, payload) {
  const { status, headers, body } = await request(fetcher, ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  if (status === 200) return "HTTP 200: URLs recibidas correctamente.";
  if (status === 202) return "HTTP 202: URLs recibidas; validación de la clave pendiente.";

  const reason = ERRORS[status] ?? (status >= 500 ? "error del servidor de IndexNow" : "respuesta inesperada");
  const retryAfter = headers.get("retry-after");
  const detail = body.trim().slice(0, 500);
  throw new Error(
    `IndexNow respondió HTTP ${status}: ${reason}.` +
      (retryAfter ? `\nRetry-After: ${retryAfter}. Espera antes de repetir el envío.` : "") +
      (detail ? `\nDetalle: ${detail}` : ""),
  );
}

export async function main(args, { fetcher = fetch, log = console.log } = {}) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      sitemap: { type: "boolean" },
      "sitemap-url": { type: "string" },
      "dry-run": { type: "boolean" },
      send: { type: "boolean" },
      help: { type: "boolean" },
    },
  });
  if (values.help) return log(HELP);
  if (values.send && values["dry-run"]) throw new Error("Elige --send o --dry-run, no ambos.");

  const sitemapUrl = values["sitemap-url"] ?? (values.sitemap ? `${ORIGIN}/sitemap.xml` : null);
  const inputs = sitemapUrl ? [...positionals, ...(await readSitemap(fetcher, sitemapUrl))] : positionals;
  const urlList = validateUrls(inputs);
  const payload = { host: new URL(ORIGIN).host, key: KEY, urlList };

  if (!values.send) {
    log(`SIMULACIÓN: no se envía nada a IndexNow.\nPOST ${ENDPOINT}\n${JSON.stringify(payload, null, 2)}`);
    return log(`${urlList.length} URLs válidas. Añade --send para enviarlas.`);
  }

  await checkPublishedKey(fetcher);
  log(`Enviando ${urlList.length} URLs a ${ENDPOINT}...`);
  log(await submit(fetcher, payload));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}
