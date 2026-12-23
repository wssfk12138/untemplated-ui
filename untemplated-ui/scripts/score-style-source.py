"""Source-only style triage with heuristic aesthetics and ergonomics signals.
Never awards rendered-style or usability passes on its own.

Usage:
  python score-style-source.py --html page.html --checks checks.json
  python score-style-source.py --html page.html --check-aesthetics
  python score-style-source.py --html page.html --css styles.css --check-aesthetics
  python score-style-source.py --css styles.css --check-aesthetics
  python score-style-source.py --html page.html --checks checks.json --check-aesthetics
"""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re


class StylesAndText(HTMLParser):
    _VOID_TAGS = {
        "area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr",
    }

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_style = False
        self.in_script = False
        self.in_heading = 0
        self.in_svg = 0
        self.in_code = 0
        self.html_lang = ""
        self.has_hidden_attr = False
        self.chunks = []
        self.style_blocks = []
        self.inline_styles = []
        self._dark_stack = []
        self.text_chunks = []
        self.prose_chunks = []
        self.heading_chunks = []

    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        if t == "style":
            self.in_style = True
        elif t == "script":
            self.in_script = True
        elif t == "svg":
            self.in_svg += 1
        elif t in {"code", "pre", "kbd", "samp"}:
            self.in_code += 1
        elif t in {"title", "h1", "h2", "h3"}:
            self.in_heading += 1
        tag_dark = False
        inline_val = None
        for name, value in attrs:
            n = name.lower()
            if t == "html" and n == "lang" and value:
                self.html_lang = value.strip().lower()
            elif n == "hidden":
                self.has_hidden_attr = True
            elif n == "style" and value:
                inline_val = value
            elif n == "class" and value and re.search(r"\b(?:dark|theme-dark)\b", value, re.I):
                tag_dark = True
            elif n == "data-theme" and value and value.strip().lower() == "dark":
                tag_dark = True
        in_dark = (self._dark_stack[-1] if self._dark_stack else False) or tag_dark
        if t not in self._VOID_TAGS:
            self._dark_stack.append(in_dark)
        if inline_val is not None:
            self.chunks.append(inline_val)
            self.inline_styles.append((inline_val, in_dark))

    def handle_endtag(self, tag):
        t = tag.lower()
        if t == "style":
            self.in_style = False
        elif t == "script":
            self.in_script = False
        elif t == "svg" and self.in_svg > 0:
            self.in_svg -= 1
        elif t in {"code", "pre", "kbd", "samp"} and self.in_code > 0:
            self.in_code -= 1
        elif t in {"title", "h1", "h2", "h3"} and self.in_heading > 0:
            self.in_heading -= 1
        if t not in self._VOID_TAGS and self._dark_stack:
            self._dark_stack.pop()

    def handle_data(self, data):
        if self.in_style:
            self.chunks.append(data)
            self.style_blocks.append(data)
        elif not self.in_script and data.strip():
            s = data.strip()
            self.text_chunks.append(s)
            if self.in_svg == 0 and self.in_code == 0:
                self.prose_chunks.append(s)
            if self.in_heading > 0:
                self.heading_chunks.append(s)


def _extract_px_values(values):
    px_list = []
    for val in values:
        for num, unit in re.findall(r"(?<![\w.])(\d+(?:\.\d+)?|\.\d+)\s*(px|rem)\b", val.lower()):
            f = float(num)
            px_list.append(f * 16.0 if unit == "rem" else f)
    return sorted(set(round(v, 2) for v in px_list if v > 0))


def _collapse_clamp_tokens(val):
    """Collapse each CSS clamp(...) expression to its single target/max px or rem bound."""
    out = []
    i = 0
    low = val.lower()
    n = len(val)
    while i < n:
        if low.startswith("clamp(", i) and (i == 0 or not (low[i - 1].isalnum() or low[i - 1] in "_-")):
            depth = 1
            j = i + 6
            while j < n and depth > 0:
                if val[j] == "(":
                    depth += 1
                elif val[j] == ")":
                    depth -= 1
                j += 1
            inner = val[i + 6 : j - 1 if depth == 0 else j]
            matches = re.findall(r"(?<![\w.])(?:\d+(?:\.\d+)?|\.\d+)\s*(?:px|rem)\b", inner, re.I)
            out.append(matches[-1] if matches else val[i:j])
            i = j
        else:
            out.append(val[i])
            i += 1
    return "".join(out)


