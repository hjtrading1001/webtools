# -*- coding: utf-8 -*-
"""Image, file and generator tools."""

BODY_STRINGS = {}


def esc(s):
    return (s.replace("&", "&amp;").replace('"', "&quot;")
            .replace("<", "&lt;").replace(">", "&gt;"))


def body(h1, lede, inner, about):
    BODY_STRINGS[h1] = [lede] + list(about)
    about_html = "\n".join('  <p data-i18n="%s">%s</p>' % (esc(a), a) for a in about)
    return (
        '\n<nav class="crumbs" aria-label="Breadcrumb">'
        '<a href="../index.html" data-i18n="All tools">All tools</a> / '
        '<span data-i18n="%s">%s</span></nav>\n' % (esc(h1), h1)
        + '<h1 data-i18n="%s">%s</h1>\n' % (esc(h1), h1)
        + '<p class="lede" data-i18n="%s">%s</p>\n' % (esc(lede), lede)
        + '<div class="tool">\n%s\n</div>\n' % inner
        + '<section class="about">\n  <h2 data-i18n="About this tool">About this tool</h2>\n'
        + about_html + '\n</section>\n'
    )


DROP_INPUT = """
  <input type="file" id="%s" class="hidden" %s>
"""


# ------------------------------------------------------ image compressor ----

_COMPRESS_INNER = """
<div class="drop" id="ic-drop" role="button" tabindex="0" aria-describedby="ic-drophint">
  <strong data-i18n="Drop an image here, or click to choose">Drop an image here, or click to choose</strong>
  <span id="ic-drophint" data-i18n="JPG, PNG, WebP or GIF · the file stays on your device">JPG, PNG, WebP or GIF · the file stays on your device</span>
  <input type="file" id="ic-file" class="hidden" accept="image/*">
</div>

<div class="panel mt2 hidden" id="ic-controls">
  <div class="grid2">
    <div class="field">
      <label for="ic-format" data-i18n="Output format">Output format</label>
      <select id="ic-format" class="select">
        <option value="image/jpeg">JPEG</option>
        <option value="image/webp">WebP</option>
        <option value="image/png">PNG (lossless)</option>
      </select>
    </div>
    <div class="field">
      <label for="ic-quality" data-i18n="Quality">Quality</label>
      <div class="range-row">
        <input type="range" id="ic-quality" class="range" min="20" max="100" value="80" step="1">
        <output id="ic-quality-out">80%</output>
      </div>
    </div>
    <div class="field">
      <label for="ic-maxw" data-i18n="Maximum width (px)">Maximum width (px)</label>
      <input type="number" id="ic-maxw" class="input" min="16" step="1" placeholder="Keep original size">
    </div>
    <div class="field">
      <label for="ic-target" data-i18n="Target file size (KB, optional)">Target file size (KB, optional)</label>
      <input type="number" id="ic-target" class="input" min="3" step="1" placeholder="e.g. 200">
    </div>
  </div>
  <div class="row mt2">
    <button type="button" class="btn primary" id="ic-run" data-i18n="Compress image">Compress image</button>
    <button type="button" class="btn" id="ic-reset" data-i18n="Choose another image">Choose another image</button>
  </div>
  <p class="err-text mt1 hidden" id="ic-error"></p>
</div>

<div class="panel mt2 hidden" id="ic-result">
  <div class="grid2">
    <div class="center"><img id="ic-preview" class="preview-img" alt="" data-i18n-alt="Preview of the compressed image"></div>
    <div>
      <div class="stats">
        <div class="stat"><p class="stat-k" data-i18n="Original size">Original size</p><p class="stat-v" id="ic-orig">—</p></div>
        <div class="stat"><p class="stat-k" data-i18n="New size">New size</p><p class="stat-v" id="ic-size">—</p></div>
        <div class="stat"><p class="stat-k" data-i18n="Saved">Saved</p><p class="stat-v" id="ic-saved">—</p></div>
        <div class="stat"><p class="stat-k" data-i18n="Dimensions">Dimensions</p><p class="stat-v" id="ic-dims">—</p></div>
      </div>
      <button type="button" class="btn primary wide mt2" id="ic-download" data-i18n="Download image">Download image</button>
    </div>
  </div>
</div>
"""

