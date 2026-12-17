"""Run against next start with python3 tests/seo.py http://127.0.0.1:3000."""
import json
import sys
import unittest
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

BASE = sys.argv.pop(1).rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:3000"
SITE = "https://www.dravictoriagomez.com.br"
PAIRS = {
    "/": "/es",
    "/terapia-de-casal": "/es/terapia-de-pareja",
    "/brasileiros-no-exterior": "/es/brasilenos-en-el-exterior",
    "/intervencao-em-crise": "/es/intervencion-en-crisis",
    "/saude-mental-no-trabalho": "/es/salud-mental-en-el-trabajo",
    "/supervisao-clinica": "/es/supervision-clinica",
}
BOTS = ["Googlebot", "Bingbot", "OAI-SearchBot"]


def get(path, agent="SEO-test"):
    with urlopen(Request(BASE + path, headers={"User-Agent": agent}), timeout=15) as r:
        if r.status != 200 or r.url != BASE + path or "noindex" in r.headers.get("X-Robots-Tag", ""):
            raise AssertionError((path, r.status, r.url))
        return r.read()


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.tags, self.text, self.graphs = {}, [], []
        self.script = self.schema = False
        self.in_faq = False
        self.faq_count = 0
        self.feed(html.decode())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.setdefault(tag, []).append(attrs)
        if tag == "section":
            self.in_faq = attrs.get("id") == "faq"
        if tag == "details" and self.in_faq:
            self.faq_count += 1
        if tag == "script":
            self.script = True
            self.schema = attrs.get("type") == "application/ld+json"

    def handle_endtag(self, tag):
        if tag == "script":
            self.script = self.schema = False

    def handle_data(self, data):
        if self.schema:
            self.graphs.append(json.loads(data)["@graph"])
        elif not self.script:
            self.text.append(data)


class SEO(unittest.TestCase):
    def test_pages(self):
        xml = ElementTree.fromstring(get("/sitemap.xml"))
        entries = {
            item.findtext("{*}loc"): {a.get("hreflang"): a.get("href") for a in item.findall("{*}link")}
            for item in xml
        }
        paths = set(PAIRS) | set(PAIRS.values())
        self.assertEqual(len(xml), len(paths))
        self.assertEqual(set(entries), {SITE + path for path in paths})
        robots = RobotFileParser()
        robots.parse(get("/robots.txt").decode().splitlines())
        self.assertEqual(robots.site_maps(), [SITE + "/sitemap.xml"])
        descriptions, titles = set(), set()
        for pt, es in PAIRS.items():
            expected = {"pt-BR": SITE + pt, "es": SITE + es, "x-default": SITE + pt}
            for lang, path in [("pt-BR", pt), ("es", es)]:
                with self.subTest(path=path):
                    for bot in BOTS:
                        self.assertTrue(robots.can_fetch(bot, SITE + path))
                        self.assertIn(b"<h1", get(path, bot))
                    page = Page(get(path))
                    tags = page.tags
                    self.assertEqual(tags["html"][0]["lang"], lang)
                    self.assertEqual(len(tags["h1"]), 1)
                    self.assertEqual(entries[SITE + path], expected)
                    canonical = [a["href"] for a in tags["link"] if a["rel"] == "canonical"]
                    self.assertEqual([s.rstrip("/") for s in canonical], [(SITE + path).rstrip("/")])
                    for tag in ("link", "a"):
                        links = {a["hreflang"]: urlsplit(a["href"]).path or "/" for a in tags[tag] if "hreflang" in a}
                        self.assertEqual(links, {"pt-BR": pt, "es": es, **({"x-default": pt} if tag == "link" else {})})
                    meta = {a.get("name") or a.get("property"): a.get("content") for a in tags["meta"]}
                    self.assertNotIn("noindex", meta.get("robots", ""))
                    self.assertEqual(meta["og:url"].rstrip("/"), (SITE + path).rstrip("/"))
                    self.assertEqual(meta["twitter:card"], "summary_large_image")
                    self.assertEqual(meta["twitter:title"], meta["og:title"])
                    self.assertEqual(meta["og:description"], meta["description"])
                    self.assertIn(meta["og:title"], page.text)
                    titles.add(meta["og:title"])
                    descriptions.add(meta["description"])
                    image = SITE + ("/es" if lang == "es" else "") + "/opengraph-image"
                    self.assertEqual(meta["og:image"], image)
                    self.assertEqual(meta["twitter:image"], image)
                    self.assertEqual(len(page.graphs), 1)
                    nodes = {n["@type"]: n for n in page.graphs[0]}
                    self.assertEqual(nodes["Person"]["@id"], SITE + "/#person")
                    self.assertEqual(nodes["WebSite"]["@id"], SITE + "/#website")
                    node = nodes["ProfilePage" if pt == "/" else "WebPage"]
                    self.assertEqual(node["url"], SITE + path)
                    self.assertEqual(node["inLanguage"], lang)
                    if pt != "/":
                        self.assertEqual(nodes["Service"]["provider"]["@id"], nodes["Person"]["@id"])
                        self.assertEqual(nodes["BreadcrumbList"]["itemListElement"][-1]["item"], SITE + path)
                    questions = node["hasPart"]["hasPart"]
                    self.assertEqual(len(questions), page.faq_count)
                    for q in questions:
                        self.assertIn(q["name"], page.text)
                        self.assertIn(q["acceptedAnswer"]["text"], page.text)
                    ids = {a["id"] for group in tags.values() for a in group if "id" in a}
                    hrefs = {a["href"] for a in tags["a"]}
                    for href in hrefs:
                        if href.startswith("#"):
                            self.assertIn(href[1:], ids)
                        if href.startswith("/"):
                            self.assertIn(href, paths)
                            if href not in (pt, es):
                                self.assertEqual(href.startswith("/es"), lang == "es")
                    self.assertIn("https://wa.me/556192868268", hrefs)
                    self.assertIn("https://www.instagram.com/victoriagomezpsicologa/", hrefs)
                    self.assertTrue(any(h.startswith("mailto:victoria.ayelen.gomez@gmail.com?") for h in hrefs))
        self.assertEqual(len(titles), len(paths))
        self.assertEqual(len(descriptions), len(paths))

    def test_assets_and_errors(self):
        for prefix in ("", "/es"):
            self.assertTrue(get(prefix + "/opengraph-image").startswith(b"\x89PNG"))
            with self.assertRaises(HTTPError) as error:
                get(prefix + "/missing-test-page")
            self.assertEqual(error.exception.code, 404)


if __name__ == "__main__":
    unittest.main(verbosity=2)
