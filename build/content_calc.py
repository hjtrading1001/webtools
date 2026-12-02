# -*- coding: utf-8 -*-
"""Calculators: unit converter, percentage, date, age, color."""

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


# ------------------------------------------------------- unit converter ----

_UNIT_INNER = """
<div class="chip-set" id="uc-cats" role="group" aria-label="Category" data-i18n-aria-label="Category">
  <button type="button" class="chip" data-cat="length" data-i18n="Length">Length</button>
  <button type="button" class="chip" data-cat="weight" data-i18n="Weight">Weight</button>
  <button type="button" class="chip" data-cat="temperature" data-i18n="Temperature">Temperature</button>
  <button type="button" class="chip" data-cat="volume" data-i18n="Volume">Volume</button>
  <button type="button" class="chip" data-cat="area" data-i18n="Area">Area</button>
  <button type="button" class="chip" data-cat="speed" data-i18n="Speed">Speed</button>
</div>

<div class="grid2 mt2">
  <div class="field">
    <label for="uc-from" data-i18n="From">From</label>
    <select id="uc-from" class="select"></select>
    <input type="number" id="uc-value" class="input mono mt1" value="1" inputmode="decimal" step="any"
      aria-label="Value to convert" data-i18n-aria-label="Value to convert">
  </div>
  <div class="field">
    <label for="uc-to" data-i18n="To">To</label>
    <select id="uc-to" class="select"></select>
    <div class="row mt1">
      <input type="text" id="uc-result" class="input mono" readonly aria-live="polite" style="flex:1 1 120px">
      <button type="button" class="btn" id="uc-copy" data-i18n="Copy">Copy</button>
    </div>
  </div>
</div>

<div class="row mt2">
  <button type="button" class="btn" id="uc-swap" data-i18n="⇅ Swap units">⇅ Swap units</button>
  <span class="spacer"></span>
  <span class="hint" id="uc-formula"></span>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="All units in this category">All units in this category</p>
  <div class="tbl-wrap">
    <table class="tbl">
      <tbody id="uc-table"></tbody>
    </table>
  </div>
</div>
"""

UNIT_CONVERTER = {
    "slug": "unit-converter",
    "file": "tools/unit-converter.html",
    "url": "/tools/unit-converter.html",
    "group": "calc",
    "icon": "ruler",
    "name": ("Unit Converter", "단위 변환기"),
    "card_desc": ("Length, weight, temperature, volume, area and speed.",
                  "길이·무게·온도·부피·면적·속도를 변환합니다."),
    "title": ("Unit Converter — Length, Weight, Temperature & More",
              "단위 변환기 — 길이·무게·온도·부피·면적·속도"),
    "desc": ("Convert length, weight, temperature, volume, area and speed units instantly, with a "
             "full conversion table for every category.",
             "길이·무게·온도·부피·면적·속도 단위를 즉시 변환하고, 범주별 전체 환산표를 "
             "보여줍니다."),
    "scripts": ["assets/tools/unit-converter.js"],
    "related": ["percentage-calculator", "date-calculator", "age-calculator"],
    "i18n": {
        "Category": "범주",
        "Length": "길이",
        "Weight": "무게",
        "Temperature": "온도",
        "Volume": "부피",
        "Area": "면적",
        "Speed": "속도",
        "From": "변환 전",
        "To": "변환 후",
        "Value to convert": "변환할 값",
        "⇅ Swap units": "⇅ 단위 바꾸기",
        "All units in this category": "이 범주의 모든 단위",
        "Unit": "단위",
        "Value": "값",
        # unit names
        "Meter": "미터",
        "Kilometer": "킬로미터",
        "Centimeter": "센티미터",
        "Millimeter": "밀리미터",
        "Mile": "마일",
        "Yard": "야드",
        "Foot": "피트",
        "Inch": "인치",
        "Nautical mile": "해리",
        "Kilogram": "킬로그램",
        "Gram": "그램",
        "Milligram": "밀리그램",
        "Metric ton": "톤",
        "Pound": "파운드",
        "Ounce": "온스",
        "Stone": "스톤",
        "Celsius": "섭씨",
        "Fahrenheit": "화씨",
        "Kelvin": "켈빈",
        "Liter": "리터",
        "Milliliter": "밀리리터",
        "Cubic meter": "세제곱미터",
        "US gallon": "미국 갤런",
        "US quart": "미국 쿼트",
        "US pint": "미국 파인트",
        "US cup": "미국 컵",
        "US fluid ounce": "미국 액량 온스",
        "US tablespoon": "미국 큰술",
        "US teaspoon": "미국 작은술",
        "Imperial gallon": "영국 갤런",
        "Square meter": "제곱미터",
        "Square kilometer": "제곱킬로미터",
        "Square centimeter": "제곱센티미터",
        "Hectare": "헥타르",
        "Acre": "에이커",
        "Square foot": "제곱피트",
        "Square inch": "제곱인치",
        "Square yard": "제곱야드",
        "Square mile": "제곱마일",
        "Meter per second": "초당 미터",
        "Kilometer per hour": "시속 킬로미터",
        "Mile per hour": "시속 마일",
        "Knot": "노트",
        "Foot per second": "초당 피트",
    },
    "body": body(
        "Unit Converter",
        "Convert between metric and imperial units of length, weight, temperature, volume, area and "
        "speed — with every unit shown side by side.",
        _UNIT_INNER,
        [
            "Pick a category, choose the units, and type a value: the result and a table of the "
            "same value in every other unit update as you type. Temperature uses the exact offset "
            "formulas rather than a single multiplier, so Celsius, Fahrenheit and Kelvin stay "
            "accurate at every value.",
            "Conversions use the international definitions (1 inch = 25.4 mm exactly, 1 pound = "
            "0.45359237 kg), while volume and weight units marked “US” follow United States "
            "customary measures and differ slightly from imperial ones.",
        ],
    ),
}