IMAGE_COMPRESSOR = {
    "slug": "image-compressor",
    "file": "tools/image-compressor.html",
    "url": "/tools/image-compressor.html",
    "group": "files",
    "icon": "compress",
    "name": ("Image Compressor", "이미지 압축"),
    "card_desc": ("Shrink JPG, PNG and WebP images without losing quality.",
                  "JPG·PNG·WebP 이미지를 화질 손실 없이 줄입니다."),
    "title": ("Image Compressor — Compress JPG, PNG & WebP Free",
              "이미지 압축 — JPG·PNG·WebP 무료 압축"),
    "desc": ("Compress JPG, PNG and WebP images in your browser. Resize, adjust quality or hit a "
             "target file size, then download. No uploads, no sign-up.",
             "브라우저에서 JPG·PNG·WebP 이미지를 압축합니다. 크기 조정, 품질 조절, 목표 "
             "용량 맞추기 후 바로 다운로드하세요. 업로드도 회원가입도 없습니다."),
    "scripts": ["assets/tools/image-compressor.js"],
    "related": ["image-converter", "base64", "pdf-merge"],
    "i18n": {
        "Drop an image here, or click to choose": "이미지를 끌어다 놓거나 클릭해서 선택하세요",
        "JPG, PNG, WebP or GIF · the file stays on your device": "JPG·PNG·WebP·GIF · 파일은 기기 안에만 머뭅니다",
        "Output format": "출력 형식",
        "PNG (lossless)": "PNG (무손실)",
        "Quality": "품질",
        "Maximum width (px)": "최대 너비 (px)",
        "Keep original size": "원본 크기 유지",
        "Target file size (KB, optional)": "목표 용량 (KB, 선택)",
        "Compress image": "이미지 압축",
        "Choose another image": "다른 이미지 선택",
        "Original size": "원본 용량",
        "New size": "압축 후 용량",
        "Saved": "절감",
        "Dimensions": "해상도",
        "Download image": "이미지 다운로드",
        "Preview of the compressed image": "압축된 이미지 미리보기",
        "Please choose an image file.": "이미지 파일을 선택해 주세요.",
        "This image could not be read. Try a different file.": "이미지를 읽을 수 없습니다. 다른 파일을 사용해 보세요.",
        "Could not reach the target size. Try a smaller width or a lower quality.":
            "목표 용량에 도달하지 못했습니다. 너비를 줄이거나 품질을 낮춰 보세요.",
    },
    "body": body(
        "Image Compressor",
        "Make photos and screenshots smaller before you upload or email them. Choose a format, "
        "quality and size limit — the file never leaves your device.",
        _COMPRESS_INNER,
        [
            "The image is redrawn on an HTML canvas and re-encoded by your browser, which is the "
            "same compression your device uses when it saves a photo. JPEG and WebP are lossy; PNG "
            "keeps every pixel but is often larger than a photo needs to be.",
            "Set a maximum width to shrink huge camera images for the web, or enter a target file "
            "size and the compressor will search for the highest quality that still fits. The "
            "reduction percentage is shown so you can judge the result before downloading.",
        ],
    ),
}


# ------------------------------------------------------- image converter ----

_CONVERT_INNER = """
<div class="drop" id="iv-drop" role="button" tabindex="0" aria-describedby="iv-drophint">
  <strong data-i18n="Drop images here, or click to choose">Drop images here, or click to choose</strong>
  <span id="iv-drophint" data-i18n="Choose several files at once · JPG, PNG, WebP, GIF, BMP">Choose several files at once · JPG, PNG, WebP, GIF, BMP</span>
  <input type="file" id="iv-file" class="hidden" accept="image/*" multiple>
</div>

<div class="panel mt2">
  <div class="grid3">
    <div class="field">
      <label for="iv-format" data-i18n="Convert to">Convert to</label>
      <select id="iv-format" class="select">
        <option value="image/jpeg">JPG</option>
        <option value="image/png">PNG</option>
        <option value="image/webp" selected>WebP</option>
      </select>
    </div>
    <div class="field">
      <label for="iv-quality" data-i18n="Quality (JPG and WebP)">Quality (JPG and WebP)</label>
      <div class="range-row">
        <input type="range" id="iv-quality" class="range" min="20" max="100" value="90" step="1">
        <output id="iv-quality-out">90%</output>
      </div>
    </div>
    <div class="field">
      <label for="iv-bg" data-i18n="Background for transparency">Background for transparency</label>
      <input type="color" id="iv-bg" class="input" value="#ffffff" style="padding:4px;height:44px">
    </div>
  </div>
</div>

<div class="filelist mt2" id="iv-list"></div>
<p class="hint mt1 hidden" id="iv-empty" data-i18n="Selected images will be converted automatically.">Selected images will be converted automatically.</p>
<p class="err-text mt1 hidden" id="iv-error"></p>
"""

