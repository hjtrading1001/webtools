# Free Web Tools

A complete, static, **zero-dependency** collection of 16 browser-based utilities —
text tools, image and PDF tools, generators and calculators — built to run free on
GitHub Pages and to be monetised later with Google AdSense.

Every tool runs entirely in the browser. Nothing is uploaded, there is no backend,
no build step required to deploy, and no third-party script, font or CDN is loaded
at runtime. English is the default language, with an instant **EN / 한국어** switch
on every page.

```
index.html               Home page with all 16 tools grouped by category
privacy.html             Privacy policy (required for AdSense)
style.css                One shared stylesheet (mobile-first, no web fonts)
favicon.svg
robots.txt               Generated
sitemap.xml              Generated — lists every page
assets/
  app.js                 Language switch + small helpers (copy, download, toasts)
  i18n.js                Generated English → Korean dictionary
  tools/*.js             One script per tool
  vendor/
    pdf-lib.min.js       pdf-lib 1.17.1 (MIT) — used only by PDF Merge
    qrcode-generator.js  qrcode-generator 1.4.4 (MIT) — used only by QR Code
tools/*.html             One page per tool (16 pages)
build/                   Page generator (Python, no third-party packages)
tests/                   Static checks, functional tests, screenshot script
```

## Tools

| Tool | URL |
| --- | --- |
| Character Counter | `tools/text-counter.html` |
| Case Converter | `tools/case-converter.html` |
| Remove Duplicate Lines | `tools/remove-duplicates.html` |
| Sort Lines | `tools/sort-lines.html` |
| Trim Whitespace | `tools/trim-whitespace.html` |
| Image Compressor | `tools/image-compressor.html` |
| Image Converter (JPG/PNG/WebP) | `tools/image-converter.html` |
| Base64 Encoder & Decoder | `tools/base64.html` |
| PDF Merge | `tools/pdf-merge.html` |
| QR Code Generator | `tools/qr-code.html` |
| Password Generator | `tools/password-generator.html` |
| Percentage Calculator | `tools/percentage-calculator.html` |
| Date Calculator | `tools/date-calculator.html` |
| Age Calculator | `tools/age-calculator.html` |
| Color Converter | `tools/color-converter.html` |
| Unit Converter | `tools/unit-converter.html` |

## Publish on GitHub Pages (free, no domain needed)

1. Create a new **public** repository, for example `webtools`.
2. Upload everything in this folder to the repository root (keep the folder
   structure: `assets/`, `tools/`, `index.html`, …). Either drag-and-drop the
   files on github.com → *Add file* → *Upload files*, or from a terminal:

   ```bash
   cd projects/webtools
   git init
   git add .
   git commit -m "Free Web Tools"
   git branch -M main
   git remote add origin https://github.com/USERNAME/webtools.git
   git push -u origin main
   ```

3. In the repository: **Settings → Pages → Build and deployment**
   * Source: **Deploy from a branch**
   * Branch: **main**, folder: **/ (root)** → **Save**
4. Wait 1–2 minutes. The site appears at
   `https://USERNAME.github.io/webtools/`
   (for a repo literally named `USERNAME.github.io` it is `https://USERNAME.github.io/`).

### Set the real address in the SEO tags

`canonical`, `hreflang`, `og:url`, `sitemap.xml` and `robots.txt` contain absolute
URLs. They are generated with `https://hjtrading1001.github.io/webtools` as the
default. If the site lives somewhere else, regenerate once and commit:

```bash
python3 build/build.py --base https://hjtrading1001.github.io/webtools
```

(Only Python 3 standard library is needed — no pip install.)

### Make Google find the site