_FONT_VAR_RE = re.compile(
    r"^--(?:fs|font-size|type-size)(?:-[\w-]+)?$|"
    r"^--text-(?:xs|sm|md|base|lg|xl|[2-9]xl|display|hero|title|h[1-6]|body|caption|micro|label|size(?:-[\w-]+)?)$",
    re.I,
)
_NUMERIC_RATIO_RE = re.compile(
    r"(?<![/\d])(?!19\d\d\s*/|20\d\d\s*/)\d{1,3}\s*/\s*(?!19\d\d\b|20\d\d\b)\d{1,3}(?![/\d])"
)
_MONO_FAMILY_RE = re.compile(
    r"\b(?:ui-monospace|monospace|jetbrains\s+mono|sf\s*mono|sfmono-regular|cascadia\s+mono|consolas|menlo)\b",
    re.I,
)
_PROPORTIONAL_FAMILY_RE = re.compile(
    r"\b(?:sans-serif|serif|system-ui|-apple-system|blinkmacsystemfont|inter|geist|helvetica|arial|roboto|pingfang|yahei|songti|georgia|segoe\s+ui)\b",
    re.I,
)


def _split_top_level_commas(expr):
    parts = []
    cur = []
    depth = 0
    for ch in expr:
        if ch == "(":
            depth += 1
        elif ch == ")" and depth > 0:
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append("".join(cur))
            cur = []
            continue
        cur.append(ch)
    parts.append("".join(cur))
    return parts


def _eval_simple_calc_px(inner):
    if re.search(r"(?<![a-z])(?:vw|vh|vmin|vmax|svw|dvw|lvw|svh|dvh|lvh|cqw|cqi|cqh|em|ch|ex)\b|%|[\*/]", inner, re.I):
        return None
    if not re.fullmatch(r"[\s+\-0-9.pxremPXREM]+", inner):
        return None
    tokens = re.findall(r"([+-]?)\s*((?:\d+(?:\.\d+)?|\.\d+))\s*(px|rem)", inner, re.I)
    if not tokens:
        return None
    leftover = re.sub(r"[+-]?\s*(?:\d+(?:\.\d+)?|\.\d+)\s*(?:px|rem)", "", inner, flags=re.I).strip()
    if leftover:
        return None
    total = 0.0
    for sign, num, unit in tokens:
        val = float(num) * (16.0 if unit.lower() == "rem" else 1.0)
        total += -val if sign == "-" else val
    return round(total, 2) if total > 0 else None


def _normalize_font_size_expr(val):
    """Strip fluid clamp() preferred expression and evaluate simple px/rem calc() sums."""
    out = []
    i = 0
    low = val.lower()
    n = len(val)
    while i < n:
        is_word_edge = i == 0 or not (low[i - 1].isalnum() or low[i - 1] in "_-")
        if is_word_edge and low.startswith("clamp(", i):
            depth = 1
            j = i + 6
            while j < n and depth > 0:
                if val[j] == "(":
                    depth += 1
                elif val[j] == ")":
                    depth -= 1
                j += 1
            inner = val[i + 6 : j - 1 if depth == 0 else j]
            args = _split_top_level_commas(inner)
            if len(args) == 3:
                min_n = _normalize_font_size_expr(args[0])
                max_n = _normalize_font_size_expr(args[2])
                out.append(f"{min_n} {max_n}")
            else:
                out.append(val[i:j])
            i = j
        elif is_word_edge and low.startswith("calc(", i):
            depth = 1
            j = i + 5
            while j < n and depth > 0:
                if val[j] == "(":
                    depth += 1
                elif val[j] == ")":
                    depth -= 1
                j += 1
            inner = val[i + 5 : j - 1 if depth == 0 else j]
            evaluated = _eval_simple_calc_px(inner)
            if evaluated is not None:
                out.append(f"{evaluated}px")
            i = j
        else:
            out.append(val[i])
            i += 1
    return " ".join(part for part in ("".join(out),) if part)


def _extract_min_font_px(values):
    return _extract_px_values([_normalize_font_size_expr(v) for v in values])


def _extract_type_tier_px(values):
    return _extract_px_values([_normalize_font_size_expr(_collapse_clamp_tokens(v)) for v in values])


