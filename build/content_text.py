# -*- coding: utf-8 -*-
"""Text tools: counter, case converter, duplicate remover, line sorter, whitespace trimmer."""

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


# ------------------------------------------------------------- counter ----

_COUNTER_INNER = """
<div class="field">
  <label for="tc-input" data-i18n="Your text">Your text</label>
  <textarea id="tc-input" class="textarea" rows="10" spellcheck="false"
    placeholder="Start typing or paste text here…"
    data-i18n-placeholder="Start typing or paste text here…"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="tc-clear" data-i18n="Clear">Clear</button>
  <button type="button" class="btn sm" id="tc-copy" data-i18n="Copy text">Copy text</button>
  <span class="spacer"></span>
  <span class="hint" data-i18n="Counts update as you type">Counts update as you type</span>
</div>

<div class="stats mt2">
  <div class="stat"><p class="stat-k" data-i18n="Characters">Characters</p><p class="stat-v" id="tc-chars">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Characters (no spaces)">Characters (no spaces)</p><p class="stat-v" id="tc-chars-ns">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Words">Words</p><p class="stat-v" id="tc-words">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Sentences">Sentences</p><p class="stat-v" id="tc-sentences">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Lines">Lines</p><p class="stat-v" id="tc-lines">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Paragraphs">Paragraphs</p><p class="stat-v" id="tc-paragraphs">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Reading time">Reading time</p><p class="stat-v" id="tc-reading">0 <small>min</small></p></div>
  <div class="stat"><p class="stat-k" data-i18n="Speaking time">Speaking time</p><p class="stat-v" id="tc-speaking">0 <small>min</small></p></div>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="Most used words">Most used words</p>
  <div class="tbl-wrap">
    <table class="tbl">
      <thead>
        <tr>
          <th data-i18n="Word">Word</th>
          <th class="num" data-i18n="Count">Count</th>
        </tr>
      </thead>
      <tbody id="tc-freq">
        <tr><td colspan="2" class="hint" data-i18n="Type something to see word frequency.">Type something to see word frequency.</td></tr>
      </tbody>
    </table>
  </div>
</div>
"""

TEXT_COUNTER = {
    "slug": "text-counter",
    "file": "tools/text-counter.html",
    "url": "/tools/text-counter.html",
    "group": "text",
    "icon": "text",
    "name": ("Character Counter", "글자 수 세기"),
    "card_desc": ("Count characters, words, lines and reading time as you type.",
                  "입력하는 즉시 글자·단어·줄 수와 읽는 시간을 셉니다."),
    "title": ("Character Counter — Free Online Character, Word & Line Counter",
              "글자 수 세기 — 글자·단어·줄 수 무료 계산"),
    "desc": ("Count characters, words, sentences, lines and paragraphs instantly, with reading time. "
             "Free and private: your text never leaves the browser.",
             "글자·단어·문장·줄·문단 수를 즉시 세고 읽는 시간까지 보여줍니다. "
             "무료이며 입력한 텍스트는 브라우저를 떠나지 않습니다."),
    "scripts": ["assets/tools/text-counter.js"],
    "related": ["case-converter", "remove-duplicates", "sort-lines"],
    "i18n": {
        "Start typing or paste text here…": "여기에 입력하거나 붙여넣으세요…",
        "Copy text": "텍스트 복사",
        "Counts update as you type": "입력과 동시에 집계됩니다",
        "Characters": "글자 수",
        "Characters (no spaces)": "글자 수(공백 제외)",
        "Words": "단어",
        "Sentences": "문장",
        "Lines": "줄",
        "Paragraphs": "문단",
        "Reading time": "읽는 시간",
        "Speaking time": "말하는 시간",
        "min": "분",
        "Most used words": "많이 쓴 단어",
        "Word": "단어",
        "Count": "횟수",
        "Type something to see word frequency.": "입력하면 단어 빈도가 표시됩니다.",
    },
    "body": body(
        "Character Counter",
        "Count characters, words, sentences, lines and paragraphs as you type — with reading time "
        "and the words you use most. Everything stays in your browser.",
        _COUNTER_INNER,
        [
            "Every count updates with each keystroke: characters with and without spaces, words, "
            "sentences, lines and paragraphs. Characters are counted as Unicode code points, so "
            "emoji and Korean text are counted correctly rather than split in half.",
            "Reading and speaking times are estimates based on 220 words per minute for reading and "
            "140 for speaking; Korean text is measured by characters instead. The word-frequency "
            "table skips one-letter words and common filler words so the list stays useful.",
        ],
    ),
}