# -------------------------------------------------- percentage calculator ----

_PERCENT_INNER = """
<div class="grid2">
  <div class="panel">
    <p class="panel-title" data-i18n="What is X% of Y?">What is X% of Y?</p>
    <div class="grid2">
      <div class="field">
        <label for="pc1-pct" data-i18n="Percent (%)">Percent (%)</label>
        <input type="number" id="pc1-pct" class="input mono" inputmode="decimal" step="any" placeholder="15">
      </div>
      <div class="field">
        <label for="pc1-val" data-i18n="Of value">Of value</label>
        <input type="number" id="pc1-val" class="input mono" inputmode="decimal" step="any" placeholder="200">
      </div>
    </div>
    <p class="result-big mt1" id="pc1-out">—</p>
  </div>

  <div class="panel">
    <p class="panel-title" data-i18n="X is what percent of Y?">X is what percent of Y?</p>
    <div class="grid2">
      <div class="field">
        <label for="pc2-part" data-i18n="X (part)">X (part)</label>
        <input type="number" id="pc2-part" class="input mono" inputmode="decimal" step="any" placeholder="30">
      </div>
      <div class="field">
        <label for="pc2-whole" data-i18n="Y (whole)">Y (whole)</label>
        <input type="number" id="pc2-whole" class="input mono" inputmode="decimal" step="any" placeholder="120">
      </div>
    </div>
    <p class="result-big mt1" id="pc2-out">—</p>
  </div>

  <div class="panel">
    <p class="panel-title" data-i18n="Percentage change">Percentage change</p>
    <div class="grid2">
      <div class="field">
        <label for="pc3-from" data-i18n="From value">From value</label>
        <input type="number" id="pc3-from" class="input mono" inputmode="decimal" step="any" placeholder="80">
      </div>
      <div class="field">
        <label for="pc3-to" data-i18n="To value">To value</label>
        <input type="number" id="pc3-to" class="input mono" inputmode="decimal" step="any" placeholder="100">
      </div>
    </div>
    <p class="result-big mt1" id="pc3-out">—</p>
    <p class="result-sub" id="pc3-sub"></p>
  </div>

  <div class="panel">
    <p class="panel-title" data-i18n="Discount price">Discount price</p>
    <div class="grid2">
      <div class="field">
        <label for="pc4-price" data-i18n="Original price">Original price</label>
        <input type="number" id="pc4-price" class="input mono" inputmode="decimal" step="any" placeholder="120">
      </div>
      <div class="field">
        <label for="pc4-off" data-i18n="Discount (%)">Discount (%)</label>
        <input type="number" id="pc4-off" class="input mono" inputmode="decimal" step="any" placeholder="25">
      </div>
    </div>
    <p class="result-big mt1" id="pc4-out">—</p>
    <p class="result-sub" id="pc4-sub"></p>
  </div>
</div>
"""

