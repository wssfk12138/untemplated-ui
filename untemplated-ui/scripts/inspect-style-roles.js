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
    if (sizeOnlyProps.has(check.property) && !/^(?:0|\d+(?:\.\d+)?(?:px|rem))$/.test(check.expected.trim())) {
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

  // 4. Tabular numerals check on visible numeric text nodes
  const missingTabularNums = [];
  for (const el of allVisible) {
    if (el.children.length > 0) continue;
    const text = (el.textContent || "").trim();
    if (!text || !/[¥$€]\s*\d|\d+(?:\.\d+)?%|\b\d{1,3}(?:,\d{3})+\b|\b\d{1,2}:\d{2}(?::\d{2})?\b|\b\d+\s*\/\s*\d+\b/.test(text)) continue;
    const style = getComputedStyle(el);
    if (!style.fontVariantNumeric.includes("tabular-nums") && !style.fontFamily.toLowerCase().includes("mono")) {
      missingTabularNums.push({
        element: tagDesc(el),
        sampleText: text.slice(0, 32),
        fontVariantNumeric: style.fontVariantNumeric,
      });
    }
  }

  // 5. Sub-minimum text size (< 11px), undersized hit targets (< 24x24px), and non-ellipsis clipped overflow
  const subMinimumTextIssues = [];
  const undersizedTargetIssues = [];
  const clippedOverflowIssues = [];
  const isScreenReaderOnly = (el, style, rect) => {
    const cls = typeof el.className === "string" ? el.className : "";
    if (/\b(?:sr-only|visually-hidden)\b/i.test(cls)) return true;
    const isTinyAbs = (style.position === "absolute" || style.position === "fixed") && rect.width <= 2 && rect.height <= 2;
    const isClippedHide = style.clip !== "auto" || (style.clipPath && style.clipPath !== "none") || style.overflowX === "hidden" || style.overflowY === "hidden";
    return isTinyAbs && isClippedHide;
  };
  for (const el of allVisible) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (isScreenReaderOnly(el, style, rect)) continue;
    if (el.children.length === 0) {
      const text = (el.textContent || "").trim();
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
    }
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
      for (const child of Array.from(container.children)) {
        if (!isVisible(child)) continue;
        const inner = Array.from(child.querySelectorAll(labelControlSel)).filter(isVisible);
        if (inner.length === 1) cardControls.push(inner[0]);
      }
      if (cardControls.length >= 2) inspectLabelGroup(container, cardControls);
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
      viewportClippedFloats.push({
        element: tagDesc(el),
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

  // 12. Horizontal touch strip / pill rail exposing native scrollbar without scrollbar-width: none
  const exposedTouchScrollbarIssues = [];
  for (const el of allVisible) {
    if (el.querySelector("table") || /^(PRE|CODE|TEXTAREA)$/.test(el.tagName)) continue;
    const style = getComputedStyle(el);
    if (!/^(auto|scroll)$/.test(style.overflowX)) continue;
    if (el.scrollWidth <= el.clientWidth + 4) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0 || rect.height > 180) continue;
    if (style.scrollbarWidth === "none") continue;
    const sbHeight = el.offsetHeight - el.clientHeight - (parseFloat(style.borderTopWidth) || 0) - (parseFloat(style.borderBottomWidth) || 0);
    if (sbHeight >= 6 || innerWidth <= 500) {
      exposedTouchScrollbarIssues.push({
        element: tagDesc(el),
        heightPx: Math.round(rect.height),
        scrollbarHeightPx: Math.round(sbHeight),
        scrollbarWidth: style.scrollbarWidth,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      });
    }
  }

  return {
    evidence: "browser-rendered-aesthetic-and-ergonomic-audit",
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