# ------------------------------------------------------ case converter ----

_CASE_INNER = """
<div class="field">
  <label for="cc-input" data-i18n="Your text">Your text</label>
  <textarea id="cc-input" class="textarea" rows="8" spellcheck="false"
    placeholder="Paste the text you want to convert…"
    data-i18n-placeholder="Paste the text you want to convert…"></textarea>
</div>

<p class="label mt2" data-i18n="Choose a format">Choose a format</p>
<div class="chip-set" id="cc-buttons" role="group" aria-label="Text case" data-i18n-aria-label="Text case">
  <button type="button" class="chip" data-case="upper" data-i18n="UPPERCASE">UPPERCASE</button>
  <button type="button" class="chip" data-case="lower" data-i18n="lowercase">lowercase</button>
  <button type="button" class="chip" data-case="title" data-i18n="Title Case">Title Case</button>
  <button type="button" class="chip" data-case="sentence" data-i18n="Sentence case">Sentence case</button>
  <button type="button" class="chip" data-case="camel" data-i18n="camelCase">camelCase</button>
  <button type="button" class="chip" data-case="pascal" data-i18n="PascalCase">PascalCase</button>
  <button type="button" class="chip" data-case="snake" data-i18n="snake_case">snake_case</button>
  <button type="button" class="chip" data-case="kebab" data-i18n="kebab-case">kebab-case</button>
  <button type="button" class="chip" data-case="constant" data-i18n="CONSTANT_CASE">CONSTANT_CASE</button>
  <button type="button" class="chip" data-case="alternating" data-i18n="aLtErNaTiNg">aLtErNaTiNg</button>
  <button type="button" class="chip" data-case="inverse" data-i18n="InVeRsE">InVeRsE</button>
</div>

<div class="field mt2">
  <label for="cc-output" data-i18n="Result">Result</label>
  <textarea id="cc-output" class="textarea" rows="8" readonly spellcheck="false"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="cc-copy" data-i18n="Copy result">Copy result</button>
  <button type="button" class="btn sm" id="cc-swap" data-i18n="Use result as input">Use result as input</button>
  <button type="button" class="btn sm" id="cc-download" data-i18n="Download .txt">Download .txt</button>
  <span class="spacer"></span>
  <span class="hint" id="cc-count"></span>
</div>
"""