def _is_dark_selector(header):
    return bool(
        re.search(
            r"@media\s*\([^)]*prefers-color-scheme\s*:\s*dark[^)]*\)"
            r"|\.dark\b|\.theme-dark\b|\[data-theme\s*=\s*['\"]?dark['\"]?\]",
            header,
            re.I,
        )
    )


def _body_has_dark_surface(body):
    for _, val in re.findall(
        r"(?<![\w-])(--[\w-]*(?:bg|surface)[\w-]*|background(?:-color)?)\s*:\s*([^;{}]+)",
        body,
        re.I,
    ):
        v = val.strip().lower()
        if re.search(r"#(?:[012][0-9a-f][0-9a-f]{4}|[012][0-9a-f]{2})\b|\bblack\b", v):
            return True
        for r_s, g_s, b_s in re.findall(r"rgba?\s*\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})", v):
            if (int(r_s) + int(g_s) + int(b_s)) / 3.0 < 70.0:
                return True
    return False


def _extract_rule_blocks(css):
    """Extract (header, body, is_dark_context) across CSS rule blocks."""
    blocks = []
    stack = []
    buf = []
    i = 0
    n = len(css)
    while i < n:
        ch = css[i]
        if ch in ("'", '"'):
            quote = ch
            buf.append(ch)
            i += 1
            while i < n:
                buf.append(css[i])
                if css[i] == "\\" and i + 1 < n:
                    i += 1
                    buf.append(css[i])
                    i += 1
                    continue
                if css[i] == quote:
                    i += 1
                    break
                i += 1
            continue
        if ch == "{":
            header = "".join(buf).strip()
            buf = []
            parent_dark = stack[-1][1] if stack else False
            stack.append((header, parent_dark or _is_dark_selector(header)))
            i += 1
        elif ch == "}":
            body = "".join(buf)
            buf = []
            header, in_dark = stack[-1] if stack else ("", False)
            if stack:
                stack.pop()
            blocks.append((header, body, in_dark or _body_has_dark_surface(body)))
            i += 1
        else:
            buf.append(ch)
            i += 1
    if buf:
        rem = "".join(buf)
        if rem.strip():
            blocks.append(("", rem, _body_has_dark_surface(rem)))
    return blocks


def _extract_scoped_shadows(sheet_css, inline_styles=None):
    """Extract (shadow_value, is_dark_context) from stylesheet rules and inline styles."""
    results = []
    shadow_re = re.compile(r"(?<![\w-])(--[\w-]*shadow[\w-]*|box-shadow)\s*:\s*([^;{}]+)", re.I)
    for _, body, is_dark in _extract_rule_blocks(sheet_css):
        for _, val in shadow_re.findall(body):
            results.append((val.strip(), is_dark))
    for raw_inline, elem_dark in (inline_styles or []):
        clean_inline = re.sub(r"/\*.*?\*/", "", raw_inline, flags=re.S)
        dark_ctx = elem_dark or _body_has_dark_surface(clean_inline)
        for _, val in shadow_re.findall(clean_inline):
            results.append((val.strip(), dark_ctx))
    return results


def _dark_shadow_alphas(shadow_val):
    """Extract alpha values (0..1) of dark shadow colors, ignoring bright/white highlights."""
    alphas = []
    s = shadow_val.lower()
    for r_s, g_s, b_s, a_s in re.findall(
        r"rgba?\s*\(\s*(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*(?:,\s*|/\s*)(0?\.\d+|1(?:\.0+)?|\d{1,3}%)\s*\)",
        s,
    ):
        if (int(r_s) + int(g_s) + int(b_s)) / 3.0 > 128.0:
            continue
        alpha = float(a_s[:-1]) / 100.0 if a_s.endswith("%") else float(a_s)
        alphas.append(alpha)
    return alphas


def _hidden_guard_scope(rule_blocks):
    """Return 'global', 'scoped', or None for [hidden] { display: none !important; } guards."""
    global_targets = {"[hidden]", "*[hidden]", ":where([hidden])", ":is([hidden])"}
    scoped_found = False
    for header, body, _ in rule_blocks:
        if not header:
            continue
        if not re.search(r"\bdisplay\s*:\s*none\s*!important\b", body, re.I):
            continue
        for raw_sel in header.split(","):
            sel = raw_sel.strip().lower()
            if not sel:
                continue
            compact = re.sub(r"\s+", "", sel)
            if compact in global_targets:
                return "global"
            if re.search(r"(?:[\s>+~])(?:\*)?\[hidden\]$", sel):
                scoped_found = True
    return "scoped" if scoped_found else None