PERCENTAGE_CALCULATOR = {
    "slug": "percentage-calculator",
    "file": "tools/percentage-calculator.html",
    "url": "/tools/percentage-calculator.html",
    "group": "calc",
    "icon": "percent",
    "name": ("Percentage Calculator", "퍼센트 계산기"),
    "card_desc": ("Percent of, percent change and discount prices.",
                  "퍼센트 계산, 증감률, 할인가를 계산합니다."),
    "title": ("Percentage Calculator — Percent Of, Change & Discount",
              "퍼센트 계산기 — 비율·증감·할인"),
    "desc": ("Calculate X percent of Y, what percent X is of Y, percentage increase or decrease, "
             "and discount prices. Instant results, no sign-up.",
             "Y의 X퍼센트, X가 Y의 몇 퍼센트인지, 증감률, 할인가를 즉시 계산합니다. "
             "회원가입이 필요 없습니다."),
    "scripts": ["assets/tools/percentage-calculator.js"],
    "related": ["unit-converter", "date-calculator", "age-calculator"],
    "i18n": {
        "What is X% of Y?": "Y의 X%는?",
        "Percent (%)": "퍼센트 (%)",
        "Of value": "기준 값",
        "X is what percent of Y?": "X는 Y의 몇 %?",
        "X (part)": "X (부분)",
        "Y (whole)": "Y (전체)",
        "Percentage change": "증감률",
        "From value": "이전 값",
        "To value": "이후 값",
        "Discount price": "할인가",
        "Original price": "정가",
        "Discount (%)": "할인율 (%)",
        "increase": "증가",
        "decrease": "감소",
        "You save": "절약 금액",
        "Final price": "최종 가격",
        "Enter two numbers to see the result.": "두 값을 입력하면 결과가 표시됩니다.",
        "The change is zero.": "변화가 없습니다.",
    },
    "body": body(
        "Percentage Calculator",
        "Four calculators in one: a percentage of a number, one number as a percentage of another, "
        "percentage change, and a discount price.",
        _PERCENT_INNER,
        [
            "Each panel works on its own and updates as you type. The percentage-change panel "
            "reports an increase or a decrease depending on the direction, and shows the absolute "
            "difference next to the percentage.",
            "The discount panel is the same maths shops use on a price tag: it shows the final price "
            "and how much money the discount takes off. Values are rounded for display but "
            "calculated at full precision.",
        ],
    ),
}


# ------------------------------------------------------- date calculator ----

_DATE_INNER = """
<div class="panel">
  <p class="panel-title" data-i18n="Days between two dates">Days between two dates</p>
  <div class="grid2">
    <div class="field">
      <label for="dc-start" data-i18n="Start date">Start date</label>
      <input type="date" id="dc-start" class="input">
    </div>
    <div class="field">
      <label for="dc-end" data-i18n="End date">End date</label>
      <input type="date" id="dc-end" class="input">
    </div>
  </div>
  <label class="check mt2"><input type="checkbox" id="dc-inclusive"> <span data-i18n="Include the end date (count both days)">Include the end date (count both days)</span></label>
  <div class="stats mt2">
    <div class="stat"><p class="stat-k" data-i18n="Days">Days</p><p class="stat-v" id="dc-days">—</p></div>
    <div class="stat"><p class="stat-k" data-i18n="Weeks">Weeks</p><p class="stat-v" id="dc-weeks">—</p></div>
    <div class="stat"><p class="stat-k" data-i18n="Business days">Business days</p><p class="stat-v" id="dc-biz">—</p></div>
    <div class="stat"><p class="stat-k" data-i18n="Months and days">Months and days</p><p class="stat-v" id="dc-md" style="font-size:1.05rem">—</p></div>
  </div>
</div>

<div class="panel">
  <p class="panel-title" data-i18n="Add or subtract time">Add or subtract time</p>
  <div class="grid3">
    <div class="field">
      <label for="dc-base" data-i18n="Start date">Start date</label>
      <input type="date" id="dc-base" class="input">
    </div>
    <div class="field">
      <label for="dc-amount" data-i18n="Amount">Amount</label>
      <input type="number" id="dc-amount" class="input mono" value="30" min="0" step="1">
    </div>
    <div class="field">
      <label for="dc-unit" data-i18n="Unit">Unit</label>
      <select id="dc-unit" class="select">
        <option value="days" data-i18n="Days">Days</option>
        <option value="weeks" data-i18n="Weeks">Weeks</option>
        <option value="months" data-i18n="Months">Months</option>
        <option value="years" data-i18n="Years">Years</option>
        <option value="business" data-i18n="Business days">Business days</option>
      </select>
    </div>
    <div class="field">
      <label for="dc-dir" data-i18n="Direction">Direction</label>
      <select id="dc-dir" class="select">
        <option value="add" data-i18n="Add">Add</option>
        <option value="sub" data-i18n="Subtract">Subtract</option>
      </select>
    </div>
  </div>
  <p class="result-big mt2" id="dc-result">—</p>
  <p class="result-sub" id="dc-weekday"></p>
</div>
"""