IMAGE_CONVERTER = {
    "slug": "image-converter",
    "file": "tools/image-converter.html",
    "url": "/tools/image-converter.html",
    "group": "files",
    "icon": "convert",
    "name": ("Image Converter", "이미지 변환"),
    "card_desc": ("Convert images between JPG, PNG and WebP in your browser.",
                  "이미지를 JPG·PNG·WebP로 변환합니다."),
    "title": ("Image Converter — JPG, PNG & WebP Converter",
              "이미지 변환 — JPG·PNG·WebP 변환"),
    "desc": ("Convert images between JPG, PNG and WebP online. Choose quality and a background "
             "for transparency. Runs fully in your browser, no upload.",
             "이미지를 JPG·PNG·WebP로 변환합니다. 품질과 투명 영역 배경색을 고를 수 있고 "
             "모든 처리는 브라우저에서 이루어집니다."),
    "scripts": ["assets/tools/image-converter.js"],
    "related": ["image-compressor", "base64", "qr-code"],
    "i18n": {
        "Drop images here, or click to choose": "이미지를 끌어다 놓거나 클릭해서 선택하세요",
        "Choose several files at once · JPG, PNG, WebP, GIF, BMP": "여러 파일을 한 번에 선택할 수 있습니다 · JPG·PNG·WebP·GIF·BMP",
        "Convert to": "변환할 형식",
        "Quality (JPG and WebP)": "품질 (JPG·WebP)",
        "Background for transparency": "투명 영역 배경색",
        "Selected images will be converted automatically.": "선택한 이미지는 자동으로 변환됩니다.",
        "Download": "다운로드",
        "Converting…": "변환 중…",
        "Conversion failed": "변환 실패",
        "No images selected yet.": "아직 선택한 이미지가 없습니다.",
        "This file is not an image.": "이미지 파일이 아닙니다.",
    },
    "body": body(
        "Image Converter",
        "Turn PNG screenshots into JPG, photos into WebP, or anything into a PNG with a "
        "transparent background — all inside your browser.",
        _CONVERT_INNER,
        [
            "Pick the output format, drop in one or several images, and each file is converted "
            "straight away with its new size shown next to it. WebP usually gives the smallest "
            "file for photos; PNG keeps sharp edges and transparency; JPG is the most compatible.",
            "JPG cannot store transparency, so choose a background colour and transparent areas "
            "will be filled with it. Names are kept, and the new extension is added "
            "automatically when you download.",
        ],
    ),
}


# ----------------------------------------------------------------- base64 ----