def _has_global_hidden_guard(rule_blocks):
    return _hidden_guard_scope(rule_blocks) == "global"


def audit_aesthetics(
    css,
    properties,
    variables,
    visible_text,
    has_hidden_attr=False,
    sheet_css=None,
    inline_styles=None,
    heading_text="",
    oversized_data_uris=None,
    prose_chunks=None,
    html_lang="",
):
    findings = []
    passed = []
    effective_sheet = css if sheet_css is None else sheet_css
    rule_blocks = _extract_rule_blocks(effective_sheet)

    # 1. Background declaration inventory (not rendered elevation or OKLCH evaluation)
    non_color_len_re = re.compile(r"^\s*-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%|vw|vh|dvh|svh)\s*$", re.I)
    bg_values = (
        properties.get("background-color", [])
        + properties.get("background", [])
        + [
            v
            for k, vals in variables.items()
            if re.search(r"(?:bg|surface|canvas|paper|panel|card|sheet|elevated)", k, re.I)
            for v in vals
            if not non_color_len_re.match(v)
        ]
    )
    distinct_bgs = {re.sub(r"\s+", "", v.lower()) for v in bg_values if not v.lower().startswith("url(")}
    if len(distinct_bgs) >= 3:
        passed.append("surface-elevation: >=3 distinct background/surface tokens detected")
    elif len(distinct_bgs) == 2:
        passed.append("surface-elevation: 2 distinct background/surface tokens detected (flat archival or minimal surface hierarchy)")
    else:
        findings.append({
            "rule": "surface-elevation",
            "tier": "Finish",
            "message": f"Only {len(distinct_bgs)} distinct background surface value(s) found. Consider separating canvas and content surfaces when hierarchy needs visual grounding.",
        })

    # 2. Border & shadow softness (Gestalt proximity & soft border check)
    border_vals = (
        properties.get("border", [])
        + properties.get("border-color", [])
        + [v for k, vals in variables.items() if "border" in k.lower() for v in vals]
    )
    harsh_borders = [
        v for v in border_vals
        if re.search(r"#(000000|000|333333|333|cccccc|ccc)\b|\bblack\b", v.lower())
    ]
    soft_borders = [
        v for v in border_vals
        if "rgba(" in v.lower() or "hsla(" in v.lower() or "color-mix(" in v.lower()
    ]
    if harsh_borders and not soft_borders:
        findings.append({
            "rule": "border-softness",
            "tier": "Reflex",
            "message": "Harsh solid border colors (#000/#333/#ccc) detected without soft alpha borders. Prefer Gestalt spacing/surface contrast or 1px solid rgba(15,23,42,0.06).",
            "samples": harsh_borders[:3],
        })
    elif border_vals:
        passed.append("border-softness: no unmitigated harsh solid borders detected")

    shadow_vals = properties.get("box-shadow", []) + [
        v for k, vals in variables.items() if "shadow" in k.lower() for v in vals
    ]
    scoped_shadows = _extract_scoped_shadows(effective_sheet, inline_styles=inline_styles)
    if not scoped_shadows and shadow_vals:
        scoped_shadows = [(v, False) for v in shadow_vals]
    heavy_shadows = []
    for s, is_dark in scoped_shadows:
        threshold = 0.65 if is_dark else 0.28
        for val in _dark_shadow_alphas(s):
            if (val > threshold) if is_dark else (val >= threshold):
                heavy_shadows.append(s)
                break
    if heavy_shadows:
        findings.append({
            "rule": "shadow-softness",
            "tier": "Reflex",
            "message": "High-opacity heavy box-shadow (>=0.28 alpha in light mode, >0.65 in dark mode) detected. Prefer layered low-opacity diffuse shadows (alpha 0.03-0.08).",
            "samples": heavy_shadows[:3],
        })
    elif shadow_vals:
        passed.append("shadow-softness: box-shadow values use restrained opacity")

    # 3. Concentric border radius variety
    radii_px = _extract_px_values(
        properties.get("border-radius", [])
        + [v for k, vals in variables.items() if "radius" in k.lower() for v in vals]
    )
    if len(radii_px) >= 2:
        passed.append(f"concentric-radii-scale: multiple radius steps detected ({radii_px})")
    elif len(radii_px) == 1:
        passed.append(f"concentric-radii-scale: single consistent radius ({radii_px[0]}px); verify nested corners in browser if applicable")

    # 4. Heuristic spacing multiplier hierarchy (>= 1.5x)
    spacing_px = _extract_px_values(
        properties.get("padding", [])
        + properties.get("padding-top", [])
        + properties.get("padding-right", [])
        + properties.get("padding-bottom", [])
        + properties.get("padding-left", [])
        + properties.get("padding-inline", [])
        + properties.get("padding-inline-start", [])
        + properties.get("padding-inline-end", [])
        + properties.get("padding-block", [])
        + properties.get("padding-block-start", [])
        + properties.get("padding-block-end", [])
        + properties.get("gap", [])
        + properties.get("row-gap", [])
        + properties.get("column-gap", [])
    )
    if len(spacing_px) >= 2 and (max(spacing_px) / min(spacing_px) >= 1.5):
        passed.append(f"spacing-hierarchy: proportional spacing steps detected ({spacing_px})")
    elif spacing_px:
        findings.append({
            "rule": "spacing-hierarchy",
            "tier": "Reflex",
            "message": f"Spacing values ({spacing_px}) lack a >=1.5x hierarchy between macro container padding/gaps and micro element gaps.",
        })

    # 5. Heuristic typography scale, sub-minimum (<11px) floor & Visual Entropy check
    explicit_fs_px = _extract_min_font_px(
        properties.get("font-size", [])
        + [
            v
            for k, vals in variables.items()
            if _FONT_VAR_RE.match(k)
            for v in vals
        ]
    )
    sub_min_px = [v for v in explicit_fs_px if 0 < v < 11.0]
    if sub_min_px:
        findings.append({
            "rule": "sub-minimum-font-size",
            "tier": "Floor",
            "message": f"Sub-minimum font-size declaration(s) <11px detected ({sub_min_px}px). Check the rendered role and zoom. For small labels try 12px or larger and reflow if needed.",
            "samples": sub_min_px[:5],
        })
    font_sizes_px = _extract_type_tier_px(
        properties.get("font-size", [])
        + [
            v
            for k, vals in variables.items()
            if _FONT_VAR_RE.match(k)
            for v in vals
        ]
    )
    if len(font_sizes_px) >= 2:
        spread = max(font_sizes_px) / min(font_sizes_px)
        if spread < 1.25:
            findings.append({
                "rule": "weber-type-scale",
                "tier": "Reflex",
                "message": f"Font sizes ({font_sizes_px}) have a total spread of {spread:.2f}x (<1.25x design heuristic; not a psychophysical threshold). Check hierarchy in context, including weight, alignment and spacing.",
            })
        else:
            passed.append(f"weber-type-scale: font size spread is {spread:.2f}x ({font_sizes_px})")
        if len(font_sizes_px) > 6:
            findings.append({
                "rule": "visual-entropy-type-sizes",
                "tier": "Finish",
                "message": f"{len(font_sizes_px)} distinct font sizes declared ({font_sizes_px}). Review adjacent roles in each rendered viewport. Keep intentional display, reading and data scales. Each fluid clamp() counts once.",
            })

    # 6. Tabular numerals for dynamic numbers / metrics
    has_numeric_ui = bool(
        re.search(
            r"[¥$€]\s*\d|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\b|\btoken\b|\b\d{1,2}:\d{2}(?::\d{2})?\b|\b\d+(?:\.\d+)?\s*(?:ms|kb|mb|gb)\b",
            visible_text,
            re.I,
        )
        or _NUMERIC_RATIO_RE.search(visible_text)
    )
    ff_vals = properties.get("font-family", []) + properties.get("font", [])
    mono_only_font = bool(ff_vals) and all(
        _MONO_FAMILY_RE.search(v) and not _PROPORTIONAL_FAMILY_RE.search(v)
        for v in ff_vals
    )
    has_tabular_nums = bool(
        re.search(r"tabular-nums|['\"]tnum['\"]", css, re.I) or mono_only_font
    )
    if has_numeric_ui and not has_tabular_nums:
        findings.append({
            "rule": "tabular-nums",
            "tier": "Finish",
            "message": "Numeric metrics/currency/percentages/timers detected in markup without `font-variant-numeric: tabular-nums`. Add `tabular-nums` to prevent layout jitter and align digits.",
        })
    elif has_tabular_nums:
        passed.append("tabular-nums: tabular numeral alignment declared")

    # 7. Anti-slop cliché signals & craft anti-patterns
    cliche_hits = sorted(set(re.findall(r"(?:夜航|拾光|拾刻|拾集|拾法|隐笺|隐页|素笺|暖笺)", heading_text or "")))
    if cliche_hits:
        findings.append({
            "rule": "second-order-cliche-naming",
            "tier": "Reflex",
            "message": f"High-collision AI literary title/theme cliché detected ({', '.join(cliche_hits)}). Unless explicitly requested by the user, replace with direct domain-specific naming.",
            "samples": cliche_hits,
        })
    if re.search(r"background-clip\s*:\s*text", css, re.I):
        findings.append({
            "rule": "cliche-gradient-text",
            "tier": "Reflex",
            "message": "`background-clip: text` gradient headline detected. Avoid generic AI gradient text unless explicitly requested.",
        })
    if re.search(r"background(?:-color)?\s*:\s*#(ff0000|00ff00|f00|0f0)\b", css, re.I):
        findings.append({
            "rule": "harsh-status-fill",
            "tier": "Reflex",
            "message": "Check saturated red or green fills against their intended area, text contrast and non-color signals. Preserve meaningful branding and verified status cues.",
        })
    if re.search(r"transition(?:-property)?\s*:\s*all\b", css, re.I):
        findings.append({
            "rule": "transition-all-anti-pattern",
            "tier": "Reflex",
            "message": "`transition: all` detected. Transition only explicit properties (`transform`, `opacity`, `background-color`, `border-color`, `color`) to avoid unintended layout shifts.",
        })
    if re.search(r"\b100vh\b", css, re.I) and not re.search(r"\b100[ds]vh\b", css, re.I):
        findings.append({
            "rule": "viewport-100vh-caution",
            "tier": "Floor",
            "message": "`100vh` declared without `100dvh`/`100svh`. On mobile browsers and WebViews, dynamic toolbars or keyboards can clip bottom actions.",
        })
    if has_hidden_attr and re.search(r"\bdisplay\s*:\s*(?:inline-)?(?:flex|grid)\b", css, re.I):
        hidden_guard = _hidden_guard_scope(rule_blocks)
        if hidden_guard is None:
            findings.append({
                "rule": "hidden-display-override",
                "tier": "Floor",
                "message": "HTML `hidden` attribute used alongside `display: flex/grid` without `[hidden] { display: none !important; }`. Author `display` declarations override UA `[hidden]` and expose hidden panels.",
            })
        elif hidden_guard == "scoped":
            passed.append("hidden-display-override: scoped `[hidden] { display: none !important; }` guard detected (verify out-of-scope panels in browser if applicable)")
    if oversized_data_uris:
        findings.append({
            "rule": "oversized-inline-data-uri",
            "tier": "Reflex",
            "message": "Oversized inline Base64 data URI (>100KB) detected. Synthesize simulated audio/media at runtime (e.g. Web Audio API, Canvas or SVG) instead of embedding megabyte-scale WAV/MP4/bitmap payloads inside standalone HTML.",
            "samples": oversized_data_uris[:3],
        })
    mark_rule_blocks = re.findall(
        r"(?:^|[},;\s])((?:mark|\.(?:mark|highlight|annotation|inline-tag))[^{]*)\{([^}]*)\}",
        css,
        re.I | re.S,
    )
    for sel, body in mark_rule_blocks:
        has_box = bool(re.search(r"\b(?:border(?:-[a-z-]+)?|border-radius|padding)\s*:", body, re.I))
        has_clone = bool(re.search(r"(?:-webkit-)?box-decoration-break\s*:\s*clone\b", body, re.I))
        if has_box and not has_clone:
            findings.append({
                "rule": "multiline-mark-box-break",
                "tier": "Finish",
                "message": f"Inline highlight/mark rule `{sel.strip()}` declares border/radius/padding without `box-decoration-break: clone`. Add `box-decoration-break: clone` so wrapped annotations render complete borders on every line.",
            })
            break

    # 8. High-confidence decorative eyebrow/kicker classes & fake archive/figure numbers
    chrome_samples = []
    for header, body, _ in rule_blocks:
        if not header:
            continue
        has_upper = bool(re.search(r"text-transform\s*:\s*uppercase\b", body, re.I))
        for cls in re.findall(r"\.([a-zA-Z_][\w-]*)", header):
            low_cls = cls.lower()
            if low_cls.startswith("no-"):
                continue
            if re.fullmatch(r"(?:[a-z0-9_-]+-)?(?:eyebrow|kicker)(?:-[a-z0-9_-]+)?", low_cls):
                chrome_samples.append(f".{cls}")
            elif has_upper and re.fullmatch(r"(?:[a-z0-9_-]+-)?overline(?:-[a-z0-9_-]+)?", low_cls):
                chrome_samples.append(f".{cls}")
    is_zh_context = (html_lang or "").startswith("zh") or bool(re.search(r"[\u4e00-\u9fff]", visible_text or ""))
    tech_whitelist = {
        "HTML", "CSS", "JSON", "YAML", "HTTP", "HTTPS", "REST", "CORS", "UTF", "WCAG", "ARIA",
        "RGBA", "HSLA", "OKLCH", "SFTP", "SMTP", "IMAP", "POP", "DNS", "TCP", "UDP", "TLS",
        "SSL", "SSH", "SQL", "UUID", "GUID", "SIMD", "WASM", "WEBGL", "WEBRTC", "NVME", "SATA",
        "HDMI", "TYPE", "WIFI", "WLAN", "BLE", "NFC", "GPS", "GNSS", "OLED", "AMOLED", "IPS",
        "HDR", "SDR", "SRGB", "CMYK", "FLAC", "ALAC", "MIDI", "BPM", "SPO", "SQM", "FWHM",
        "HFR", "RA", "DEC", "ALT", "UTC", "GMT", "PST", "EST", "CST", "JST", "CNY", "RMB",
        "USD", "EUR", "GBP", "JPY", "HKD", "SOLO",
    }
    for chunk in (prose_chunks or []):
        ts = chunk.strip()
        if not ts:
            continue
        if re.search(r"\bFIG\.?\s*0?\d+\b|\bPLATE\s+0*\d+\b|\bFIELD\s+(?:NOTES|GUIDE|ARCHIVE|PLATE|SERIES)\b|\bVOL\.?\s*0?\d+\b", ts) or re.fullmatch(r"(?:0[1-9])\s*(?:\||/)\s*[A-Z]{3,}(?:\s+[A-Z]{2,})*", ts):
            chrome_samples.append(ts[:42])
        elif is_zh_context and 4 <= len(ts) <= 45 and re.fullmatch(r"[A-Z]{3,}(?:[\s·|—/&+-]+[A-Z]{3,})+(?:[\s·|—/&+-]+\d{2,4})?", ts):
            words = re.findall(r"[A-Z]+", ts)
            if any(len(w) >= 4 for w in words) and not all(w in tech_whitelist for w in words):
                chrome_samples.append(ts[:42])
    if chrome_samples:
        unique_chrome = list(dict.fromkeys(chrome_samples))
        findings.append({
            "rule": "decorative-chrome-noise",
            "tier": "Finish",
            "message": "Heuristic decorative eyebrow/kicker class or fake figure/English uppercase label detected. In Chinese UI, open sections directly with headings and reserve badges for live status/counts or domain abbreviations.",
            "samples": unique_chrome[:5],
        })

    return {
        "heuristicOnly": True,
        "summary": {
            "passedCount": len(passed),
            "findingCount": len(findings),
            "distinctSurfaceCount": len(distinct_bgs),
            "radiusStepsPx": radii_px,
            "spacingStepsPx": spacing_px,
            "fontSizeStepsPx": font_sizes_px,
        },
        "passed": passed,
        "findings": findings,
    }


