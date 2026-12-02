#!/usr/bin/env python3
"""
Static site builder for Free Web Tools.

Every page is generated from this template so that meta tags, the language
toggle, the footer, AdSense placeholders and hreflang links are identical on
every URL.  Run from anywhere:

    python3 build/build.py                    # build with the default base URL
    python3 build/build.py --base https://user.github.io/webtools

Outputs (relative to the project root):
    index.html, privacy.html, tools/*.html, sitemap.xml, robots.txt,
    assets/i18n.js

The build fails loudly if a UI string has no Korean translation, so the
language switch can never leave half-translated text on a page.
"""

import json
import os
import re
import sys
from string import Template

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

from content_core import GLOBAL_I18N, INDEX_PAGE, PRIVACY_PAGE  # noqa: E402
import content_text  # noqa: E402
import content_files  # noqa: E402
import content_calc  # noqa: E402
from content_about import ABOUT_KO  # noqa: E402

TEXT_PAGES = content_text.TEXT_PAGES
FILE_PAGES = content_files.FILE_PAGES
CALC_PAGES = content_calc.CALC_PAGES
BODY_STRINGS = {}
for _mod in (content_text, content_files, content_calc):
    BODY_STRINGS.update(_mod.BODY_STRINGS)

DEFAULT_BASE = "https://hjtrading1001.github.io/webtools"
SITE_NAME = "Free Web Tools"
BUILD_DATE = "2026-12-02"

PAGES = [INDEX_PAGE] + TEXT_PAGES + FILE_PAGES + CALC_PAGES + [PRIVACY_PAGE]

# Attach the Korean intro/About text to each page's dictionary.
for _page in PAGES:
    if _page.get("group") is None:
        continue
    _en = BODY_STRINGS[_page["name"][0]]
    _ko = ABOUT_KO[_page["slug"]]
    if len(_en) != len(_ko):
        raise SystemExit("About text count mismatch for %s: %d English, %d Korean"
                         % (_page["slug"], len(_en), len(_ko)))
    for _a, _b in zip(_en, _ko):
        if _page["i18n"].get(_a, _b) != _b:
            raise SystemExit("Conflicting translation for %r in %s" % (_a, _page["slug"]))
        _page["i18n"][_a] = _b

# ---------------------------------------------------------------- icons ----
# Small inline stroke icons (24x24, currentColor). Inline SVG keeps the site
# free of icon fonts and image requests.
ICONS = {
    "ruler": '<path d="M3 8h18v8H3z"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>',
    "text": '<path d="M4 6h16M4 12h10M4 18h14"/>',
    "case": '<path d="M4 17 8 7l4 10M5.5 13.5h5"/><circle cx="17" cy="13" r="3.2"/><path d="M20.2 9.8v6.4"/>',
    "dedupe": '<rect x="8" y="3" width="12" height="14" rx="2"/><path d="M16 21H6a2 2 0 0 1-2-2V7"/>',
    "sort": '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5"/><path d="M13 7h7M13 12h5M13 17h3"/>',
    "trim": '<circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/><path d="M8 7.5 20 18M8 16.5 20 6"/>',
    "compress": '<path d="M9 4v5H4M15 20v-5h5"/><path d="M20 4l-6 6M4 20l6-6"/>',
    "convert": '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    "base64": '<path d="M9 4 5 12l4 8M15 4l4 8-4 8"/>',
    "pdf": '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 17h4"/>',
    "qr": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/>',
    "key": '<circle cx="8" cy="8" r="4.2"/><path d="M11 11l9 9M17 17l-2 2M20 20l-2 2"/>',
    "percent": '<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/><path d="M19 5 5 19"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "cake": '<path d="M4 20h16M5 20v-7h14v7"/><path d="M12 9V6M9 9V7M15 9V7"/><path d="M4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 2 1 4 0"/>',
    "palette": '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-1.6 1.2-2.4 2.7-2.4H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
    "shield": '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
}


def icon(name):
    return ('<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" '
            'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true">%s</svg>' % ICONS[name])