DATE_CALCULATOR = {
    "slug": "date-calculator",
    "file": "tools/date-calculator.html",
    "url": "/tools/date-calculator.html",
    "group": "calc",
    "icon": "calendar",
    "name": ("Date Calculator", "날짜 계산기"),
    "card_desc": ("Days between dates and add or subtract days.",
                  "날짜 차이 계산, 날짜 더하기·빼기."),
    "title": ("Date Calculator — Days Between Dates & Date Math",
              "날짜 계산기 — 날짜 차이·더하기·빼기"),
    "desc": ("Find the number of days between two dates, count business days, and add or subtract "
             "days, weeks, months or years from a date.",
             "두 날짜 사이의 일수와 영업일을 계산하고, 특정 날짜에 일·주·월·년을 더하거나 "
             "뺍니다."),
    "scripts": ["assets/tools/date-calculator.js"],
    "related": ["age-calculator", "percentage-calculator", "unit-converter"],
    "i18n": {
        "Days between two dates": "두 날짜 사이 일수",
        "Start date": "시작 날짜",
        "End date": "종료 날짜",
        "Include the end date (count both days)": "종료일 포함 (양 끝 모두 계산)",
        "Days": "일",
        "Weeks": "주",
        "Business days": "영업일",
        "Months and days": "개월·일",
        "Add or subtract time": "날짜 더하기·빼기",
        "Amount": "값",
        "Unit": "단위",
        "Months": "개월",
        "Years": "년",
        "Direction": "방향",
        "Add": "더하기",
        "Subtract": "빼기",
        "Pick a start and end date.": "시작일과 종료일을 선택하세요.",
        "Pick a start date.": "시작 날짜를 선택하세요.",
        "Business days are Monday to Friday; holidays are not excluded.":
            "영업일은 월요일부터 금요일까지이며 공휴일은 제외하지 않습니다.",
    },
    "body": body(
        "Date Calculator",
        "Count the days between two dates — with business days and a months-and-days breakdown — or "
        "add and subtract days, weeks, months and years from any date.",
        _DATE_INNER,
        [
            "Dates are compared as calendar dates in your own time zone, so daylight-saving changes "
            "never add or remove an hour. Tick “Include the end date” when you need to count both "
            "the first and the last day, as you would for a hotel stay.",
            "Business days are Monday to Friday only; public holidays are not excluded. Adding "
            "months keeps the day of the month where possible and falls back to the last day of the "
            "month when it does not exist (31 January plus one month is 28 or 29 February).",
        ],
    ),
}


# -------------------------------------------------------- age calculator ----

_AGE_INNER = """
<div class="panel">
  <div class="grid2">
    <div class="field">
      <label for="ac-dob" data-i18n="Date of birth">Date of birth</label>
      <input type="date" id="ac-dob" class="input">
    </div>
    <div class="field">
      <label for="ac-on" data-i18n="Age at date">Age at date</label>
      <input type="date" id="ac-on" class="input">
    </div>
  </div>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="Exact age">Exact age</p>
  <p class="result-big" id="ac-age">—</p>
  <p class="result-sub" id="ac-born"></p>
</div>

<div class="stats mt2">
  <div class="stat"><p class="stat-k" data-i18n="Total months">Total months</p><p class="stat-v" id="ac-months">—</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Total weeks">Total weeks</p><p class="stat-v" id="ac-weeks">—</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Total days">Total days</p><p class="stat-v" id="ac-days">—</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Total hours">Total hours</p><p class="stat-v" id="ac-hours">—</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Next birthday">Next birthday</p><p class="stat-v" id="ac-next" style="font-size:1.05rem">—</p></div>
  <div class="stat"><p class="stat-k" data-i18n="Days until next birthday">Days until next birthday</p><p class="stat-v" id="ac-until">—</p></div>
</div>

<div class="panel mt2">
  <p class="panel-title" data-i18n="Fun facts">Fun facts</p>
  <ul id="ac-facts" class="mt0" style="margin:0;padding-left:20px;color:var(--ink-2)"></ul>
</div>
"""