def inspect_source(html="", checks=None, check_aesthetics=False, extra_css="", css_files=None):
    parser = StylesAndText()
    if html:
        parser.feed(html)
    sheet_parts = list(parser.style_blocks)
    if extra_css:
        sheet_parts.append(extra_css)
    sheet_css = re.sub(r"/\*.*?\*/", "", "\n".join(sheet_parts), flags=re.S)
    inline_css = re.sub(r"/\*.*?\*/", "", ";\n".join(v for v, _ in parser.inline_styles), flags=re.S)
    css = "\n".join(part for part in (sheet_css, inline_css) if part)
    declarations = re.findall(r"(?<![\w-])(--[\w-]+|[a-zA-Z][\w-]*)\s*:\s*([^;{}]+)", css)
    properties = {}
    variables = {}
    for name, value in declarations:
        target = variables if name.startswith("--") else properties
        key = name if name.startswith("--") else name.lower()
        target.setdefault(key, []).append(value.strip())
    rows = []
    for check in (checks or []):
        values = properties.get(check["property"].lower(), [])
        expected = re.sub(r"\s+", "", check["expected"]).lower()
        matches = [v for v in values if re.sub(r"\s+", "", v).lower() == expected]
        rows.append({
            **check,
            "status": "source-candidate" if matches else "needs-browser",
            "propertyDeclarations": values,
            "literalCandidates": matches,
            "renderedMatch": None,
        })
    result = {
        "evidence": "source-only",
        "limitations": [
            "No selector, cascade, visibility, theme or state evaluation.",
            "Custom properties are inventoried separately and never count as role matches.",
            "No CSS shorthand, alias or runtime class resolution; missing candidates are not failures.",
            "External stylesheets, script-created CSS and complex CSS syntax require browser inspection.",
        ],
        "variableDeclarations": variables,
        "checks": rows,
    }
    if css_files:
        result["cssFiles"] = [str(p) for p in css_files]
    if check_aesthetics:
        visible_text = " ".join(parser.text_chunks)
        heading_text = " ".join(parser.heading_chunks)
        raw_source = "\n".join(part for part in (html, extra_css) if part)
        # A run below the threshold cannot contain a qualifying suffix.
        # Try the bare form only at its left edge, even in a large offline gallery.
        oversized_data_uris = [
            f"{m.group(1) or 'inline-base64'} (~{len(m.group(0)) // 1024}KB)"
            for m in re.finditer(r"(?:data:([a-zA-Z0-9/+.-]+);base64,|(?<![A-Za-z0-9+/=]))[A-Za-z0-9+/=]{102400,}", raw_source)
        ]
        result["aestheticAudit"] = audit_aesthetics(
            css,
            properties,
            variables,
            visible_text,
            has_hidden_attr=parser.has_hidden_attr,
            sheet_css=sheet_css,
            inline_styles=parser.inline_styles,
            heading_text=heading_text,
            oversized_data_uris=oversized_data_uris,
            prose_chunks=parser.prose_chunks,
            html_lang=parser.html_lang,
        )
    return result


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--html", type=Path, required=False, default=None)
    ap.add_argument(
        "--css",
        type=Path,
        action="append",
        default=None,
        help="Standalone CSS file(s) to scan (repeatable)",
    )
    ap.add_argument("--checks", type=Path, required=False, help="JSON array of style role checks")
    ap.add_argument(
        "--check-aesthetics",
        action="store_true",
        help="Report heuristic style signals and candidate issues in extracted CSS and markup",
    )
    args = ap.parse_args()
    if not args.html and not args.css:
        ap.error("provide --html and/or --css")
    if not args.checks and not args.check_aesthetics:
        ap.error("provide --checks and/or --check-aesthetics")
    checks = []
    if args.checks:
        checks = json.loads(args.checks.read_text(encoding="utf-8-sig"))
        if not isinstance(checks, list) or not checks:
            ap.error("checks must be a non-empty array")
        ids = set()
        for check in checks:
            if not isinstance(check, dict) or any(
                not isinstance(check.get(key), str) or not check[key].strip()
                for key in ("id", "selector", "property", "expected", "source")
            ):
                ap.error("each check needs non-empty id, selector, property, expected and source strings")
            if check["id"] in ids:
                ap.error("check ids must be unique")
            ids.add(check["id"])
    html_text = args.html.read_text(encoding="utf-8-sig") if args.html else ""
    extra_css = "\n".join(p.read_text(encoding="utf-8-sig") for p in (args.css or []))
    result = inspect_source(
        html_text,
        checks=checks,
        check_aesthetics=args.check_aesthetics,
        extra_css=extra_css,
        css_files=args.css,
    )
    print(json.dumps(result, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