CASE_CONVERTER = {
    "slug": "case-converter",
    "file": "tools/case-converter.html",
    "url": "/tools/case-converter.html",
    "group": "text",
    "icon": "case",
    "name": ("Case Converter", "대소문자 변환"),
    "card_desc": ("Switch text between UPPER, lower, Title, camelCase and more.",
                  "대문자·소문자·제목형·camelCase 등으로 한 번에 바꿉니다."),
    "title": ("Case Converter — UPPERCASE, lowercase, Title Case & More",
              "대소문자 변환 — 대문자·소문자·제목형 변환"),
    "desc": ("Convert text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, "
             "snake_case or kebab-case instantly. Free online case converter, no upload.",
             "텍스트를 대문자, 소문자, 제목형, 문장형, camelCase, snake_case, kebab-case로 "
             "즉시 변환합니다. 업로드 없는 무료 변환기입니다."),
    "scripts": ["assets/tools/case-converter.js"],
    "related": ["text-counter", "trim-whitespace", "sort-lines"],
    "i18n": {
        "Paste the text you want to convert…": "변환할 텍스트를 붙여넣으세요…",
        "Choose a format": "형식을 선택하세요",
        "Text case": "텍스트 표기법",
        "UPPERCASE": "대문자",
        "lowercase": "소문자",
        "Title Case": "제목형",
        "Sentence case": "문장형",
        "camelCase": "camelCase",
        "PascalCase": "PascalCase",
        "snake_case": "snake_case",
        "kebab-case": "kebab-case",
        "CONSTANT_CASE": "CONSTANT_CASE",
        "aLtErNaTiNg": "aLtErNaTiNg",
        "InVeRsE": "InVeRsE",
        "Copy result": "결과 복사",
        "Use result as input": "결과를 입력으로",
        "Download .txt": "텍스트 파일 다운로드",
        "characters": "글자",
    },
    "body": body(
        "Case Converter",
        "Change the case of any text instantly — UPPERCASE, lowercase, Title Case, Sentence case, "
        "camelCase, snake_case, kebab-case and more.",
        _CASE_INNER,
        [
            "Paste your text, then press a format. The whole text is converted at once and the "
            "result can be copied, downloaded as a .txt file, or moved back into the input to keep "
            "working on it.",
            "Title Case capitalises each word except short joining words such as “and”, “of” or "
            "“the”, unless they come first or last. camelCase, snake_case, kebab-case and "
            "CONSTANT_CASE split on spaces, underscores, hyphens and punctuation before joining "
            "the words again.",
        ],
    ),
}


# --------------------------------------------------- remove duplicates ----

_DEDUPE_INNER = """
<div class="field">
  <label for="rd-input" data-i18n="Lines to clean">Lines to clean</label>
  <textarea id="rd-input" class="textarea" rows="9" spellcheck="false"
    placeholder="One item per line…" data-i18n-placeholder="One item per line…"></textarea>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="Options">Options</p>
  <div class="grid2">
    <label class="check"><input type="checkbox" id="rd-ignorecase"> <span data-i18n="Ignore case (ABC = abc)">Ignore case (ABC = abc)</span></label>
    <label class="check"><input type="checkbox" id="rd-trim" checked> <span data-i18n="Trim spaces around each line">Trim spaces around each line</span></label>
    <label class="check"><input type="checkbox" id="rd-dropempty"> <span data-i18n="Remove empty lines">Remove empty lines</span></label>
    <label class="check"><input type="checkbox" id="rd-sort" checked> <span data-i18n="Sort the result">Sort the result</span></label>
  </div>
</div>

<div class="field mt2">
  <label for="rd-output" data-i18n="Result">Result</label>
  <textarea id="rd-output" class="textarea" rows="9" readonly spellcheck="false"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="rd-copy" data-i18n="Copy result">Copy result</button>
  <button type="button" class="btn sm" id="rd-download" data-i18n="Download .txt">Download .txt</button>
</div>
<div class="stats mt2">
  <div class="stat"><p class="stat-k" data-i18n="Lines kept">Lines kept</p><p class="stat-v" id="rd-kept">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Duplicates removed">Duplicates removed</p><p class="stat-v" id="rd-removed">0</p></div>
</div>
"""

