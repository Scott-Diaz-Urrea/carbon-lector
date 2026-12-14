#!/usr/bin/env python3
"""
bajar_docs.py - Descarga una copia local (offline) de la documentacion de un sitio.

Solo usa la libreria estandar de Python (3.8+). Recorre las paginas del mismo
dominio que esten bajo un prefijo de ruta, las guarda como HTML con los enlaces
reescritos para navegar sin internet y, opcionalmente, baja CSS/JS/imagenes y
genera version Markdown.

Ejemplos:
  python bajar_docs.py https://docs.ejemplo.com/guia/
  python bajar_docs.py https://docs.ejemplo.com/guia/ -o docs_guia --assets --md
  python bajar_docs.py https://sitio.com/docs/en/intro --prefix /docs/en/ --delay 1 --max-pages 300

Respeta robots.txt y espera entre peticiones (--delay). Usalo solo en sitios
cuya documentacion tengas permiso de copiar para uso personal.
"""
import argparse
import posixpath
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
import zlib
from collections import deque
from html.parser import HTMLParser
from pathlib import Path

UA = "DocDownloader/1.0 (copia personal offline)"
ATTR_RE = re.compile(r'(\b(?:href|src)\s*=\s*)(["\'])(.*?)\2', re.I | re.S)


class Extractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.assets = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "link" and a.get("href") and "stylesheet" in (a.get("rel") or ""):
            self.assets.append(a["href"])
        elif tag in ("script", "img") and a.get("src"):
            self.assets.append(a["src"])


def normalize(url):
    url, _ = urllib.parse.urldefrag(url)
    return url


def local_path(url, root, is_page):
    p = urllib.parse.urlparse(url)
    path = p.path or "/"
    if is_page:
        if path.endswith("/"):
            path += "index.html"
        elif not posixpath.splitext(path)[1]:
            path += "/index.html"
    if p.query:
        base, ext = posixpath.splitext(path)
        path = "%s_%08x%s" % (base, zlib.crc32(p.query.encode()), ext)
    return root / p.netloc / path.lstrip("/")


def fetch(url, timeout=30, retries=2):
    last = None
    for i in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read(), r.headers.get_content_type(), r.headers.get_content_charset()
        except urllib.error.HTTPError as e:
            if e.code in (404, 410, 403):
                raise
            last = e
        except Exception as e:  # red, timeout...
            last = e
        time.sleep(1.5 * (i + 1))
    raise last


def main():
    ap = argparse.ArgumentParser(description="Descarga documentacion de un sitio para leerla offline.")
    ap.add_argument("url", help="URL inicial")
    ap.add_argument("-o", "--out", default="docs_descargadas", help="carpeta de salida")
    ap.add_argument("--prefix", help="solo seguir rutas que empiecen asi (por defecto: carpeta de la URL inicial)")
    ap.add_argument("--delay", type=float, default=0.5, help="segundos entre peticiones (def. 0.5)")
    ap.add_argument("--max-pages", type=int, default=500, help="maximo de paginas (def. 500)")
    ap.add_argument("--assets", action="store_true", help="bajar tambien CSS, JS e imagenes del mismo dominio")
    ap.add_argument("--md", action="store_true", help="generar tambien .md (requiere: pip install markdownify)")
    args = ap.parse_args()

    start = normalize(args.url)
    sp = urllib.parse.urlparse(start)
    if sp.scheme not in ("http", "https"):
        sys.exit("La URL debe empezar con http:// o https://")
    host = sp.netloc
    prefix = args.prefix or (sp.path if sp.path.endswith("/") else sp.path.rsplit("/", 1)[0] + "/")
    root = Path(args.out)

    md = None
    if args.md:
        try:
            from markdownify import markdownify as md
        except ImportError:
            print("Aviso: markdownify no esta instalado; se omite --md (pip install markdownify)")

    robots = urllib.robotparser.RobotFileParser()
    robots.set_url("%s://%s/robots.txt" % (sp.scheme, host))
    try:
        robots.read()
    except Exception:
        robots = None

    def allowed(u):
        return robots is None or robots.can_fetch(UA, u)

    def in_scope(u):
        p = urllib.parse.urlparse(u)
        return p.scheme in ("http", "https") and p.netloc == host and p.path.startswith(prefix)

    queue = deque([start])
    seen = {start}
    saved_pages = {}   # url -> Path
    saved_assets = {}  # url -> Path
    failed = []

    print("Prefijo: %s%s | salida: %s" % (host, prefix, root.resolve()))
    while queue and len(saved_pages) < args.max_pages:
        url = queue.popleft()
        if not allowed(url):
            print("  [robots] omitida", url)
            continue
        try:
            data, ctype, charset = fetch(url)
        except Exception as e:
            failed.append((url, str(e)))
            print("  [error] %s -> %s" % (url, e))
            continue
        time.sleep(args.delay)
        if ctype not in ("text/html", "application/xhtml+xml"):
            continue  # un enlace a PDF, zip, etc.: no es una pagina
        dest = local_path(url, root, True)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        saved_pages[url] = dest
        print("[%d] %s" % (len(saved_pages), url))

        text = data.decode(charset or "utf-8", errors="replace")
        ex = Extractor()
        ex.feed(text)
        for href in ex.links:
            absu = normalize(urllib.parse.urljoin(url, href))
            if absu not in seen and in_scope(absu):
                seen.add(absu)
                queue.append(absu)
        if args.assets:
            for src in ex.assets:
                absu = normalize(urllib.parse.urljoin(url, src))
                ap_ = urllib.parse.urlparse(absu)
                if absu in saved_assets or ap_.netloc != host or ap_.scheme not in ("http", "https"):
                    continue
                if not allowed(absu):
                    continue
                try:
                    adata, _, _ = fetch(absu)
                except Exception as e:
                    failed.append((absu, str(e)))
                    continue
                apath = local_path(absu, root, False)
                apath.parent.mkdir(parents=True, exist_ok=True)
                apath.write_bytes(adata)
                saved_assets[absu] = apath
                time.sleep(args.delay / 2)

    # Segunda pasada: reescribir enlaces a rutas locales relativas.
    known = {**saved_pages, **saved_assets}
    for url, path in saved_pages.items():
        html = path.read_text(encoding="utf-8", errors="replace")

        def repl(m, url=url, path=path):
            absu = normalize(urllib.parse.urljoin(url, m.group(3).strip()))
            target = known.get(absu)
            if target is None:
                return m.group(0)
            rel = posixpath.relpath(target.as_posix(), path.parent.as_posix())
            return "%s%s%s%s" % (m.group(1), m.group(2), rel, m.group(2))

        html = ATTR_RE.sub(repl, html)
        path.write_text(html, encoding="utf-8")
        if md:
            path.with_suffix(".md").write_text(md(html, heading_style="ATX"), encoding="utf-8")

    print("\nListo: %d paginas, %d archivos de apoyo, %d errores." % (len(saved_pages), len(saved_assets), len(failed)))
    if queue:
        print("Quedaron %d enlaces sin visitar (llegaste a --max-pages)." % len(queue))
    if saved_pages:
        print("Abre: %s" % saved_pages.get(start, next(iter(saved_pages.values()))).resolve())
    if failed:
        (root / "errores.txt").write_text("\n".join("%s\t%s" % f for f in failed), encoding="utf-8")
        print("Detalle de errores en %s" % (root / "errores.txt"))


if __name__ == "__main__":
    main()