AGE_CALCULATOR = {
    "slug": "age-calculator",
    "file": "tools/age-calculator.html",
    "url": "/tools/age-calculator.html",
    "group": "calc",
    "icon": "cake",
    "name": ("Age Calculator", "나이 계산기"),
    "card_desc": ("Exact age in years, months and days, plus next birthday.",
                  "만 나이와 다음 생일까지 남은 날짜를 계산합니다."),
    "title": ("Age Calculator — Exact Age in Years, Months & Days",
              "나이 계산기 — 만 나이와 다음 생일"),
    "desc": ("Calculate exact age in years, months and days, total days lived and the days until "
             "your next birthday.",
             "만 나이를 년·월·일로 정확히 계산하고, 살아온 총 일수와 다음 생일까지 남은 "
             "날짜를 보여줍니다."),
    "scripts": ["assets/tools/age-calculator.js"],
    "related": ["date-calculator", "percentage-calculator", "unit-converter"],
    "i18n": {
        "Date of birth": "생년월일",
        "Age at date": "기준 날짜",
        "Exact age": "만 나이",
        "Total months": "총 개월",
        "Total weeks": "총 주",
        "Total days": "총 일수",
        "Total hours": "총 시간",
        "Next birthday": "다음 생일",
        "Days until next birthday": "생일까지 남은 날",
        "Fun facts": "재미있는 사실",
        "You were born on a {d}": "당신은 {d}에 태어났습니다",
        "Star sign: {s}": "별자리: {s}",
        "Capricorn": "염소자리", "Aquarius": "물병자리", "Pisces": "물고기자리", "Aries": "양자리",
        "Taurus": "황소자리", "Gemini": "쌍둥이자리", "Cancer": "게자리", "Leo": "사자자리",
        "Virgo": "처녀자리", "Libra": "천칭자리", "Scorpio": "전갈자리", "Sagittarius": "사수자리",
        "Monday": "월요일", "Tuesday": "화요일", "Wednesday": "수요일", "Thursday": "목요일",
        "Friday": "금요일", "Saturday": "토요일", "Sunday": "일요일",
        "years": "년",
        "months": "개월",
        "days": "일",
        "Pick a date of birth.": "생년월일을 선택하세요.",
        "The date of birth is in the future.": "생년월일이 미래입니다.",
    },
    "body": body(
        "Age Calculator",
        "Work out an exact age in years, months and days, see how many days you have lived, and "
        "find out when the next birthday falls.",
        _AGE_INNER,
        [
            "The result counts complete years first, then complete months, then the remaining days, "
            "which is the same way age is written on official forms. The “age at date” field lets "
            "you calculate an age at any point in the past or future.",
            "The next birthday is calculated from the date of birth and today, with 29 February "
            "handled correctly in non-leap years. All maths is done on calendar dates, so time "
            "zones and daylight saving cannot shift the result by a day.",
        ],
    ),
}


# ------------------------------------------------------ color converter ----

