/* Load into an authorized browser inspection context, then call
 * inspectStyleRoles(checks) or inspectAestheticCraft(options).
 * This reads rendered styles and ergonomic geometry; it does not drive UI state,
 * load pages, take screenshots, or award an overall usability pass. */
globalThis.inspectStyleRoles = function inspectStyleRoles(checks) {
  if (!Array.isArray(checks) || !checks.length) throw new TypeError("checks must be a non-empty array");
  const supported = new Set([
    "color",
    "background-color",
    "border-top-color",
    "border-right-color",
    "border-bottom-color",
    "border-left-color",
    "outline-color",
    "border-top-left-radius",
    "border-top-right-radius",
    "border-bottom-left-radius",
    "border-bottom-right-radius",
    "border-top-width",
    "border-right-width",
    "border-bottom-width",
    "border-left-width",
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "font-variant-numeric",
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "gap",
    "row-gap",
    "column-gap",
    "box-shadow",
    "backdrop-filter",
    "opacity",
  ]);
  const sizeOnlyProps = new Set([
    "border-top-left-radius",
    "border-top-right-radius",
    "border-bottom-left-radius",
    "border-bottom-right-radius",
    "border-top-width",
    "border-right-width",
    "border-bottom-width",
    "border-left-width",
    "font-size",
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "gap",
    "row-gap",
    "column-gap",
  ]);
  const ids = new Set();
  const rows = checks.map(check => {
    if (!check || ["id", "selector", "property", "expected", "source"].some(key => typeof check[key] !== "string" || !check[key].trim()) || ids.has(check.id)) {
      throw new TypeError("checks need unique ids and non-empty selector, property, expected and source");
    }
    ids.add(check.id);
    const row = { ...check, status: "unverified", actual: null, normalizedExpected: null };
    if (!supported.has(check.property)) return { ...row, reason: "unsupported-property" };
    if (/var\(|currentcolor|inherit|initial|unset|revert/i.test(check.expected)) return { ...row, reason: "expected-needs-independent-literal" };
    if (sizeOnlyProps.has(check.property) && !/^(?:0|(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem))$/.test(check.expected.trim())) {
      return { ...row, reason: "expected-size-must-be-px-or-rem" };
    }
    if (!CSS.supports(check.property, check.expected)) return { ...row, reason: "invalid-expected" };
    let nodes;
    try { nodes = document.querySelectorAll(check.selector); } catch { return { ...row, reason: "invalid-selector" }; }
    if (nodes.length !== 1) return { ...row, reason: "selector-must-match-one", count: nodes.length };
    const element = nodes[0];
    const style = getComputedStyle(element);
    row.actual = style.getPropertyValue(check.property).trim();
    const rect = element.getBoundingClientRect();
    row.rect = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    if (!element.getClientRects().length || rect.width <= 0 || rect.height <= 0) return { ...row, reason: "no-rendered-box" };
    if (style.visibility !== "visible") return { ...row, reason: "hidden-element" };
    for (let parent = element; parent; parent = parent.parentElement) {
      const parentStyle = getComputedStyle(parent);
      if (parentStyle.display === "none" || Number(parentStyle.opacity) === 0 || parentStyle.contentVisibility === "hidden") return { ...row, reason: "hidden-ancestor" };
    }
    const left = Math.max(0, rect.left), top = Math.max(0, rect.top);
    const right = Math.min(innerWidth, rect.right), bottom = Math.min(innerHeight, rect.bottom);
    if (right <= left || bottom <= top) return { ...row, reason: "outside-viewport" };
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    row.centerHit = Boolean(hit && (hit === element || element.contains(hit)));
    if (!row.centerHit) return { ...row, reason: "center-not-hit-visible-inspection-needed" };
    const host = document.createElement("div");
    host.style.cssText = "all:initial!important;position:fixed!important;visibility:hidden!important;pointer-events:none!important;width:0!important;height:0!important;overflow:hidden!important;left:0!important;top:0!important";
    const shadow = host.attachShadow({ mode: "closed" });
    const probe = document.createElement("div");
    probe.style.cssText = "all:initial!important";
    if (check.property !== "font-size") {
      probe.style.setProperty("font-size", style.fontSize, "important");
      probe.style.setProperty("font-family", style.fontFamily, "important");
    }
    probe.style.setProperty(check.property, check.expected, "important");
    shadow.append(probe);
    try { document.documentElement.append(host); row.normalizedExpected = getComputedStyle(probe).getPropertyValue(check.property).trim(); } finally { host.remove(); }
    return { ...row, status: row.actual === row.normalizedExpected ? "match" : "mismatch" };
  });
  return {
    evidence: "computed-style-at-selected-elements",
    capturedAt: new Date().toISOString(),
    viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
    limitations: [
      "Only the caller-selected current theme, state and document are inspected.",
      "Center hit testing does not prove complete visibility or accessibility.",
      "Transparency, backgrounds, gradients and text contrast need visual/compositing checks.",
      "Exact normalized equality only; no perceptual tolerance or overall quality score.",
    ],
    checks: rows,
  };
};

globalThis.inspectAestheticCraft = function inspectAestheticCraft(options = {}) {
  const matchedRoot = options.rootSelector ? document.querySelector(options.rootSelector) : document.body;
  const root = matchedRoot || document.body;
  const tagDesc = el => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/)[0] : "");
  const isVisible = el => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    for (let cur = el; cur; cur = cur.parentElement) {
      const style = getComputedStyle(cur);
      if (style.display === "none" || style.visibility !== "visible" || Number(style.opacity) === 0 || style.contentVisibility === "hidden") {
        return false;
      }
    }
    return true;
  };
  const allVisible = Array.from(root.querySelectorAll("*")).filter(isVisible);

  // 1. Concentric border radius check on corner-flush nested rectangles (exempts pills & circular badges)
  const concentricChecks = [];
  for (const parent of allVisible) {
    const pStyle = getComputedStyle(parent);
    const rOuter = parseFloat(pStyle.borderTopLeftRadius) || 0;
    const padTop = parseFloat(pStyle.paddingTop) || 0;
    const padLeft = parseFloat(pStyle.paddingLeft) || 0;
    const padRight = parseFloat(pStyle.paddingRight) || 0;
    const pad = (padTop > 0 && padLeft > 0) ? Math.min(padTop, padLeft) : (padTop || padLeft);
    if (rOuter < 8 || pad <= 0 || pad > 32) continue;
    const pRect = parent.getBoundingClientRect();
    const contentW = Math.max(1, pRect.width - padLeft - padRight);
    for (const child of Array.from(parent.children)) {
      if (!isVisible(child)) continue;
      const cStyle = getComputedStyle(child);
      const rInner = parseFloat(cStyle.borderTopLeftRadius) || 0;
      if (rInner <= 0 || rInner >= 999) continue;
      const cRect = child.getBoundingClientRect();
      if (cRect.width < contentW * 0.85 && rInner >= Math.min(cRect.width, cRect.height) * 0.45) continue;
      if ((cRect.left - pRect.left) > padLeft + 8 || (cRect.top - pRect.top) > padTop + 8) continue;
      const expectedInner = Math.max(2, rOuter - pad);
      const delta = Math.abs(rInner - expectedInner);
      if (rInner > rOuter || delta > 6) {
        concentricChecks.push({
          parentTag: tagDesc(parent),
          childTag: tagDesc(child),
          outerRadiusPx: rOuter,
          paddingPx: pad,
          innerRadiusPx: rInner,
          recommendedInnerRadiusPx: expectedInner,
          status: rInner > rOuter ? "inner-exceeds-outer" : "non-concentric",
        });
      }
    }
  }

  // 2. Same-row action alignment and control-count heuristic (more than four suggests review)
  const actionGroupIssues = [];
  const hickChunkingIssues = [];
  const isControl = el => /^(BUTTON|A|INPUT|SELECT|SUMMARY)$/.test(el.tagName) || /^(button|tab|switch)$/.test((el.getAttribute("role") || "").toLowerCase());
  for (const container of allVisible) {
    const cStyle = getComputedStyle(container);
    if (!cStyle.display.includes("flex")) continue;
    const controls = Array.from(container.children).filter(
      el => isVisible(el) && isControl(el)
    );
    if (controls.length < 2) continue;
    const rects = controls.map(el => el.getBoundingClientRect());
    const firstRow = rects.filter(r => Math.abs(r.top - rects[0].top) < 12);
    if (firstRow.length < 2) continue;
    if (firstRow.length > 4 && container.tagName !== "NAV") {
      hickChunkingIssues.push({
        container: tagDesc(container),
        sameRowActionCount: firstRow.length,
        recommendation: "More than 4 candidate controls share a row. Review frequency, grouping and discoverability; count alone is not a defect.",
      });
    }
    const heights = firstRow.map(r => Math.round(r.height));
    const widths = firstRow.map(r => Math.round(r.width));
    const centers = firstRow.map(r => Math.round(r.top + r.height / 2));
    const heightSpread = Math.max(...heights) - Math.min(...heights);
    const centerSpread = Math.max(...centers) - Math.min(...centers);
    const isContentRowWithTrailingAction =
      firstRow.length <= 3 &&
      Math.max(...heights) >= 50 &&
      Math.min(...heights) <= 40 &&
      Math.max(...widths) >= Math.min(...widths) * 2.5;
    if ((heightSpread > 2 || centerSpread > 2) && !isContentRowWithTrailingAction) {
      actionGroupIssues.push({
        container: tagDesc(container),
        controlCount: firstRow.length,
        heightsPx: heights,
        verticalCenterSpreadPx: centerSpread,
      });
    }
  }

  // 3. Foveal vision reading measure check (780px is a screening heuristic, not a physiological threshold)
  const fovealMeasureIssues = [];
  for (const el of allVisible) {
    if (!/^(P|ARTICLE|BLOCKQUOTE)$/.test(el.tagName)) continue;
    const text = (el.textContent || "").trim();
    if (text.length < 100) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 780) {
      fovealMeasureIssues.push({
        element: tagDesc(el),
        renderedWidthPx: Math.round(rect.width),
        recommendation: "Long text container exceeds the 780px screening heuristic. Inspect actual text measure, font, language and zoom; this is not a ch conversion.",
      });
    }
  }

  // 4. Tabular numerals check on visible numeric text nodes (including mixed inline markup)
  const skipTextAuditSel = 'script, style, noscript, template, svg, canvas, [aria-hidden="true"], .sr-only, .visually-hidden';
  const directText = el => Array.from(el.childNodes)
    .filter(n => n.nodeType === Node.TEXT_NODE)
    .map(n => n.nodeValue || "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const isScreenReaderOnly = (el, style, rect) => {
    const cls = typeof el.className === "string" ? el.className : "";
    if (/\b(?:sr-only|visually-hidden)\b/i.test(cls)) return true;
    const isTinyAbs = (style.position === "absolute" || style.position === "fixed") && rect.width <= 2 && rect.height <= 2;
    const isClippedHide = style.clip !== "auto" || (style.clipPath && style.clipPath !== "none") || style.overflowX === "hidden" || style.overflowY === "hidden";
    return isTinyAbs && isClippedHide;
  };
  const numericMetricRe = /[¥$€]\s*\d|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\b|\b\d{1,2}:\d{2}(?::\d{2})?\b|(?<![/\d])(?!19\d\d\s*\/|20\d\d\s*\/)\d{1,3}\s*\/\s*(?!19\d\d\b|20\d\d\b)\d{1,3}(?![/\d])/;
  const compactCurrencyRe = /^[¥$€]\s*\d[\d,.]*$/;
  const missingTabularNums = [];
  for (const el of allVisible) {
    if (el.closest(skipTextAuditSel)) continue;
    const dText = directText(el);
    if (!dText) continue;
    let sampleCandidate = "";
    if (numericMetricRe.test(dText)) {
      sampleCandidate = dText;
    } else if (el.children.length > 0 && el.children.length <= 3 && /\d/.test(dText)) {
      const compact = (el.textContent || "").trim().replace(/\s+/g, " ");
      if (compactCurrencyRe.test(compact)) sampleCandidate = compact;
    }
    if (!sampleCandidate) continue;
    const style = getComputedStyle(el);
    if (isScreenReaderOnly(el, style, el.getBoundingClientRect())) continue;
    if (!style.fontVariantNumeric.includes("tabular-nums") && !style.fontFamily.toLowerCase().includes("mono")) {
      missingTabularNums.push({
        element: tagDesc(el),
        sampleText: sampleCandidate.slice(0, 32),
        fontVariantNumeric: style.fontVariantNumeric,
      });
    }
  }

  // 5. Sub-minimum text size (< 11px), undersized hit targets (< 24x24px), and non-ellipsis clipped overflow
  const subMinimumTextIssues = [];
  const undersizedTargetIssues = [];
  const clippedOverflowIssues = [];
  let selectMeasureHost = null;
  let selectMeasureProbe = null;
  const measureSelectTextWidth = (text, style) => {
    if (!selectMeasureHost) {
      selectMeasureHost = document.createElement("div");
      selectMeasureHost.style.cssText = "all:initial!important;position:fixed!important;visibility:hidden!important;pointer-events:none!important;left:-9999px!important;top:0!important;width:0!important;height:0!important;overflow:hidden!important";
      const shadow = selectMeasureHost.attachShadow({ mode: "closed" });
      selectMeasureProbe = document.createElement("span");
      shadow.append(selectMeasureProbe);
      document.documentElement.append(selectMeasureHost);
    }
    selectMeasureProbe.style.cssText = "display:inline-block;white-space:nowrap;padding:0;border:0;margin:0";
    selectMeasureProbe.style.font = style.font;
    selectMeasureProbe.style.fontFamily = style.fontFamily;
    selectMeasureProbe.style.fontSize = style.fontSize;
    selectMeasureProbe.style.fontWeight = style.fontWeight;
    selectMeasureProbe.style.fontStyle = style.fontStyle;
    selectMeasureProbe.style.fontVariantNumeric = style.fontVariantNumeric;
    selectMeasureProbe.style.letterSpacing = style.letterSpacing;
    selectMeasureProbe.style.textTransform = style.textTransform;
    selectMeasureProbe.textContent = text;
    return selectMeasureProbe.getBoundingClientRect().width;
  };
  try {
    for (const el of allVisible) {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (isScreenReaderOnly(el, style, rect)) continue;
      if (!el.closest(skipTextAuditSel)) {
        const text = directText(el);
        if (text) {
          const fontSize = parseFloat(style.fontSize);
          if (fontSize > 0 && fontSize < 11) {
            subMinimumTextIssues.push({
              element: tagDesc(el),
              fontSizePx: Math.round(fontSize * 100) / 100,
              sampleText: text.slice(0, 32),
            });
          }
        }
      }
      if (el.matches('button, a[href], input:not([type="hidden"]), select, summary, [role="button"], [role="tab"], [role="switch"]')) {
        if (!(el.tagName === "A" && style.display === "inline")) {
          let hitW = rect.width;
          let hitH = rect.height;
          if (el.tagName === "INPUT" && /^(checkbox|radio)$/i.test(el.type)) {
            const wrapLabel = el.closest("label") || (el.id ? root.querySelector('label[for="' + CSS.escape(el.id) + '"]') : null);
            if (wrapLabel && isVisible(wrapLabel)) {
              const lRect = wrapLabel.getBoundingClientRect();
              hitW = Math.max(hitW, lRect.width);
              hitH = Math.max(hitH, lRect.height);
            }
          }
          if (hitW < 24 || hitH < 24) {
            undersizedTargetIssues.push({
              element: tagDesc(el),
              widthPx: Math.round(hitW),
              heightPx: Math.round(hitH),
            });
          }
        }
      }
      if (el.getAttribute("aria-hidden") !== "true" && !el.closest('[aria-hidden="true"]')) {
        const clipX = (style.overflowX === "hidden" || style.overflowX === "clip") && style.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 2;
        const clipY = (style.overflowY === "hidden" || style.overflowY === "clip") && el.scrollHeight > el.clientHeight + 2;
        if (clipX || clipY) {
          clippedOverflowIssues.push({
            element: tagDesc(el),
            clientWidth: el.clientWidth,
            scrollWidth: el.scrollWidth,
            clientHeight: el.clientHeight,
            scrollHeight: el.scrollHeight,
          });
        } else if (el.tagName === "SELECT" && !el.multiple && !(el.size > 1) && el.clientWidth > 0) {
          const opt = el.selectedIndex >= 0 ? el.options[el.selectedIndex] : el.options[0];
          const selectedText = opt ? (opt.textContent || "").trim().replace(/\s+/g, " ") : "";
          if (selectedText) {
            const padL = parseFloat(style.paddingLeft) || 0;
            const padR = parseFloat(style.paddingRight) || 0;
            const fsPx = parseFloat(style.fontSize) || 14;
            const arrowReserve = style.appearance === "none" ? 0 : Math.max(16, fsPx * 1.15);
            const availTextW = el.clientWidth - padL - padR - arrowReserve;
            const textW = measureSelectTextWidth(selectedText, style);
            if (textW > availTextW + 1.5) {
              clippedOverflowIssues.push({
                element: tagDesc(el),
                clientWidth: el.clientWidth,
                scrollWidth: Math.ceil(padL + padR + arrowReserve + textW),
                clientHeight: el.clientHeight,
                scrollHeight: el.scrollHeight,
                reason: "native-select-text-clipped",
                sampleText: selectedText.slice(0, 32),
              });
            }
          }
        }
      }
    }
  } finally {
    if (selectMeasureHost) selectMeasureHost.remove();
  }

  // 6. Duplicate action button/link labels in the same container or sibling card row
  const duplicateActionLabels = [];
  const labelControlSel = 'button, a[href], [role="button"]';
  const inspectLabelGroup = (container, controls) => {
    const counts = new Map();
    for (const ctrl of controls) {
      const label = (ctrl.textContent || "").trim().replace(/\s+/g, " ");
      if (label.length < 2 || /^\d+$/.test(label)) continue;
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    for (const [label, occurrences] of counts.entries()) {
      if (occurrences >= 2) {
        duplicateActionLabels.push({ container: tagDesc(container), label, occurrences });
      }
    }
  };
  for (const container of allVisible) {
    if (container.tagName === "NAV" || container.closest("nav")) continue;
    const directControls = Array.from(container.children).filter(
      el => isVisible(el) && el.matches(labelControlSel)
    );
    if (directControls.length >= 2) {
      inspectLabelGroup(container, directControls);
      continue;
    }
    const cStyle = getComputedStyle(container);
    if ((cStyle.display.includes("flex") || cStyle.display.includes("grid")) && container.children.length >= 2) {
      const cardControls = [];
      const cardHeadings = [];
      for (const child of Array.from(container.children)) {
        if (!isVisible(child)) continue;
        const inner = Array.from(child.querySelectorAll(labelControlSel)).filter(isVisible);
        if (inner.length === 1) {
          cardControls.push(inner[0]);
          const headingEl = Array.from(child.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')).find(isVisible);
          const headingTxt = headingEl ? (headingEl.textContent || "").trim().replace(/\s+/g, " ") : "";
          cardHeadings.push(headingTxt);
        }
      }
      const distinctHeadings = new Set(cardHeadings.filter(Boolean));
      const isMultiEntityCardList = cardControls.length >= 3 && distinctHeadings.size === cardControls.length;
      if (cardControls.length >= 2 && !isMultiEntityCardList) inspectLabelGroup(container, cardControls);
    }
  }

  // 7. Multi-line wrapped horizontal toolbar / topbar controls
  const wrappedToolbarIssues = [];
  const isToolbarEl = el => {
    const cls = typeof el.className === "string" ? el.className : "";
    return el.matches('header, nav, [role="toolbar"]') || /toolbar|topbar|header|tab-?bar/i.test(cls);
  };
  for (const container of allVisible) {
    const cStyle = getComputedStyle(container);
    if (!cStyle.display.includes("flex") || cStyle.flexDirection === "column") continue;
    if (!isToolbarEl(container)) continue;
    const controls = Array.from(container.querySelectorAll('button, a[href], input:not([type="hidden"]), select, [role="button"], [role="tab"]'))
      .filter(el => {
        if (!isVisible(el)) return false;
        let cur = el.parentElement;
        while (cur && cur !== container && !isToolbarEl(cur)) cur = cur.parentElement;
        return cur === container;
      });
    if (controls.length < 2) continue;
    const tops = controls.map(el => Math.round(el.getBoundingClientRect().top));
    const distinctRows = [];
    for (const t of tops.slice().sort((a, b) => a - b)) {
      if (!distinctRows.length || Math.abs(t - distinctRows[distinctRows.length - 1]) > 12) {
        distinctRows.push(t);
      }
    }
    if (distinctRows.length >= 2) {
      wrappedToolbarIssues.push({
        container: tagDesc(container),
        controlCount: controls.length,
        rowCount: distinctRows.length,
        renderedHeightPx: Math.round(container.getBoundingClientRect().height),
      });
    }
  }

  // 8. HTML [hidden] overridden by author display rules
  const hiddenAttributeOverrides = [];
  const hiddenCandidates = [...(root.hasAttribute("hidden") ? [root] : []), ...Array.from(root.querySelectorAll("[hidden]"))];
  for (const el of hiddenCandidates) {
    let ancestorHidden = false;
    for (let cur = el.parentElement; cur; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.contentVisibility === "hidden") {
        ancestorHidden = true;
        break;
      }
    }
    if (ancestorHidden) continue;
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (cs.display === "none" || rect.width <= 0 || rect.height <= 0) continue;
    hiddenAttributeOverrides.push({
      element: tagDesc(el),
      computedDisplay: cs.display,
      heightPx: Math.round(rect.height),
    });
  }

  // 9. In-flow invisible elements reserving significant layout height (e.g. sticky/relative opacity:0)
  const invisibleFlowSpaceIssues = [];
  for (const el of Array.from(root.querySelectorAll("*"))) {
    let skipped = false;
    for (let cur = el; cur; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.contentVisibility === "hidden") {
        skipped = true;
        break;
      }
      if (cur !== el && (Number(cs.opacity) === 0 || cs.visibility === "hidden")) {
        skipped = true;
        break;
      }
      if (cur !== el && cur !== document.body && cur !== document.documentElement && (cs.position === "fixed" || cs.position === "absolute")) {
        const hasVisibleDescendant = Array.from(cur.querySelectorAll("*")).some(isVisible);
        if (cs.pointerEvents === "none" || !hasVisibleDescendant) {
          skipped = true;
          break;
        }
      }
    }
    if (skipped) continue;
    const style = getComputedStyle(el);
    const isInvisible = Number(style.opacity) === 0 || style.visibility === "hidden";
    if (!isInvisible || !/^(static|relative|sticky)$/.test(style.position)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height >= 24 && rect.width >= 24) {
      const parent = el.parentElement;
      if (
        style.visibility === "hidden" &&
        el.getAttribute("aria-hidden") === "true" &&
        parent &&
        /^(grid|inline-grid)$/.test(getComputedStyle(parent).display) &&
        Array.from(parent.children).some(sib => {
          if (sib === el || !isVisible(sib)) return false;
          const sr = sib.getBoundingClientRect();
          return Math.min(rect.right, sr.right) > Math.max(rect.left, sr.left) + 1 &&
                 Math.min(rect.bottom, sr.bottom) > Math.max(rect.top, sr.top) + 1;
        })
      ) {
        continue;
      }
      invisibleFlowSpaceIssues.push({
        element: tagDesc(el),
        position: style.position,
        heightPx: Math.round(rect.height),
        reason: Number(style.opacity) === 0 ? "opacity-zero-in-flow" : "visibility-hidden-in-flow",
      });
    }
  }

  // 10. Floating / absolute elements clipped by viewport edges
  const establishesFixedCB = cs =>
    cs.transform !== "none" ||
    cs.perspective !== "none" ||
    cs.filter !== "none" ||
    (cs.backdropFilter && cs.backdropFilter !== "none") ||
    /\b(paint|layout|strict|content)\b/.test(cs.contain || "") ||
    /\b(transform|perspective|filter|backdrop-filter)\b/.test(cs.willChange || "");
  // A clipped absolute drawing may scroll into view. Keep the finding and expose
  // the nearest usable scroll context on each axis for an actual follow-up.
  const floatScroll = (el, axis, viewportFixed) => {
    if (viewportFixed) return null;
    const y = axis === 'y';
    for (let cur = el.parentElement; cur; cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      const overflow = y ? cs.overflowY : cs.overflowX;
      const extent = y ? cur.scrollHeight - cur.clientHeight : cur.scrollWidth - cur.clientWidth;
      const doc = cur === document.scrollingElement;
      if (extent > 1 && (/^(auto|scroll)$/.test(overflow) || (doc && overflow === 'visible'))) {
        return {element: tagDesc(cur), id: cur.id || null, offset: y ? cur.scrollTop : cur.scrollLeft, extent};
      }
      if (cs.position === 'fixed') break;
    }
    return null;
  };
  const viewportClippedFloats = [];
  for (const el of allVisible) {
    const style = getComputedStyle(el);
    if (style.position !== "fixed" && style.position !== "absolute") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 24 || rect.width >= innerWidth || rect.height >= innerHeight) continue;
    if (rect.right <= 4 || rect.left >= innerWidth - 4 || rect.bottom <= 4 || rect.top >= innerHeight - 4) continue;
    let fixedCB = null;
    if (style.position === "fixed") {
      for (let anc = el.parentElement; anc && anc !== document.body && anc !== document.documentElement; anc = anc.parentElement) {
        if (establishesFixedCB(getComputedStyle(anc))) {
          fixedCB = anc;
          break;
        }
      }
    }
    const absCB = style.position === "absolute" ? el.offsetParent : null;
    let insideScrollOrClipAncestor = false;
    for (let cur = el.parentElement; cur && cur !== document.body && cur !== document.documentElement; cur = cur.parentElement) {
      if (style.position === "fixed") {
        if (!fixedCB) break;
      } else if (absCB && cur !== absCB && !cur.contains(absCB)) {
        continue;
      }
      const ps = getComputedStyle(cur);
      const clips = /^(hidden|clip|auto|scroll)$/.test(ps.overflowX) || /^(hidden|clip|auto|scroll)$/.test(ps.overflowY);
      if (clips) {
        const pr = cur.getBoundingClientRect();
        if (pr.width < innerWidth - 2 || pr.height < innerHeight - 2) {
          insideScrollOrClipAncestor = true;
          break;
        }
      }
      if (style.position === "fixed" && cur === fixedCB) break;
    }
    if (insideScrollOrClipAncestor) continue;
    const clippedEdges = [];
    if (rect.left < -1) clippedEdges.push("left");
    if (rect.top < -1) clippedEdges.push("top");
    if (rect.right > innerWidth + 1) clippedEdges.push("right");
    if (rect.bottom > innerHeight + 1) clippedEdges.push("bottom");
    if (clippedEdges.length) {
      const viewportFixed = style.position === 'fixed' && !fixedCB;
      viewportClippedFloats.push({
        element: tagDesc(el),
        id: el.id || null,
        scrollContext: {
          x: floatScroll(el, 'x', viewportFixed),
          y: floatScroll(el, 'y', viewportFixed),
        },
        position: style.position,
        clippedEdges,
        rect: {
          left: Math.round(rect.left),
          top: Math.round(rect.top),
          right: Math.round(rect.right),
          bottom: Math.round(rect.bottom),
        },
      });
    }
  }

  // 11. Sandwiched / vertically crushed subpanels or scroll areas (scrollHeight >= 80px compressed to < 36px, including 0px)
  const collapsedSubpanelIssues = [];
  const isNotHiddenByStyle = el => {
    if (el.closest("details:not([open])") && !el.closest("summary")) return false;
    for (let cur = el; cur; cur = cur.parentElement) {
      if (cur.hasAttribute && cur.hasAttribute("hidden")) return false;
      if (cur.getAttribute && cur.getAttribute("aria-hidden") === "true") return false;
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility !== "visible" || Number(cs.opacity) === 0 || cs.contentVisibility === "hidden") {
        return false;
      }
      if (cur !== el && (cs.maxHeight === "0px" || cs.height === "0px") && /^(hidden|clip)$/.test(cs.overflowY)) {
        return false;
      }
    }
    return true;
  };
  for (const el of Array.from(root.querySelectorAll("div, section, nav, ul, ol, aside, article, main, tbody"))) {
    if (!isNotHiddenByStyle(el)) continue;
    const style = getComputedStyle(el);
    if (style.position === "fixed" || style.position === "absolute" || style.display === "inline") continue;
    if (style.maxHeight === "0px") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 100) continue;
    const parentStyle = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const inFlexOrGridColumn = Boolean(parentStyle && ((parentStyle.display.includes("flex") && parentStyle.flexDirection.startsWith("column")) || parentStyle.display.includes("grid")));
    const isVerticalScrollRegion = /^(auto|scroll)$/.test(style.overflowY);
    if (!isVerticalScrollRegion && !inFlexOrGridColumn) continue;
    if (el.scrollHeight >= 80 && rect.height < 36) {
      collapsedSubpanelIssues.push({
        element: tagDesc(el),
        renderedHeightPx: Math.round(rect.height),
        scrollHeightPx: el.scrollHeight,
        widthPx: Math.round(rect.width),
        overflowY: style.overflowY,
      });
    }
  }

  // 12. Horizontal touch strip / pill rail or narrow mobile vertical scroll container exposing wide native scrollbar
  const exposedTouchScrollbarIssues = [];
  for (const el of allVisible) {
    if (el.querySelector("table") || /^(PRE|CODE|TEXTAREA|SELECT)$/.test(el.tagName)) continue;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (/^(auto|scroll)$/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 4 && rect.height > 0 && rect.height <= 180) {
      if (style.scrollbarWidth !== "none") {
        const sbHeight = el.offsetHeight - el.clientHeight - (parseFloat(style.borderTopWidth) || 0) - (parseFloat(style.borderBottomWidth) || 0);
        if (sbHeight >= 6 || innerWidth <= 500) {
          exposedTouchScrollbarIssues.push({
            axis: "x",
            element: tagDesc(el),
            heightPx: Math.round(rect.height),
            scrollbarHeightPx: Math.round(sbHeight),
            scrollbarWidth: style.scrollbarWidth,
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
          });
        }
      }
    }
    if (
      innerWidth <= 500 &&
      el !== document.body &&
      el !== document.documentElement &&
      /^(auto|scroll)$/.test(style.overflowY) &&
      el.scrollHeight > el.clientHeight + 4 &&
      rect.width >= 180 &&
      rect.height >= 120 &&
      style.scrollbarWidth !== "none" &&
      style.scrollbarWidth !== "thin"
    ) {
      const sbWidth = el.offsetWidth - el.clientWidth - (parseFloat(style.borderLeftWidth) || 0) - (parseFloat(style.borderRightWidth) || 0);
      if (sbWidth >= 10) {
        exposedTouchScrollbarIssues.push({
          axis: "y",
          element: tagDesc(el),
          widthPx: Math.round(rect.width),
          heightPx: Math.round(rect.height),
          scrollbarWidthPx: Math.round(sbWidth),
          scrollbarWidth: style.scrollbarWidth,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
        });
      }
    }
  }

  // Text geometry is per rendered line. Keep deliberate composition and disclosure
  // as review candidates, separate from the existing container overflow checks.
  function inspectText() {
    const ranges = [];
    const samples = { criticalClipIssues: [], textOverlapIssues: [], textContrastIssues: [], ellipsisReview: [], occlusionIssues: [] };
    const totals = Object.fromEntries(Object.keys(samples).map(key => [key, 0]));
    const critical = new Set(options.criticalSelector ? root.querySelectorAll(options.criticalSelector) : []);
    if (options.criticalSelector && root.matches(options.criticalSelector)) critical.add(root);
    const coverage = {
      state: typeof options.state === "string" ? options.state : null,
      scroll: [scrollX, scrollY],
      criticalMatches: options.criticalSelector ? critical.size : null,
      criticalRendered: 0, criticalTargets: [],
      textElements: 0, solidColorChecks: 0, contrastSkipped: {}, hitTests: 0,
      overlapBudgetReached: false, totals,
    };
    const note = (key, row) => {
      totals[key]++;
      const list = samples[key];
      if (list.length < 15) list.push(row);
      else if (row.critical) {
        const slot = list.findIndex(item => !item.critical);
        if (slot !== -1) list[slot] = row;
      }
    };
    const round = n => Math.round(n * 100) / 100;
    const colorCache = new Map();
    let colorCtx;
    const parseColor = value => {
      if (!value) return null;
      if (value === "transparent") return { rgb: [0, 0, 0], alpha: 0 };
      const fast = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)$/.exec(value);
      if (fast) {
        const alpha = fast[4] === undefined ? 1 : Number(fast[4]);
        return { rgb: [+fast[1], +fast[2], +fast[3]], alpha };
      }
      if (colorCache.has(value)) return colorCache.get(value);
      const slashAlpha = /\/\s*([0-9.]+)(%?)\s*\)$/.exec(value);
      if (slashAlpha) {
        const a = Number(slashAlpha[1]) / (slashAlpha[2] ? 100 : 1);
        if (a <= 0) { const out = { rgb: [0, 0, 0], alpha: 0 }; colorCache.set(value, out); return out; }
        if (a < 1) { const out = { rgb: null, alpha: a }; colorCache.set(value, out); return out; }
      }
      if (colorCtx === undefined) {
        const c = document.createElement("canvas");
        c.width = c.height = 1;
        colorCtx = c.getContext("2d", { willReadFrequently: true }) || null;
      }
      if (!colorCtx) return null;
      colorCtx.clearRect(0, 0, 1, 1);
      colorCtx.fillStyle = "rgba(0, 0, 0, 0)";
      colorCtx.fillStyle = value;
      if (colorCtx.fillStyle === "rgba(0, 0, 0, 0)") {
        colorCache.set(value, null);
        return null;
      }
      colorCtx.fillRect(0, 0, 1, 1);
      const d = colorCtx.getImageData(0, 0, 1, 1).data;
      const alpha = Math.round((d[3] / 255) * 1000) / 1000;
      const out = { rgb: [d[0], d[1], d[2]], alpha };
      colorCache.set(value, out);
      return out;
    };
    const luminance = values => {
      const [r, g, b] = values.map(n => n / 255).map(n =>
        n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const skipContrast = reason => {
      coverage.contrastSkipped[reason] = (coverage.contrastSkipped[reason] || 0) + 1;
    };
    // A control may use an inset pseudo-element for a painted state on a larger hit box.
    const paintedLayers = new WeakMap();
    const paintedPseudo = node => {
      if (!paintedLayers.has(node)) {
        const box = node.getBoundingClientRect();
        paintedLayers.set(node, ["::before", "::after"].some(pseudo => {
          const s = getComputedStyle(node, pseudo);
          return !["none", "normal"].includes(s.content) && s.display !== "none" &&
            s.visibility === "visible" && Number(s.opacity) > 0 && s.position === "absolute" &&
            (s.backgroundImage !== "none" || s.backgroundColor !== "rgba(0, 0, 0, 0)") &&
            parseFloat(s.width) >= box.width * .6 && parseFloat(s.height) >= box.height * .5;
        }));
      }
      return paintedLayers.get(node);
    };
    const contrast = (el, style, info) => {
      if (el.closest(":disabled, [aria-disabled='true']")) return skipContrast("disabled");
      const color = style.webkitTextFillColor || style.color;
      const fgParsed = parseColor(color);
      const fg = fgParsed && fgParsed.alpha === 1 ? fgParsed.rgb : null;
      if (!fg || style.textShadow !== "none" || parseFloat(style.webkitTextStrokeWidth) > 0) {
        return skipContrast("foreground");
      }
      // Be conservative about compositing. A transparent ancestor does not
      // identify the canvas color. An opaque layer can still have a group filter.
      let bg;
      for (let node = el; node; node = node.parentElement) {
        const cs = getComputedStyle(node);
        if (Number(cs.opacity) !== 1 || cs.mixBlendMode !== "normal" || cs.filter !== "none" ||
            (cs.maskImage && cs.maskImage !== "none") || (cs.backdropFilter && cs.backdropFilter !== "none")) {
          return skipContrast("compositing");
        }
        if (!bg) {
          if (paintedPseudo(node)) return skipContrast("pseudoLayer");
          if (cs.backgroundImage !== "none" || cs.backgroundClip === "text") return skipContrast("image");
          const bgParsed = parseColor(cs.backgroundColor);
          if (!bgParsed) return skipContrast("unsupportedColor");
          if (bgParsed.alpha === 0) continue;
          if (bgParsed.alpha < 1 || !bgParsed.rgb) return skipContrast("translucent");
          bg = bgParsed.rgb;
        }
      }
      if (!bg) return skipContrast("unknownCanvas");
      coverage.solidColorChecks++;
      const l1 = luminance(fg), l2 = luminance(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const size = parseFloat(style.fontSize);
      const min = size >= 24 || (size >= 14 * 4 / 3 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      if (ratio < min) note("textContrastIssues", {
        ...info, foreground: fg, background: bg, ratio: Number(ratio.toFixed(4)), minimum: min,
      });
    };
    // Intersect each line with local scrollports. Keep below-fold document
    // text for layout comparisons, but hit-test only the visible viewport.
    function clip(box, ancestors) {
      let { left, right, top, bottom } = box;
      for (const a of ancestors) {
        if (a.x) { left = Math.max(left, a.left); right = Math.min(right, a.right); }
        if (a.y) { top = Math.max(top, a.top); bottom = Math.min(bottom, a.bottom); }
      }
      return { left, right, top, bottom };
    }
    const ignore = 'script, style, noscript, template, svg, canvas, select, textarea, [aria-hidden="true"], .sr-only, .visually-hidden';
    const controls = 'button, input, select, textarea, a[href], summary, [role=button], [role=tab], [role=switch]';
    const candidates = isVisible(root) ? [root, ...allVisible] : allVisible;
    const range = document.createRange();
    for (const [index, el] of candidates.entries()) {
      if (el.closest(ignore) || el.checkVisibility?.() === false) continue;
      // Closed details can retain nonempty layout rectangles for hidden content.
      const folded = el.closest("details:not([open])");
      if (folded && folded !== el && !folded.querySelector(":scope > summary")?.contains(el)) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (isScreenReaderOnly(el, style, rect)) continue;
      const nodes = Array.from(el.childNodes).filter(n => n.nodeType === Node.TEXT_NODE && /\S/.test(n.data));
      const isCritical = critical.has(el);
      const control = el.matches(controls);
      const shortened = style.textOverflow.includes("ellipsis") &&
        /^(hidden|clip)$/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1;
      if (!nodes.length && !shortened && !control && !isCritical) continue;
      const clips = [];
      let layer = null;
      for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (!layer && /^(fixed|sticky)$/.test(cs.position)) layer = a;
        if (a === document.body || cs.display === "inline" ||
            (cs.overflowX === "visible" && cs.overflowY === "visible")) continue;
        const r = a.getBoundingClientRect();
        clips.push({ x: cs.overflowX !== "visible", y: cs.overflowY !== "visible",
          clipX: /^(hidden|clip)$/.test(cs.overflowX), clipY: /^(hidden|clip)$/.test(cs.overflowY),
          owner: a, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      }
      const info = { element: tagDesc(el), index, critical: isCritical };
      // Check unclipped text against hard boundaries, including fully hidden descendants.
      // Scrollports and deliberate ellipses are handled separately. This is not a glyph-ink test.
      if (isCritical && !shortened && nodes.length && clips.length) {
        for (const node of nodes) {
          range.setStart(node, node.data.search(/\S/));
          range.setEnd(node, node.data.trimEnd().length);
          for (const line of range.getClientRects()) {
            if (!line.width || !line.height) continue;
            for (const edge of clips) {
              const x = edge.clipX ? Math.max(0, edge.left-line.left, line.right-edge.right) : 0;
              const y = edge.clipY ? Math.max(0, edge.top-line.top, line.bottom-edge.bottom) : 0;
              if (x > 2 || y > 2) {
                note("criticalClipIssues", { ...info, boundary: tagDesc(edge.owner),
                  x: round(x), y: round(y), writingMode: style.writingMode });
                break;
              }
            }
          }
        }
      }
      const visible = clip(rect, clips);
      if (visible.right <= visible.left || visible.bottom <= visible.top) continue;
      if (isCritical) coverage.criticalRendered++;
      if (shortened && el.textContent.trim()) note("ellipsisReview", {
        ...info, clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
        reason: "verify-full-text-access",
      });
      const start = ranges.length;
      for (const node of nodes) {
        range.setStart(node, node.data.search(/\S/));
        range.setEnd(node, node.data.trimEnd().length);
        for (const line of range.getClientRects()) {
          const box = clip(line, clips);
          if (box.right - box.left < 2 || box.bottom - box.top < 3) continue;
          ranges.push({ ...box, info, layer });
        }
      }
      const hasText = ranges.length > start;
      if (hasText) {
        coverage.textElements++;
        contrast(el, style, info);
      }
      if ((!hasText && !isCritical && !control) || style.pointerEvents === "none" || el.closest("[inert]")) continue;
      const box = control || isCritical ? visible : ranges[start];
      const x = (box.left + box.right) / 2, y = (box.top + box.bottom) / 2;
      const onScreen = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;
      if (isCritical && control && coverage.criticalTargets.length < 15) {
        const target = onScreen ? document.elementFromPoint(x,y) : null;
        coverage.criticalTargets.push({ ...info, x:round(x), y:round(y),
          width:round(rect.width), height:round(rect.height),
          centerHit: !onScreen ? null : Boolean(target && (el.contains(target) || el.labels?.[0]?.contains(target))) });
      }
      if (!onScreen) continue;
      coverage.hitTests++;
      const hit = document.elementFromPoint(x, y);
      if (hit && !el.contains(hit) && !hit.contains(el) && !el.labels?.[0]?.contains(hit)) {
        note("occlusionIssues", { ...info, hit: tagDesc(hit), x: round(x), y: round(y) });
      }
    }
    ranges.sort((a, b) => a.top - b.top);
    let comparisons = 0;
    pairs: for (let i = 0; i < ranges.length; i++) {
      const a = ranges[i];
      for (let j = i + 1; j < ranges.length && ranges[j].top < a.bottom; j++) {
        if (++comparisons > 100000) { coverage.overlapBudgetReached = true; break pairs; }
        const b = ranges[j];
        if (a.info === b.info || a.layer !== b.layer) continue;
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const height = Math.min(a.bottom, b.bottom) - b.top;
        if (width < 2 || height < Math.max(3, 0.25 * Math.min(a.bottom - a.top, b.bottom - b.top))) continue;
        note("textOverlapIssues", {
          first: a.info, second: b.info, critical: a.info.critical || b.info.critical,
          x: round(Math.max(a.left, b.left)), y: round(b.top), width: round(width), height: round(height),
        });
      }
    }
    return { ...samples, textInspection: coverage };
  }

  return {
    evidence: "browser-rendered-aesthetic-and-ergonomic-audit",
    ...inspectText(),
    capturedAt: new Date().toISOString(),
    rootMatched: Boolean(matchedRoot),
    viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
    heuristicOnly: true,
    concentricRadiiIssues: concentricChecks.slice(0, 15),
    actionGroupAlignmentIssues: actionGroupIssues.slice(0, 15),
    hickChunkingIssues: hickChunkingIssues.slice(0, 10),
    fovealMeasureIssues: fovealMeasureIssues.slice(0, 10),
    missingTabularNums: missingTabularNums.slice(0, 15),
    subMinimumTextIssues: subMinimumTextIssues.slice(0, 15),
    undersizedTargetIssues: undersizedTargetIssues.slice(0, 15),
    clippedOverflowIssues: clippedOverflowIssues.slice(0, 15),
    duplicateActionLabels: duplicateActionLabels.slice(0, 15),
    wrappedToolbarIssues: wrappedToolbarIssues.slice(0, 10),
    hiddenAttributeOverrides: hiddenAttributeOverrides.slice(0, 15),
    invisibleFlowSpaceIssues: invisibleFlowSpaceIssues.slice(0, 15),
    viewportClippedFloats: viewportClippedFloats.slice(0, 15),
    collapsedSubpanelIssues: collapsedSubpanelIssues.slice(0, 15),
    exposedTouchScrollbarIssues: exposedTouchScrollbarIssues.slice(0, 15),
  };
};

// Keep script evaluation from returning a callable to browser automation.
void 0;