_BASE64_INNER = """
<div class="chip-set" id="b64-tabs" role="group" aria-label="Mode" data-i18n-aria-label="Mode">
  <button type="button" class="chip" data-mode="encode" data-i18n="Text → Base64">Text → Base64</button>
  <button type="button" class="chip" data-mode="decode" data-i18n="Base64 → Text">Base64 → Text</button>
  <button type="button" class="chip" data-mode="fileencode" data-i18n="File → Base64">File → Base64</button>
  <button type="button" class="chip" data-mode="filedecode" data-i18n="Base64 → File">Base64 → File</button>
</div>

<div id="b64-text-panel" class="mt2">
  <div class="field">
    <label for="b64-input" id="b64-input-label" data-i18n="Text to encode">Text to encode</label>
    <textarea id="b64-input" class="textarea" rows="7" spellcheck="false"
      placeholder="Type or paste here…" data-i18n-placeholder="Type or paste here…"></textarea>
  </div>
</div>

<div id="b64-file-panel" class="mt2 hidden">
  <div class="drop" id="b64-drop" role="button" tabindex="0">
    <strong data-i18n="Drop a file here, or click to choose">Drop a file here, or click to choose</strong>
    <span data-i18n="Any file type · it is read locally and never uploaded">Any file type · it is read locally and never uploaded</span>
    <input type="file" id="b64-file" class="hidden">
  </div>
  <p class="hint mt1" id="b64-file-info"></p>
</div>

<div class="panel mt2">
  <div class="grid2">
    <label class="check"><input type="checkbox" id="b64-urlsafe"> <span data-i18n="URL-safe alphabet (- and _ instead of + and /)">URL-safe alphabet (- and _ instead of + and /)</span></label>
    <label class="check"><input type="checkbox" id="b64-prefix"> <span data-i18n="Include data URL prefix">Include data URL prefix</span></label>
  </div>
</div>

<div class="field mt2">
  <label for="b64-output" data-i18n="Result">Result</label>
  <textarea id="b64-output" class="textarea" rows="7" readonly spellcheck="false"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="b64-copy" data-i18n="Copy result">Copy result</button>
  <button type="button" class="btn sm" id="b64-download" data-i18n="Download result">Download result</button>
  <span class="spacer"></span>
  <span class="hint" id="b64-note"></span>
</div>
<p class="err-text mt1 hidden" id="b64-error"></p>
"""

BASE64 = {
    "slug": "base64",
    "file": "tools/base64.html",
    "url": "/tools/base64.html",
    "group": "files",
    "icon": "base64",
    "name": ("Base64 Encoder & Decoder", "Base64 인코더·디코더"),
    "card_desc": ("Encode text or files to Base64 and decode them back.",
                  "텍스트나 파일을 Base64로 인코딩하고 다시 디코딩합니다."),
    "title": ("Base64 Encoder & Decoder — Text and Files",
              "Base64 인코더·디코더 — 텍스트와 파일"),
    "desc": ("Encode text or files to Base64 and decode Base64 back to text or a file. UTF-8 safe, "
             "URL-safe option, everything local.",
             "텍스트나 파일을 Base64로 인코딩하고, Base64를 텍스트나 파일로 되돌립니다. "
             "UTF-8 안전, URL-safe 옵션 지원, 모두 기기 안에서 처리됩니다."),
    "scripts": ["assets/tools/base64.js"],
    "related": ["image-converter", "qr-code", "text-counter"],
    "i18n": {
        "Mode": "모드",
        "Text → Base64": "텍스트 → Base64",
        "Base64 → Text": "Base64 → 텍스트",
        "File → Base64": "파일 → Base64",
        "Base64 → File": "Base64 → 파일",
        "Text to encode": "인코딩할 텍스트",
        "Base64 to decode": "디코딩할 Base64",
        "Type or paste here…": "여기에 입력하거나 붙여넣으세요…",
        "Paste Base64 here…": "Base64를 붙여넣으세요…",
        "Drop a file here, or click to choose": "파일을 끌어다 놓거나 클릭해서 선택하세요",
        "Any file type · it is read locally and never uploaded": "모든 파일 형식 · 기기 안에서만 읽히며 업로드되지 않습니다",
        "URL-safe alphabet (- and _ instead of + and /)": "URL-safe 문자 (- 와 _ 사용)",
        "Include data URL prefix": "data URL 접두사 포함",
        "Copy result": "결과 복사",
        "Download result": "결과 다운로드",
        "Nothing to encode yet.": "인코딩할 내용이 없습니다.",
        "This is not valid Base64.": "올바른 Base64가 아닙니다.",
        "Paste Base64 text first.": "먼저 Base64 텍스트를 붙여넣으세요.",
        "Choose a file first.": "먼저 파일을 선택하세요.",
        "Decoded file": "디코딩된 파일",
        "characters": "글자",
    },
    "body": body(
        "Base64 Encoder & Decoder",
        "Convert text or any file to Base64, and turn Base64 back into readable text or a "
        "downloadable file. UTF-8 and emoji are handled correctly.",
        _BASE64_INNER,
        [
            "Base64 turns binary data into plain ASCII characters so it can travel inside JSON, "
            "HTML, email headers or a data URL. Text is encoded as UTF-8 first, so Korean, emoji "
            "and other non-Latin characters survive the round trip.",
            "Use the URL-safe option when the result goes into a query string or filename; it "
            "swaps “+” and “/” for “-” and “_” and drops the padding. The data URL prefix option "
            "prepends something like “data:image/png;base64,” ready to paste into CSS or HTML.",
        ],
    ),
}