1. Add the site to [Google Search Console](https://search.google.com/search-console/)
   → *URL prefix* → `https://USERNAME.github.io/webtools/`.
2. Verify with the HTML tag method: paste Google's `<meta name="google-site-verification" …>`
   into the `<head>` of `index.html` (and into `build/build.py`'s `HEAD` template if
   you want it to survive rebuilds).
3. Submit `https://USERNAME.github.io/webtools/sitemap.xml`.
4. Google indexes new sites in days to weeks. A free `*.github.io` subdomain does
   get indexed; it is just slower than a paid domain.

## Apply for Google AdSense (free)

AdSense itself costs nothing. The account, the application and the ad code are free;
Google pays out once the balance passes the payment threshold.

**Before applying, the site must already be live and have these in place** — all of
which are included here:

- A privacy policy page linked from every page (`privacy.html`).
- Original, useful content on every page (each tool page has its own description
  and explanation, not just a widget).
- Clear navigation and clean pages with no broken links.
- Enough pages: 18 here (home + 16 tools + privacy).

**Steps**

1. Publish the site and check that it loads over `https://`.
2. Go to <https://adsense.google.com> → *Sign up*, add your Google account.
3. Enter the site URL: `https://USERNAME.github.io/webtools/`
   (AdSense accepts subdomains, including `github.io`; a custom domain is not required).
4. Choose your country and currency, accept the terms, and submit.
5. Google reviews the site (usually a few days, sometimes up to two weeks). You get
   an email when it is approved.
6. After approval, AdSense gives you a publisher ID (`ca-pub-…`). Add the AdSense
   script once to the `<head>` of every page — the same edit in `build/build.py`'s
   `HEAD` template keeps it across rebuilds:

   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXX" crossorigin="anonymous"></script>
   ```

7. Replace the `<!-- ADSENSE SLOT -->` comments in the pages (one in `<main>`, one in
   the footer) with an ad unit. The comment contains a ready-to-paste example:

   ```html
   <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXX"
        data-ad-slot="0000000000" data-ad-format="auto" data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```

8. In `ads.txt` (create it in the repository root, next to `index.html`) add the line
   AdSense shows in your account, usually:

   ```
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```

**Realistic expectations.** Ad income depends almost entirely on traffic. A brand-new
tools site with no visitors earns nothing; the money comes from search traffic over
months. These tools were chosen because people search for them every day
("word counter", "image compressor", "qr code generator"). Expect to need a few
thousand visitors a month before the numbers become meaningful. Nothing here requires
selling, calling, or contacting anyone.

## Editing and regenerating

The HTML pages are generated, so edit the sources and rebuild rather than editing
18 files by hand:

```bash
python3 build/build.py                 # rebuild pages, i18n.js, sitemap, robots
python3 build/build.py --base https://example.com   # different site address
```

- `build/content_core.py` — home page, privacy page, shared UI strings
- `build/content_text.py`, `content_files.py`, `content_calc.py` — one block per tool
  (title, description, markup, English copy, Korean strings)
- `build/content_about.py` — Korean intro and "About" text per tool
- `build/build.py` — page template (head, header, footer, ad placeholders)

The build **fails** if any visible English string has no Korean translation, so the
language switch can never leave half-translated text behind.

## Tests

```bash
python3 tests/check_site.py     # links, meta tags, sitemap, no external resources, i18n coverage
python3 tests/test_logic.py     # real browser tests of every tool (Playwright + OpenCV)
python3 tests/screenshots.py    # regenerates preview-home.png / preview-tool.png / preview-mobile.png
```

`test_logic.py` needs `playwright` (`python3 -m playwright install chromium`),
`opencv-python-headless` and `pillow`. It drives the real pages: it checks the maths
against known answers, decodes the generated QR codes with OpenCV, compresses an
image and merges two PDFs, and asserts that no page makes a single network request.

## Third-party code

Both libraries are committed locally and loaded from the repository, never from a CDN,
so a CDN outage or block cannot break the site.

| File | Version | Licence | Used by |
| --- | --- | --- | --- |
| `assets/vendor/pdf-lib.min.js` | 1.17.1 | MIT | PDF Merge |
| `assets/vendor/qrcode-generator.js` | 1.4.4 | MIT | QR Code Generator |
| word list inside `assets/tools/password-generator.js` | EFF Short Wordlist #1 | CC BY 3.0 | Passphrase mode |

Everything else is original, dependency-free HTML, CSS and JavaScript.