# ------------------------------------------------------------- template ----

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${hreflang_en}">
<link rel="alternate" hreflang="ko" href="${hreflang_ko}">
<link rel="alternate" hreflang="x-default" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site_name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="ko_KR">
<meta name="twitter:card" content="summary">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#2f4ed8">
<link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${rel}style.css">
<script src="${rel}assets/i18n.js" defer></script>
<script src="${rel}assets/app.js" defer></script>
${extra_scripts}</head>
<body data-lang="en">
<a class="skip" href="#main" data-i18n="Skip to content">Skip to content</a>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="${rel}index.html">
      <span class="brand-mark" aria-hidden="true">&#9881;</span>
      <span class="brand-name" data-i18n="Free Web Tools">Free Web Tools</span>
    </a>
    <nav class="nav" aria-label="Main navigation" data-i18n-aria-label="Main navigation">
      <a href="${rel}index.html" data-i18n="All tools">All tools</a>
      <a href="${rel}tools/text-counter.html" data-i18n="Text">Text</a>
      <a href="${rel}tools/image-compressor.html" data-i18n="Images">Images</a>
      <a href="${rel}tools/qr-code.html" data-i18n="Generators">Generators</a>
      <a href="${rel}tools/percentage-calculator.html" data-i18n="Calculators">Calculators</a>
    </nav>
    <div class="lang" role="group" aria-label="Language" data-i18n-aria-label="Language">
      <button type="button" class="lang-btn" data-lang-btn="en" aria-pressed="true">EN</button>
      <button type="button" class="lang-btn" data-lang-btn="ko" aria-pressed="false" lang="ko">한국어</button>
    </div>
  </div>
</header>
<main id="main" class="wrap">
${main}
</main>
<footer class="ftr">
  <div class="wrap">
    <div class="ftr-links">
      <a href="${rel}index.html" data-i18n="All tools">All tools</a>
      <a href="${rel}tools/text-counter.html" data-i18n="Character counter">Character counter</a>
      <a href="${rel}tools/image-compressor.html" data-i18n="Image compressor">Image compressor</a>
      <a href="${rel}tools/qr-code.html" data-i18n="QR code generator">QR code generator</a>
      <a href="${rel}tools/password-generator.html" data-i18n="Password generator">Password generator</a>
      <a href="${rel}privacy.html" data-i18n="Privacy">Privacy</a>
    </div>
    <p class="disclaimer" data-i18n="Free Web Tools is a free collection of browser-based utilities. Everything runs on your device — your text, images and PDFs are never uploaded. Results are provided as-is; double-check anything important. The site may show ads to cover its running costs.">Free Web Tools is a free collection of browser-based utilities. Everything runs on your device — your text, images and PDFs are never uploaded. Results are provided as-is; double-check anything important. The site may show ads to cover its running costs.</p>
    <p class="ftr-copy">&copy; 2026 Free Web Tools &middot; <a href="${rel}privacy.html" data-i18n="Privacy">Privacy</a></p>
    <!-- ADSENSE SLOT (footer)
         Replace everything inside this comment with the AdSense unit after approval, e.g.
         <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXX"
              data-ad-slot="0000000000" data-ad-format="auto"
              data-full-width-responsive="true"></ins>
         <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
    -->
  </div>