# -------------------------------------------------------------- pdf merge ----

_PDF_INNER = """
<div class="drop" id="pm-drop" role="button" tabindex="0" aria-describedby="pm-drophint">
  <strong data-i18n="Drop PDF files here, or click to choose">Drop PDF files here, or click to choose</strong>
  <span id="pm-drophint" data-i18n="Two or more PDFs · merged in your browser">Two or more PDFs · merged in your browser</span>
  <input type="file" id="pm-file" class="hidden" accept="application/pdf,.pdf" multiple>
</div>

<div class="filelist mt2" id="pm-list"></div>
<p class="hint mt1 hidden" id="pm-empty" data-i18n="Add at least two PDF files. Use the arrows to set their order.">Add at least two PDF files. Use the arrows to set their order.</p>

<div class="row mt2">
  <button type="button" class="btn primary" id="pm-run" disabled data-i18n="Merge PDFs">Merge PDFs</button>
  <button type="button" class="btn" id="pm-clear" disabled data-i18n="Clear list">Clear list</button>
  <span class="spacer"></span>
  <span class="hint" id="pm-info"></span>
</div>

<div class="panel mt2 hidden" id="pm-result">
  <p class="result-big" id="pm-summary"></p>
  <button type="button" class="btn primary" id="pm-download" data-i18n="Download merged PDF">Download merged PDF</button>
</div>
<p class="err-text mt1 hidden" id="pm-error"></p>
"""

PDF_MERGE = {
    "slug": "pdf-merge",
    "file": "tools/pdf-merge.html",
    "url": "/tools/pdf-merge.html",
    "group": "files",
    "icon": "pdf",
    "name": ("PDF Merge", "PDF 병합"),
    "card_desc": ("Combine several PDF files into one document.",
                  "여러 PDF를 하나로 합칩니다."),
    "title": ("PDF Merge — Combine PDF Files Free in Your Browser",
              "PDF 병합 — 브라우저에서 무료로 합치기"),
    "desc": ("Merge two or more PDF files into one document, set the order and download the result. "
             "Free, no upload, no watermark.",
             "여러 PDF 파일을 순서를 정해 하나로 합치고 다운로드합니다. 무료이고 업로드도 "
             "워터마크도 없습니다."),
    "scripts": ["assets/vendor/pdf-lib.min.js", "assets/tools/pdf-merge.js"],
    "related": ["image-compressor", "image-converter", "base64"],
    "i18n": {
        "Drop PDF files here, or click to choose": "PDF 파일을 끌어다 놓거나 클릭해서 선택하세요",
        "Two or more PDFs · merged in your browser": "PDF 2개 이상 · 브라우저에서 병합",
        "Add at least two PDF files. Use the arrows to set their order.": "PDF 파일을 2개 이상 추가하세요. 화살표로 순서를 정할 수 있습니다.",
        "Merge PDFs": "PDF 병합하기",
        "Clear list": "목록 비우기",
        "Download merged PDF": "병합된 PDF 다운로드",
        "Move up": "위로",
        "Move down": "아래로",
        "Remove": "삭제",
        "pages": "쪽",
        "Merging…": "병합 중…",
        "This file is not a PDF.": "PDF 파일이 아닙니다.",
        "This PDF is password-protected, so it cannot be merged.": "암호가 걸린 PDF는 병합할 수 없습니다.",
        "One of the files could not be read as a PDF.": "파일 중 하나를 PDF로 읽을 수 없습니다.",
        "The merged file could not be created.": "병합 파일을 만들지 못했습니다.",
        "Add at least two PDF files first.": "먼저 PDF 파일을 2개 이상 추가하세요.",
        "The merged PDF is ready.": "병합된 PDF가 준비되었습니다.",
        "files": "개 파일",
        "total": "총",
    },
    "body": body(
        "PDF Merge",
        "Combine contracts, scans and forms into a single PDF. Set the order, merge, and download — "
        "without uploading anything to a server.",
        _PDF_INNER,
        [
            "Add the PDF files you want to combine (two or more), then use the arrows to put them "
            "in the right order. The merged document keeps every page, in the order shown in the "
            "list, and is built by a local PDF engine running in your browser.",
            "Password-protected PDFs cannot be opened without the password, so they are skipped "
            "with a clear message. Merging happens entirely on your device: nothing is uploaded, "
            "and the resulting file is only created when you press download.",
        ],
    ),
}