REMOVE_DUPLICATES = {
    "slug": "remove-duplicates",
    "file": "tools/remove-duplicates.html",
    "url": "/tools/remove-duplicates.html",
    "group": "text",
    "icon": "dedupe",
    "name": ("Remove Duplicate Lines", "중복 줄 제거"),
    "card_desc": ("Delete repeated lines and keep the first occurrence.",
                  "반복되는 줄을 지우고 첫 줄만 남깁니다."),
    "title": ("Remove Duplicate Lines — Free Online Duplicate Remover",
              "중복 줄 제거 — 온라인 중복 줄 삭제"),
    "desc": ("Remove duplicate lines from any list and keep the first occurrence. Case-insensitive "
             "option, trimming and sorting. Works offline in your browser.",
             "목록에서 중복된 줄을 지우고 첫 줄만 남깁니다. 대소문자 무시, 공백 정리, "
             "정렬 옵션을 제공하며 브라우저에서 바로 동작합니다."),
    "scripts": ["assets/tools/remove-duplicates.js"],
    "related": ["sort-lines", "trim-whitespace", "text-counter"],
    "i18n": {
        "Lines to clean": "정리할 줄",
        "One item per line…": "한 줄에 하나씩 입력하세요…",
        "Ignore case (ABC = abc)": "대소문자 무시 (ABC = abc)",
        "Trim spaces around each line": "각 줄 앞뒤 공백 제거",
        "Remove empty lines": "빈 줄 제거",
        "Sort the result": "결과 정렬",
        "Copy result": "결과 복사",
        "Download .txt": "텍스트 파일 다운로드",
        "Lines kept": "남은 줄",
        "Duplicates removed": "삭제된 중복",
    },
    "body": body(
        "Remove Duplicate Lines",
        "Delete repeated lines from a list and keep only the first occurrence — with options for "
        "case, spaces, blank lines and sorting.",
        _DEDUPE_INNER,
        [
            "Paste a list with one item per line. Each line is compared with the ones before it, "
            "and only the first copy is kept, so the order of your data stays predictable when "
            "sorting is off.",
            "Turn on “Ignore case” to treat “Apple” and “apple” as the same entry, or “Trim spaces” "
            "to catch lines that look identical but differ by a trailing space. The counters show "
            "how many lines survived and how many duplicates were dropped.",
        ],
    ),
}


# ------------------------------------------------------------ sort lines ----

_SORT_INNER = """
<div class="field">
  <label for="sl-input" data-i18n="Lines to sort">Lines to sort</label>
  <textarea id="sl-input" class="textarea" rows="9" spellcheck="false"
    placeholder="One item per line…" data-i18n-placeholder="One item per line…"></textarea>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="Sort by">Sort by</p>
  <div class="grid2">
    <div class="field">
      <label for="sl-order" data-i18n="Order">Order</label>
      <select id="sl-order" class="select">
        <option value="asc" data-i18n="Ascending (A → Z)">Ascending (A → Z)</option>
        <option value="desc" data-i18n="Descending (Z → A)">Descending (Z → A)</option>
      </select>
    </div>
    <div class="field">
      <label for="sl-type" data-i18n="Method">Method</label>
      <select id="sl-type" class="select">
        <option value="text" data-i18n="Alphabetical">Alphabetical</option>
        <option value="numeric" data-i18n="Numeric">Numeric</option>
        <option value="length" data-i18n="Line length">Line length</option>
        <option value="random" data-i18n="Random (shuffle)">Random (shuffle)</option>
      </select>
    </div>
  </div>
  <div class="grid2 mt2">
    <label class="check"><input type="checkbox" id="sl-ignorecase" checked> <span data-i18n="Ignore case">Ignore case</span></label>
    <label class="check"><input type="checkbox" id="sl-trim" checked> <span data-i18n="Trim spaces around each line">Trim spaces around each line</span></label>
    <label class="check"><input type="checkbox" id="sl-dropempty" checked> <span data-i18n="Remove empty lines">Remove empty lines</span></label>
    <label class="check"><input type="checkbox" id="sl-dedupe"> <span data-i18n="Remove duplicates">Remove duplicates</span></label>
  </div>
</div>

<div class="field mt2">
  <label for="sl-output" data-i18n="Result">Result</label>
  <textarea id="sl-output" class="textarea" rows="9" readonly spellcheck="false"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="sl-copy" data-i18n="Copy result">Copy result</button>
  <button type="button" class="btn sm" id="sl-download" data-i18n="Download .txt">Download .txt</button>
  <span class="spacer"></span>
  <span class="hint" id="sl-count"></span>
</div>
"""

