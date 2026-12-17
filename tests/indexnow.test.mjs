// Run with npm run test:indexnow. Every request is simulated; nothing reaches the network.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { ENDPOINT, KEY, ORIGIN, main, parseSitemap, validateUrls } from "../scripts/indexnow.mjs";

const PAGE = `${ORIGIN}/terapia-de-casal`;
const KEY_URL = `${ORIGIN}/${KEY}.txt`;

async function run(args, routes = {}) {
  const calls = [];
  const output = [];
  const fetcher = async (url, options) => {
    calls.push({ url, ...options });
    const route = routes[url];
    if (!route) throw new Error(`Unexpected request: ${url}`);
    return route();
  };
  let error;
  try {
    await main(args, { fetcher, log: (line) => output.push(line) });
  } catch (caught) {
    error = caught;
  }
  return { calls, output: output.join("\n"), error };
}

const send = (respond, args = [PAGE]) =>
  run(["--send", ...args], { [KEY_URL]: () => new Response(KEY), [ENDPOINT]: respond });

test("key is valid and published in public", async () => {
  assert.match(KEY, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal(await readFile(new URL(`../public/${KEY}.txt`, import.meta.url), "utf8"), KEY);
});

test("the script uses the site's canonical origin", async () => {
  const site = await readFile(new URL("../app/site.ts", import.meta.url), "utf8");
  assert.ok(site.includes(`origin = "${ORIGIN}"`));
});

test("URLs are normalized, escaped and deduplicated", () => {
  assert.deepEqual(validateUrls([ORIGIN, `${ORIGIN}/`, `${ORIGIN}/sessão`]), [`${ORIGIN}/`, `${ORIGIN}/sess%C3%A3o`]);
});

test("invalid URLs block the whole request", async () => {
  for (const url of [
    "/terapia-de-casal",
    "https://dravictoriagomez.com.br/",
    "http://www.dravictoriagomez.com.br/",
    "https://www.dravictoriagomez.com.br:8443/",
    "https://www.dravictoriagomez.com.br.example.com/",
    "https://user:pass@www.dravictoriagomez.com.br/",
    `${ORIGIN}/#faq`,
  ]) {
    const { calls, error } = await run(["--send", PAGE, url]);
    assert.match(error.message, /URLs rechazadas/, url);
    assert.equal(calls.length, 0);
  }
  assert.throws(() => validateUrls([]), /No hay URLs/);
  assert.throws(() => validateUrls(Array.from({ length: 10_001 }, (_, i) => `${ORIGIN}/${i}`)), /Máximo/);
});

test("simulation is the default and makes no request", async () => {
  for (const args of [[PAGE], ["--dry-run", PAGE]]) {
    const { calls, output, error } = await run(args);
    assert.equal(error, undefined);
    assert.equal(calls.length, 0);
    assert.match(output, /SIMULACIÓN/);
    assert.ok(output.includes(PAGE));
  }
});

test("conflicting and unknown options are rejected", async () => {
  for (const args of [["--send", "--dry-run", PAGE], ["--sned", PAGE]]) {
    const { calls, error } = await run(args);
    assert.ok(error);
    assert.equal(calls.length, 0);
  }
});

test("sitemap URLs are read, decoded and validated", async () => {
  assert.deepEqual(parseSitemap("<loc>a?x=1&amp;y=2</loc><loc>\n b </loc>"), ["a?x=1&y=2", "b"]);
  const sitemap = `${ORIGIN}/sitemap.xml`;
  const sitemapRun = (respond) => run(["--sitemap"], { [sitemap]: respond });
  const ok = await sitemapRun(() => new Response(`<loc>${PAGE}</loc>`));
  assert.ok(ok.output.includes(PAGE));
  assert.deepEqual(ok.calls.map((call) => call.url), [sitemap]);
  assert.match((await sitemapRun(() => new Response("", { status: 500 }))).error.message, /HTTP 500/);
  assert.match((await sitemapRun(() => new Response("<urlset/>"))).error.message, /no contiene URLs/);
  assert.match((await sitemapRun(() => new Response("<loc>https://example.com/</loc>"))).error.message, /rechazadas/);
});

test("--send posts the documented payload and accepts 200 and 202", async () => {
  for (const status of [200, 202]) {
    const { calls, output, error } = await send(() => new Response("", { status }));
    assert.equal(error, undefined);
    assert.match(output, new RegExp(`HTTP ${status}`));
    assert.deepEqual(calls.map((call) => call.url), [KEY_URL, ENDPOINT]);
    assert.equal(calls[1].method, "POST");
    assert.equal(calls[1].headers["Content-Type"], "application/json; charset=utf-8");
    assert.deepEqual(JSON.parse(calls[1].body), { host: "www.dravictoriagomez.com.br", key: KEY, urlList: [PAGE] });
  }
});

test("nothing is sent when the key is not published", async () => {
  for (const respond of [() => new Response("", { status: 404 }), () => new Response("other")]) {
    const { calls, error } = await run(["--send", PAGE], { [KEY_URL]: respond });
    assert.match(error.message, /clave no está publicada/);
    assert.equal(calls.length, 1);
  }
});

test("HTTP errors are reported without retrying", async () => {
  for (const status of [302, 400, 403, 418, 422, 429, 503]) {
    const { calls, error } = await send(() => new Response("reason", { status, headers: { "Retry-After": "600" } }));
    assert.match(error.message, new RegExp(`HTTP ${status}`));
    assert.match(error.message, /Retry-After: 600/);
    assert.match(error.message, /Detalle: reason/);
    assert.equal(calls.length, 2);
  }
});

test("network failures and timeouts are reported", async () => {
  const network = await send(() => { throw new TypeError("fetch failed", { cause: new Error("ECONNREFUSED") }); });
  assert.match(network.error.message, /ECONNREFUSED/);
  const timeout = await send(() => { throw new DOMException("timeout", "TimeoutError"); });
  assert.match(timeout.error.message, /tiempo de espera agotado/);
});