# ------------------------------------------------------------- qr code ----

_QR_INNER = """
<div class="grid2">
  <div>
    <div class="field">
      <label for="qr-text" data-i18n="Text or link">Text or link</label>
      <textarea id="qr-text" class="textarea" rows="4" spellcheck="false"
        placeholder="https://example.com">https://example.com</textarea>
    </div>
    <div class="grid2 mt2">
      <div class="field">
        <label for="qr-ec" data-i18n="Error correction">Error correction</label>
        <select id="qr-ec" class="select">
          <option value="L" data-i18n="L — 7% recoverable">L — 7% recoverable</option>
          <option value="M" selected data-i18n="M — 15% recoverable">M — 15% recoverable</option>
          <option value="Q" data-i18n="Q — 25% recoverable">Q — 25% recoverable</option>
          <option value="H" data-i18n="H — 30% recoverable">H — 30% recoverable</option>
        </select>
      </div>
      <div class="field">
        <label for="qr-size" data-i18n="Image size (px)">Image size (px)</label>
        <input type="number" id="qr-size" class="input" value="360" min="96" max="2048" step="8">
      </div>
      <div class="field">
        <label for="qr-fg" data-i18n="Foreground">Foreground</label>
        <input type="color" id="qr-fg" class="input" value="#0d1526" style="padding:4px;height:44px">
      </div>
      <div class="field">
        <label for="qr-bg" data-i18n="Background">Background</label>
        <input type="color" id="qr-bg" class="input" value="#ffffff" style="padding:4px;height:44px">
      </div>
      <div class="field">
        <label for="qr-margin" data-i18n="Quiet zone (modules)">Quiet zone (modules)</label>
        <input type="number" id="qr-margin" class="input" value="4" min="0" max="12" step="1">
      </div>
    </div>
  </div>
  <div>
    <div class="panel center">
      <canvas id="qr-canvas" width="360" height="360" style="max-width:100%;height:auto"
        role="img" aria-label="QR code preview" data-i18n-aria-label="QR code preview"></canvas>
    </div>
    <div class="row mt2">
      <button type="button" class="btn primary" id="qr-png" data-i18n="Download PNG">Download PNG</button>
      <button type="button" class="btn" id="qr-svg" data-i18n="Download SVG">Download SVG</button>
    </div>
    <p class="hint mt1" id="qr-note"></p>
    <p class="err-text mt1 hidden" id="qr-error"></p>
  </div>
</div>
"""