SORT_LINES = {
    "slug": "sort-lines",
    "file": "tools/sort-lines.html",
    "url": "/tools/sort-lines.html",
    "group": "text",
    "icon": "sort",
    "name": ("Sort Lines", "줄 정렬"),
    "card_desc": ("Sort lines alphabetically, numerically, by length or at random.",
                  "알파벳·숫자·길이 순으로 정렬하거나 무작위로 섞습니다."),
    "title": ("Sort Lines — Alphabetical, Numeric & Random Line Sorter",
              "줄 정렬 — 알파벳·숫자·무작위 정렬"),
    "desc": ("Sort lines alphabetically, numerically, by length or randomly. Remove blanks and "
             "duplicates. Free online line sorter with no uploads.",
             "줄을 알파벳·숫자·길이 순으로 정렬하거나 무작위로 섞습니다. 빈 줄과 중복도 "
             "정리할 수 있는 무료 도구입니다."),
    "scripts": ["assets/tools/sort-lines.js"],
    "related": ["remove-duplicates", "trim-whitespace", "text-counter"],
    "i18n": {
        "Lines to sort": "정렬할 줄",
        "One item per line…": "한 줄에 하나씩 입력하세요…",
        "Sort by": "정렬 기준",
        "Order": "순서",
        "Ascending (A → Z)": "오름차순 (A → Z)",
        "Descending (Z → A)": "내림차순 (Z → A)",
        "Method": "방식",
        "Alphabetical": "사전순",
        "Numeric": "숫자순",
        "Line length": "줄 길이순",
        "Random (shuffle)": "무작위 섞기",
        "Ignore case": "대소문자 무시",
        "Trim spaces around each line": "각 줄 앞뒤 공백 제거",
        "Remove empty lines": "빈 줄 제거",
        "Remove duplicates": "중복 제거",
        "Copy result": "결과 복사",
        "Download .txt": "텍스트 파일 다운로드",
        "lines": "줄",
    },
    "body": body(
        "Sort Lines",
        "Sort a list alphabetically, numerically, by line length or randomly — with options for "
        "case, blank lines and duplicates.",
        _SORT_INNER,
        [
            "Paste your list, choose how to sort, and the result appears immediately. Alphabetical "
            "sorting uses the browser's locale-aware comparison, so accented letters and Korean "
            "characters fall in the order a reader would expect.",
            "Numeric sorting understands numbers anywhere in the line, not just at the start, so "
            "“Item 2” comes before “Item 10”. Random shuffle is useful for picking a winner or "
            "building a random order from a fixed list.",
        ],
    ),
}


# ------------------------------------------------------ trim whitespace ----

_TRIM_INNER = """
<div class="field">
  <label for="tw-input" data-i18n="Text to clean">Text to clean</label>
  <textarea id="tw-input" class="textarea" rows="9" spellcheck="false"
    placeholder="Paste text with extra spaces, tabs or blank lines…"
    data-i18n-placeholder="Paste text with extra spaces, tabs or blank lines…"></textarea>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="What to remove">What to remove</p>
  <div class="grid2">
    <label class="check"><input type="checkbox" id="tw-trim" checked> <span data-i18n="Spaces at the start and end of each line">Spaces at the start and end of each line</span></label>
    <label class="check"><input type="checkbox" id="tw-collapse" checked> <span data-i18n="Repeated spaces (keep one)">Repeated spaces (keep one)</span></label>
    <label class="check"><input type="checkbox" id="tw-blank" checked> <span data-i18n="Empty and whitespace-only lines">Empty and whitespace-only lines</span></label>
    <label class="check"><input type="checkbox" id="tw-tabs" checked> <span data-i18n="Tab characters (convert to a space)">Tab characters (convert to a space)</span></label>
    <label class="check"><input type="checkbox" id="tw-all"> <span data-i18n="Every space (join the text)">Every space (join the text)</span></label>
    <label class="check"><input type="checkbox" id="tw-nbsp"> <span data-i18n="Non-breaking spaces">Non-breaking spaces</span></label>
  </div>
</div>

<div class="field mt2">
  <label for="tw-output" data-i18n="Result">Result</label>
  <textarea id="tw-output" class="textarea" rows="9" readonly spellcheck="false"></textarea>
</div>
<div class="row mt1">
  <button type="button" class="btn sm" id="tw-copy" data-i18n="Copy result">Copy result</button>
  <button type="button" class="btn sm" id="tw-download" data-i18n="Download .txt">Download .txt</button>
</div>
<div class="stats mt2">
  <div class="stat"><p class="stat-k" data-i18n="Characters before">Characters before</p><p class="stat-v" id="tw-before">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Characters after">Characters after</p><p class="stat-v" id="tw-after">0</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Characters removed">Characters removed</p><p class="stat-v" id="tw-removed">0</p></div>
</div>
"""