</footer>
</body>
</html>
"""


def esc(value):
    return (value.replace("&", "&amp;").replace('"', "&quot;")
            .replace("<", "&lt;").replace(">", "&gt;"))


def card_html(page, rel):
    return (
        '<a class="card" href="%s%s">\n'
        '  <span class="card-ico" aria-hidden="true">%s</span>\n'
        '  <div class="card-body">\n'
        '    <p class="card-t" data-i18n="%s">%s</p>\n'
        '    <p class="card-d" data-i18n="%s">%s</p>\n'
        '  </div>\n</a>'
    ) % (rel, page["file"], icon(page["icon"]),
         esc(page["name"][0]), page["name"][0],
         esc(page["card_desc"][0]), page["card_desc"][0])


def render_page(page, site_base):
    slug = page["slug"]
    rel = "" if page["file"].count("/") == 0 else "../"
    canonical = site_base + page["url"]
    sep = "&" if "?" in canonical else "?"
    extra = page.get("scripts", [])
    extra_scripts = "".join(
        '<script src="%s%s" defer></script>\n' % (rel, s) for s in extra
    )
    main = page["body"]
    for group in ("text", "files", "generators", "calc"):
        marker = "{{CARDS:%s}}" % group
        if marker in main:
            cards = "\n".join(card_html(p, rel) for p in PAGES if p.get("group") == group)
            main = main.replace(marker, cards)
    related = page.get("related") or []
    if related:
        by_slug = {p["slug"]: p for p in PAGES}
        items = "\n".join(card_html(by_slug[s], rel) for s in related if s in by_slug)
        if items:
            main += ('\n<aside class="related mt2">\n'
                     '  <h2 class="sec-head" data-i18n="Related tools">Related tools</h2>\n'
                     '  <div class="tools-grid">\n%s\n  </div>\n</aside>\n' % items)
    main += ('\n<!-- ADSENSE SLOT (in-page)\n'
             '     After AdSense approval, replace this comment with a responsive unit, e.g.\n'
             '     <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXX"\n'
             '          data-ad-slot="0000000000" data-ad-format="auto"\n'
             '          data-full-width-responsive="true"></ins>\n'
             '     <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>\n'
             '-->\n')
    return Template(HEAD).substitute(
        title=page["title"][0],
        desc=page["desc"][0],
        canonical=canonical,
        hreflang_en=canonical + sep + "lang=en",
        hreflang_ko=canonical + sep + "lang=ko",
        site_name=SITE_NAME,
        rel=rel,
        extra_scripts=extra_scripts,
        main=main.strip("\n"),
    )


def collect_i18n():
    """Merge global + per-page dictionaries, failing on conflicting values."""
    merged = dict(GLOBAL_I18N)
    conflicts = []
    for page in PAGES:
        pairs = {}
        pairs[page["title"][0]] = page["title"][1]
        pairs[page["desc"][0]] = page["desc"][1]
        if page.get("name"):
            pairs[page["name"][0]] = page["name"][1]
        if page.get("card_desc"):
            pairs[page["card_desc"][0]] = page["card_desc"][1]
        for k, v in page.get("i18n", {}).items():
            if k in pairs and pairs[k] != v:
                conflicts.append((k, pairs[k], v))
            pairs[k] = v
        for k, v in pairs.items():
            if k in merged and merged[k] != v:
                conflicts.append((k, merged[k], v))
            merged[k] = v
    if conflicts:
        lines = ["Conflicting translations for the same English string:"]
        for k, a, b in conflicts:
            lines.append("  %r -> %r vs %r" % (k, a, b))
        raise SystemExit("\n".join(lines))
    return merged


def used_keys(pages_html):
    keys = set()
    for html_text in pages_html.values():
        for m in re.finditer(r'data-i18n(?:-html|-placeholder|-title|-aria-label|-value|-alt)?="([^"]*)"',
                             html_text):
            keys.add(m.group(1).replace("&amp;", "&").replace("&quot;", '"')
                     .replace("&#39;", "'").replace("&lt;", "<").replace("&gt;", ">"))
    # dynamic strings referenced from tool scripts
    tools_dir = os.path.join(ROOT, "assets", "tools")
    if os.path.isdir(tools_dir):
        for name in sorted(os.listdir(tools_dir)):
            if not name.endswith(".js"):
                continue
            with open(os.path.join(tools_dir, name), encoding="utf-8") as fh:
                src = fh.read()
            for m in re.finditer(r"WT\.t\(\s*'((?:[^'\\]|\\.)*)'\s*\)", src):
                keys.add(m.group(1))
            for m in re.finditer(r"\ben:\s*'((?:[^'\\]|\\.)*)'", src):
                keys.add(m.group(1))
    return keys


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True) if os.path.dirname(full) else None
    with open(full, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    return full


def build(site_base):
    site_base = site_base.rstrip("/")
    pages_html = {}
    for page in PAGES:
        pages_html[page["file"]] = render_page(page, site_base)

    # i18n
    merged = collect_i18n()
    keys = used_keys(pages_html)
    missing = sorted(k for k in keys if k not in merged)
    if missing:
        print("Missing Korean translations for %d string(s):" % len(missing))
        for k in missing:
            print("   - %r" % k)
        raise SystemExit(1)

    js = ("/* Generated by build/build.py — do not edit by hand.\n   English UI string -> Korean translation. */\n"
          "window.WT_I18N = %s;\n" % json.dumps(merged, ensure_ascii=False, indent=1, sort_keys=True))
    write("assets/i18n.js", js)

    for name, html_text in pages_html.items():
        write(name, html_text)

    # sitemap
    urls = []
    for page in PAGES:
        prio = "1.0" if page["file"] == "index.html" else ("0.4" if page["file"] == "privacy.html" else "0.8")
        urls.append("  <url>\n    <loc>%s%s</loc>\n    <lastmod>%s</lastmod>\n"
                    "    <changefreq>monthly</changefreq>\n    <priority>%s</priority>\n  </url>"
                    % (site_base, page["url"], BUILD_DATE, prio))
    sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
               + "\n".join(urls) + "\n</urlset>\n")
    write("sitemap.xml", sitemap)

    write("robots.txt",
          "User-agent: *\nAllow: /\n\n"
          "Sitemap: %s/sitemap.xml\n" % site_base)

    print("Built %d pages with base %s" % (len(PAGES), site_base))
    print("i18n strings: %d" % len(merged))


if __name__ == "__main__":
    base = DEFAULT_BASE
    args = sys.argv[1:]
    if "--base" in args:
        base = args[args.index("--base") + 1]
    build(base)