_COLOR_INNER = """
<div class="grid2">
  <div>
    <input type="color" id="co-picker" class="color-big" value="#2f4ed8"
      aria-label="Color picker" data-i18n-aria-label="Color picker">
    <div class="grid2 mt2">
      <div class="field">
        <label for="co-hex" data-i18n="HEX">HEX</label>
        <div class="row">
          <input type="text" id="co-hex" class="input mono" value="#2F4ED8" spellcheck="false" maxlength="9">
          <button type="button" class="btn sm" data-copy="hex" data-i18n="Copy">Copy</button>
        </div>
      </div>
      <div class="field">
        <label for="co-rgb" data-i18n="RGB">RGB</label>
        <div class="row">
          <input type="text" id="co-rgb" class="input mono" readonly>
          <button type="button" class="btn sm" data-copy="rgb" data-i18n="Copy">Copy</button>
        </div>
      </div>
      <div class="field">
        <label for="co-hsl" data-i18n="HSL">HSL</label>
        <div class="row">
          <input type="text" id="co-hsl" class="input mono" readonly>
          <button type="button" class="btn sm" data-copy="hsl" data-i18n="Copy">Copy</button>
        </div>
      </div>
      <div class="field">
        <label for="co-cmyk" data-i18n="CMYK">CMYK</label>
        <div class="row">
          <input type="text" id="co-cmyk" class="input mono" readonly>
          <button type="button" class="btn sm" data-copy="cmyk" data-i18n="Copy">Copy</button>
        </div>
      </div>
    </div>
    <div class="grid3 mt2">
      <div class="field">
        <label for="co-r" data-i18n="Red">Red</label>
        <input type="number" id="co-r" class="input mono" min="0" max="255" step="1">
      </div>
      <div class="field">
        <label for="co-g" data-i18n="Green">Green</label>
        <input type="number" id="co-g" class="input mono" min="0" max="255" step="1">
      </div>
      <div class="field">
        <label for="co-b" data-i18n="Blue">Blue</label>
        <input type="number" id="co-b" class="input mono" min="0" max="255" step="1">
      </div>
    </div>
  </div>

  <div>
    <div class="panel">
      <p class="panel-title" data-i18n="Tints and shades">Tints and shades</p>
      <div class="swatches" id="co-shades"></div>
    </div>
    <div class="panel mt2">
      <p class="panel-title" data-i18n="Harmony">Harmony</p>
      <div class="swatches" id="co-harmony"></div>
    </div>
    <div class="panel mt2">
      <p class="panel-title" data-i18n="Contrast">Contrast</p>
      <div class="tbl-wrap">
        <table class="tbl">
          <tbody>
            <tr><th data-i18n="Against white">Against white</th><td id="co-cw" class="num"></td></tr>
            <tr><th data-i18n="Against black">Against black</th><td id="co-cb" class="num"></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
"""

COLOR_CONVERTER = {
    "slug": "color-converter",
    "file": "tools/color-converter.html",
    "url": "/tools/color-converter.html",
    "group": "calc",
    "icon": "palette",
    "name": ("Color Converter", "색상 변환기"),
    "card_desc": ("Pick a color and convert between HEX, RGB and HSL.",
                  "색을 고르고 HEX·RGB·HSL로 변환합니다."),
    "title": ("Color Converter — HEX to RGB, HSL & Color Picker",
              "색상 변환기 — HEX·RGB·HSL 변환"),
    "desc": ("Pick a color or type a hex code and convert between HEX, RGB, HSL and CMYK, with "
             "tints, shades and contrast checks.",
             "색을 고르거나 헥스 코드를 입력하면 HEX·RGB·HSL·CMYK로 변환하고, 밝기 단계와 "
             "대비율까지 보여줍니다."),
    "scripts": ["assets/tools/color-converter.js"],
    "related": ["qr-code", "image-converter", "unit-converter"],
    "i18n": {
        "Color picker": "색상 선택",
        "HEX": "HEX",
        "RGB": "RGB",
        "HSL": "HSL",
        "CMYK": "CMYK",
        "Red": "빨강",
        "Green": "초록",
        "Blue": "파랑",
        "Tints and shades": "밝기 단계",
        "Harmony": "배색",
        "Complementary": "보색",
        "Analogous": "유사색",
        "Triadic": "삼각 배색",
        "Contrast": "대비",
        "Against white": "흰색 대비",
        "Against black": "검은색 대비",
        "Pass": "통과",
        "Fail": "미달",
        "That is not a valid color.": "올바른 색상 값이 아닙니다.",
        "Pick a color to see tints and harmony.": "색을 선택하면 밝기 단계와 배색이 표시됩니다.",
    },
    "body": body(
        "Color Converter",
        "Pick a color or type a hex code to get RGB, HSL and CMYK values, plus tints, shades, "
        "harmonious palettes and WCAG contrast ratios.",
        _COLOR_INNER,
        [
            "Type a hex code (with or without “#”, three or six digits) or drag the picker: every "
            "format updates together. RGB sliders are useful when a design tool gives you 0–255 "
            "values, while HSL makes it easier to lighten or darken a colour predictably.",
            "The contrast table follows the WCAG formula: 4.5:1 or higher passes AA for normal text, "
            "7:1 passes AAA. The harmony rows show the complementary colour, two neighbours on the "
            "colour wheel, and a balanced three-colour set for building a palette.",
        ],
    ),
}

CALC_PAGES = [UNIT_CONVERTER, PERCENTAGE_CALCULATOR, DATE_CALCULATOR, AGE_CALCULATOR, COLOR_CONVERTER]