QR_CODE = {
    "slug": "qr-code",
    "file": "tools/qr-code.html",
    "url": "/tools/qr-code.html",
    "group": "generators",
    "icon": "qr",
    "name": ("QR Code Generator", "QR 코드 생성기"),
    "card_desc": ("Turn any link or text into a downloadable QR code.",
                  "링크나 텍스트를 내려받을 수 있는 QR 코드로 만듭니다."),
    "title": ("QR Code Generator — Free, No Sign-up, Download PNG/SVG",
              "QR 코드 생성기 — 무료, PNG/SVG 다운로드"),
    "desc": ("Create a QR code for any link or text. Choose size, colors, margin and error "
             "correction, then download PNG or SVG. Free, offline, no expiry.",
             "링크나 텍스트를 QR 코드로 만듭니다. 크기·색상·여백·오류 복원 수준을 정하고 "
             "PNG 또는 SVG로 내려받으세요. 무료이고 만료가 없습니다."),
    "scripts": ["assets/vendor/qrcode-generator.js", "assets/tools/qr-code.js"],
    "related": ["password-generator", "base64", "color-converter"],
    "i18n": {
        "Text or link": "텍스트 또는 링크",
        "Error correction": "오류 복원 수준",
        "L — 7% recoverable": "L — 7% 복원",
        "M — 15% recoverable": "M — 15% 복원",
        "Q — 25% recoverable": "Q — 25% 복원",
        "H — 30% recoverable": "H — 30% 복원",
        "Image size (px)": "이미지 크기 (px)",
        "Foreground": "전경색",
        "Background": "배경색",
        "Quiet zone (modules)": "여백 (모듈)",
        "Download PNG": "PNG 다운로드",
        "Download SVG": "SVG 다운로드",
        "Version": "버전",
        "modules": "모듈",
        "Keep the foreground dark and the background light so phones can read the code.":
            "휴대폰이 잘 읽도록 전경은 어둡게, 배경은 밝게 유지하세요.",
        "The text is too long for a QR code.": "텍스트가 너무 길어 QR 코드로 만들 수 없습니다.",
        "Type something to generate a QR code.": "QR 코드로 만들 내용을 입력하세요.",
        "QR code preview": "QR 코드 미리보기",
    },
    "body": body(
        "QR Code Generator",
        "Make a QR code for a website, Wi-Fi password, phone number or any text — with your own "
        "colors, size and error correction, then download it as PNG or SVG.",
        _QR_INNER,
        [
            "A QR code stores your text directly inside the image, so it never expires and needs "
            "no account or tracking link. Higher error correction survives scratches and bad "
            "lighting but fits less data; M (15%) is the usual choice for links.",
            "The image is generated by a small JavaScript encoder running in this page — nothing is "
            "sent to a QR service. PNG is best for printing and sharing; SVG stays sharp at any "
            "size and is ideal for posters and stickers.",
        ],
    ),
}


# ------------------------------------------------------ password generator ----

_PASSWORD_INNER = """
<div class="field">
  <label for="pg-out" data-i18n="Your password">Your password</label>
  <div class="row">
    <input type="text" id="pg-out" class="input mono" readonly spellcheck="false" autocomplete="off"
      aria-describedby="pg-strength">
    <button type="button" class="btn" id="pg-copy" data-i18n="Copy">Copy</button>
    <button type="button" class="btn primary" id="pg-gen" data-i18n="Generate">Generate</button>
  </div>
</div>
<div class="meter mt2"><i id="pg-meter"></i></div>
<p class="hint mt1" id="pg-strength"></p>

<div class="panel mt2">
  <div class="chip-set" id="pg-mode" role="group" aria-label="Password type" data-i18n-aria-label="Password type">
    <button type="button" class="chip" data-mode="chars" data-i18n="Random characters">Random characters</button>
    <button type="button" class="chip" data-mode="words" data-i18n="Passphrase">Passphrase</button>
  </div>

  <div id="pg-chars-panel" class="mt2">
    <div class="field">
      <label for="pg-len" data-i18n="Length">Length</label>
      <div class="range-row">
        <input type="range" id="pg-len" class="range" min="6" max="64" value="20" step="1">
        <output id="pg-len-out">20</output>
      </div>
    </div>
    <div class="grid2 mt2">
      <label class="check"><input type="checkbox" id="pg-lower" checked> <span data-i18n="Lowercase (a-z)">Lowercase (a-z)</span></label>
      <label class="check"><input type="checkbox" id="pg-upper" checked> <span data-i18n="Uppercase (A-Z)">Uppercase (A-Z)</span></label>
      <label class="check"><input type="checkbox" id="pg-digits" checked> <span data-i18n="Numbers (0-9)">Numbers (0-9)</span></label>
      <label class="check"><input type="checkbox" id="pg-symbols" checked> <span data-i18n="Symbols (!@#$…)">Symbols (!@#$…)</span></label>
      <label class="check"><input type="checkbox" id="pg-nosimilar"> <span data-i18n="Avoid look-alike characters (l, 1, O, 0)">Avoid look-alike characters (l, 1, O, 0)</span></label>
      <label class="check"><input type="checkbox" id="pg-require" checked> <span data-i18n="At least one character from each set">At least one character from each set</span></label>
    </div>
  </div>

  <div id="pg-words-panel" class="mt2 hidden">
    <div class="field">
      <label for="pg-words" data-i18n="Number of words">Number of words</label>
      <div class="range-row">
        <input type="range" id="pg-words" class="range" min="3" max="10" value="5" step="1">
        <output id="pg-words-out">5</output>
      </div>
    </div>
    <div class="field mt2">
      <label for="pg-sep" data-i18n="Separator">Separator</label>
      <select id="pg-sep" class="select">
        <option value="-">-</option>
        <option value=".">.</option>
        <option value="_">_</option>
        <option value=" " data-i18n="Space">Space</option>
        <option value="">None</option>
      </select>
    </div>
  </div>
</div>
<p class="hint mt1" data-i18n="Generated on your device with the browser's cryptographic random number generator. Nothing is sent anywhere.">Generated on your device with the browser's cryptographic random number generator. Nothing is sent anywhere.</p>
"""