TRIM_WHITESPACE = {
    "slug": "trim-whitespace",
    "file": "tools/trim-whitespace.html",
    "url": "/tools/trim-whitespace.html",
    "group": "text",
    "icon": "trim",
    "name": ("Trim Whitespace", "공백 정리"),
    "card_desc": ("Strip extra spaces, tabs and blank lines from any text.",
                  "불필요한 공백·탭·빈 줄을 정리합니다."),
    "title": ("Trim Whitespace — Remove Extra Spaces & Blank Lines",
              "공백 정리 — 여분 공백·빈 줄 제거"),
    "desc": ("Trim spaces at the start and end of every line, collapse repeated spaces, remove "
             "blank lines and convert tabs. Free online whitespace cleaner.",
             "각 줄 앞뒤 공백을 제거하고, 반복된 공백을 하나로 줄이고, 빈 줄과 탭을 "
             "정리하는 무료 도구입니다."),
    "scripts": ["assets/tools/trim-whitespace.js"],
    "related": ["remove-duplicates", "sort-lines", "case-converter"],
    "i18n": {
        "Text to clean": "정리할 텍스트",
        "Paste text with extra spaces, tabs or blank lines…": "여분의 공백, 탭, 빈 줄이 있는 텍스트를 붙여넣으세요…",
        "What to remove": "무엇을 지울까요",
        "Spaces at the start and end of each line": "각 줄 앞뒤 공백",
        "Repeated spaces (keep one)": "반복된 공백 (하나만 남김)",
        "Empty and whitespace-only lines": "빈 줄과 공백만 있는 줄",
        "Tab characters (convert to a space)": "탭 문자 (공백으로 변환)",
        "Every space (join the text)": "모든 공백 (텍스트 붙이기)",
        "Non-breaking spaces": "줄바꿈 없는 공백",
        "Copy result": "결과 복사",
        "Download .txt": "텍스트 파일 다운로드",
        "Characters before": "정리 전 글자",
        "Characters after": "정리 후 글자",
        "Characters removed": "삭제된 글자",
    },
    "body": body(
        "Trim Whitespace",
        "Clean up text copied from a PDF, spreadsheet or email: trim line edges, collapse repeated "
        "spaces, drop blank lines and turn tabs into spaces.",
        _TRIM_INNER,
        [
            "Text pasted from documents often carries invisible extra spaces, tabs and "
            "non-breaking spaces. Each option targets one kind of whitespace, so you can fix only "
            "what is wrong with your text without disturbing its layout.",
            "The counters show how many characters were removed. Tick “Every space” to join "
            "wrapped lines into one continuous string — handy for cleaning text before pasting it "
            "into a field that does not allow line breaks.",
        ],
    ),
}

TEXT_PAGES = [TEXT_COUNTER, CASE_CONVERTER, REMOVE_DUPLICATES, SORT_LINES, TRIM_WHITESPACE]