PASSWORD_GENERATOR = {
    "slug": "password-generator",
    "file": "tools/password-generator.html",
    "url": "/tools/password-generator.html",
    "group": "generators",
    "icon": "key",
    "name": ("Password Generator", "비밀번호 생성기"),
    "card_desc": ("Create strong random passwords with a strength meter.",
                  "강도 표시와 함께 강력한 무작위 비밀번호를 만듭니다."),
    "title": ("Password Generator — Strong Random Passwords",
              "비밀번호 생성기 — 강력한 무작위 비밀번호"),
    "desc": ("Generate strong random passwords with a length slider, character options, a "
             "passphrase mode and a live strength meter. Created in your browser.",
             "길이 슬라이더, 문자 옵션, 패스프레이즈 모드, 실시간 강도 표시로 강력한 "
             "비밀번호를 만듭니다. 모든 생성은 브라우저에서 이루어집니다."),
    "scripts": ["assets/tools/password-generator.js"],
    "related": ["qr-code", "base64", "color-converter"],
    "i18n": {
        "Your password": "생성된 비밀번호",
        "Generate": "생성",
        "Password type": "비밀번호 유형",
        "Random characters": "무작위 문자",
        "Passphrase": "패스프레이즈",
        "Length": "길이",
        "Lowercase (a-z)": "소문자 (a-z)",
        "Uppercase (A-Z)": "대문자 (A-Z)",
        "Numbers (0-9)": "숫자 (0-9)",
        "Symbols (!@#$…)": "기호 (!@#$…)",
        "Avoid look-alike characters (l, 1, O, 0)": "헷갈리는 문자 제외 (l, 1, O, 0)",
        "At least one character from each set": "각 문자 종류를 최소 1개 포함",
        "Number of words": "단어 수",
        "Separator": "구분자",
        "Space": "공백",
        "None": "없음",
        "Very weak": "매우 약함",
        "Weak": "약함",
        "Fair": "보통",
        "Strong": "강함",
        "Very strong": "매우 강함",
        "bits of entropy": "비트 엔트로피",
        "Select at least one character set.": "문자 종류를 하나 이상 선택하세요.",
        "Generated on your device with the browser's cryptographic random number generator. Nothing is sent anywhere.":
            "브라우저의 암호학적 난수 생성기로 기기에서 생성됩니다. 어디에도 전송되지 않습니다.",
    },
    "body": body(
        "Password Generator",
        "Create a long, random password or a memorable passphrase, see how strong it is, and copy "
        "it in one click. Generated locally with the browser's secure random generator.",
        _PASSWORD_INNER,
        [
            "Length beats cleverness: a 20-character random password has far more entropy than a "
            "short one with symbols. The meter shows the estimated entropy in bits — 60 bits is "
            "weak by modern standards, 80 is reasonable and 100 or more is strong.",
            "The passphrase mode builds a password from randomly chosen words, which is easier to "
            "type on a phone and remember, yet still hard to guess. Add a number or symbol if a "
            "site requires one, and never reuse the same password on two accounts.",
        ],
    ),
}

FILE_PAGES = [IMAGE_COMPRESSOR, IMAGE_CONVERTER, BASE64, PDF_MERGE, QR_CODE, PASSWORD_GENERATOR]
