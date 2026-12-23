# 风格证据、三级美学评审与自动化脚本

风格检查以实际画面、任务表现和用户指定的方向为准。告警用于定位复核，条数不能代表美感或合规。通用结论边界见 [证据能证明什么](preview-and-verification.md#证据能证明什么)。

## 一、 证据分层（四层取证体系）

1. **源码与静态美学初筛（Source & Aesthetic Lint）**：统计源文件里的颜色角色、CSS 变量，并扫描是否存在生硬边框、单一间距、刺眼纯色状态底、缺少 `tabular-nums` 等静态粗糙信号。适合在编码后第一时间自动纠偏，不能单独替代浏览器渲染检查。
2. **浏览器计算后样式与微质感几何（Computed Style & Craft Geometry）**：在目标页面加载后读取指定元素的计算后样式、可见性、视口位置，并校验**表面明度差、圆角同心关系（`R_outer ≈ R_inner + Padding`）、字阶反差比与同行控件等高对齐**。
3. **交互与动态反馈验证（Interaction & Motion Check）**：执行动作并记录状态变化（如打开菜单、取消关闭、切换选项、保存重试、按钮 `:active` 阻尼与高频切换无跳动）。
4. **整页视觉观察（Visual Observation）**：通过浏览器观察或截图检查整体视觉重心（Signature Element）、留白呼吸感、前景/背景实际对比度、裁切与溢出。

## 按任务做视觉评审

评审新设计（Track B）或存量优化（Track A）时，按以下三个递进层级逐一核对，避免只满足“不报错、不溢出”就草率交付：

| 层级 | 检查项 | 合格标准与常见反模式拦截 |
| --- | --- | --- |
| **1. Floor（底线合规）** | 可读性、可达性与范围守恒 | 正文对比度 >= 4.5:1（大字/关键非文本 >= 3:1）；无意外截断、遮挡或横向溢出；Track A 下原有控件、独立动作与保留区域无遗漏 |
| **2. Reflex（模型条件反射纠偏）** | 拦截 AI 默认粗糙写法 | **无刺眼纯色底**：不使用未柔化的 `#ff0000`/`#00ff00` 作状态底色；**无生硬黑灰框套框**：不连续 3 层套用高对比实线边框；**无均质间距**：卡片内边距明显大于内部行距；**无模板化废话**：无复述功能的说明小字或无任务依据的假导航；**无 `transition: all`**：只过渡具体高频属性 |
| **3. Finish（完成度）** | 核对实际构图、视觉语言与细节 | 缩小检查主次与领域特征，原尺寸核对排印、边缘、行距、材质和数字变化。单任务突出目标，对照任务保留相关双中心。回看长页中段和交互后的画面，按请求的风格和使用目标判断。 |

对确有问题的项记录“位置与状态 -> 观察证据 -> 对任务或美感的影响 -> 最小修正 -> 复查结果”；定位视觉不足时可结合四维美感视角（秩序简洁 Simplicity、主次张力 Diversity、色彩协调 Colorfulness、工艺细节 Craftsmanship）写清具体区域边界。先修 Floor 阻塞问题，再修 Reflex 与 Finish 细节；未实际观察的项保持“未验证”。

## 匹配现有主题

- **延续已有主题（Track A）**：沿共享主题、平台覆盖、主题选择器和加载顺序定位实际生效规则，按受影响的语义角色（背景、卡片、主操作、选中态、弹层）比较计算后样式。相关反例见 [C19：复制主题变量后仍与实装配色不一致](cases/c19-theme-source-mismatch.md)。
- **参考图与透明材质**：按 [参考与材质](reference-and-material.md) 核对半透明/毛玻璃表面在真实背景上的可读性，避免文本后方出现亮斑或高频噪点。在 Playwright 中实测 `prefers-reduced-transparency: reduce` 降级时，注意 `browser.newContext({ reducedTransparency: 'reduce' })` 当前在 Chromium/Edge 下为无效果空操作（no-op），必须通过 Chromium CDP `Emulation.setEmulatedMedia` 注入媒体特性：

```js
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setEmulatedMedia", {
  features: [
    { name: "prefers-reduced-transparency", value: "reduce" },
    { name: "prefers-reduced-motion", value: "reduce" },
  ],
});
```

## 三、 宏观布局效率与 IA 去重核查（Apple HIG Layout & Anti-Overlap Check）

按目标平台和实际尺寸检查应用或工作台的下列问题，示例见[应用布局与导航](craft-library/app-layout-and-ia-archetypes.md)。

1. **首屏任务**。检查用户能否直接开始操作、比较或阅读。效率工具避免装饰横幅挤走主任务。
2. **一级 Tab 去重复头卡**：同一应用的不同一级 Tab/导航视图之间，严禁重复渲染占半屏的同款头卡或摘要横幅。
3. **常驻详情栏**。检验其是否支持持续对比、查看主表未展示的信息或就近编辑。无明确用途时改为按需展开。
4. **筛选入口**。未选中态也要能辨别可点击边界。检查与首行实际间距和热区，避免视觉粘连及误触。
5. **单一归属动作**：同源高频操作收口在唯一语义归属位置，不跨区重复平铺相同按钮。

## 四、 本专题自动化检查脚本（已增强美学审计能力）

### 1. 源码初筛与静态美学审计：`scripts/score-style-source.py`

支持两种可组合的运行模式，并可传入 `--html` 与/或一个或多个 `--css` 独立样式文件：
- **模式 A（静态美学与反平庸扫描 `--check-aesthetics`）**：无需事先手写 `checks.json`，提取 HTML 的 `<style>`、行内样式及 `--css` 指定的外链样式表，扫描背景值、圆角与间距取值、阴影、`tabular-nums`（含货币、百分比、千分位、倒计时与进度比分）、纯色、边框、`transition: all` 与缺少 `dvh` 保护的 `100vh` 等候选信号；不会自行追踪 HTML `<link>` 下载外链或执行 CSS 级联：

    python scripts/score-style-source.py --html path/to/page.html --check-aesthetics
    python scripts/score-style-source.py --html path/to/page.html --css path/to/styles.css --check-aesthetics

- **模式 B（属性字面量候选核对 `--checks checks.json`）**：按清单收集属性字面量候选，CSS 变量声明单列；选择器仅随清单保留，不执行选择器或级联求值（可与 `--check-aesthetics` 同时传入）：

    python scripts/score-style-source.py --html path/to/page.html --checks checks.json --check-aesthetics

脚本会输出 `aestheticAudit`（含各项微质感指标状态与具体改进建议；除对比度、圆角（单圆角不报错）、2/3 层背景表面（平铺纸面 2 层也记通过）、逻辑边距 `padding-inline`/`padding-block`/`column-gap`、`tabular-nums`（排除年份斜杠日期并兼容纯等宽字体）、`transition: all`、`100vh`、`<11px` 静态过小字号声明（`sub-minimum-font-size`，折叠 `clamp()` 仅检上下界并计算纯 `px`/`rem` 的 `calc()` 表达式）、`:root` 字号变量统计（收紧 `--text-*` 仅匹配字号语义变量，单个 `clamp()` 归并为一档）、超大内联 Base64 媒体提示（`oversized-inline-data-uri`）、未点名二代高频撞名套路提示（`second-order-cliche-naming`）、高确定性装饰眉标/假图号轻提示（`decorative-chrome-noise`，已设缩写白名单）与明暗阴影分级外，还检查 HTML `hidden` 属性是否缺少 `[hidden] { display: none !important; }` 保护导致被 `display: flex/grid` 覆盖占高——已区分全局规则与 Track A 局部作用域保护如 `#scope [hidden] { display: none !important; }` 避免误报，以及跨行高亮标注 `mark` 是否缺少 `box-decoration-break: clone` 防止折行断框），帮助桌面端 Agent 在交出预览前快速消除粗糙 CSS 写法与上下文压缩遗忘。

`passed`/`passedCount` 仅表示源码启发式命中，不是质量通过项。未使用的背景变量也会计入三层表面数量，不同圆角或间距可能来自无关组件，`rem` 暂按 16px 估算。先判断信号是否适用，再读取真实元素样式与画面；不得为提高命中数添加无用 tokens、强行改风格或宣称已验证美观。

### 2. 浏览器渲染样式与微质感几何检查：`scripts/inspect-style-roles.js`

注入到已打开的浏览器页面后，提供两个全局检查函数：

- **`inspectStyleRoles(checks)`**：读取指定选择器的计算后样式、可见性、视口命中与期望值匹配情况（现已扩展支持颜色、圆角、字号、字重、行高、字距、阴影、边框宽度、内边距、间距、`font-variant-numeric`、`backdrop-filter` 等全套微质感属性；支持 `.75rem` 前导点小数，归一化探针自动同步目标元素计算字号与字族，使无单位 `line-height` 与 `em` `letter-spacing` 可按真实字号精确比对）：

    inspectStyleRoles([{ id: "balance-num", selector: ".balance-value", property: "font-variant-numeric", expected: "tabular-nums", source: "craft-token" }])

- **`inspectAestheticCraft(options)`** 在当前文档和当前状态返回以下复核线索，先确认 `rootMatched`。
  1. **圆角关系（`concentricRadiiIssues`）**：比较贴边矩形父子左上圆角与父级内边距；已自动排除 `>=999px` 胶囊、圆形徽标及非贴角元素，仍需结合实际几何复查。
  2. **操作组对齐（`actionGroupAlignmentIssues`）**：检查 flex 容器第一行候选控件（含原生按钮/链接/输入/选择/`summary` 及 `[role="button"|"tab"|"switch"]`）的高度与垂直中心（已排除“多行摘要块 + 行尾窄动作按钮”的内容行）；不覆盖所有布局和换行。
  3. **数字等宽（`missingTabularNums`）**：通过金额、百分比、千分位、倒计时（`12:34`）与比分（`3/20`，排除年份斜杠日期）文本筛选含直接文本节点及紧凑拆标签金额的可见元素，检查 `tabular-nums` 或名称含 mono 的字体；不能识别所有动态值，也不能证明字体实际等宽。
  4. **操作数量（`hickChunkingIssues`）**：只统计 flex 容器首行的候选控件，超过四项提示复查，不能识别同级语义或证明决策困难。
  5. **宽文本（`fovealMeasureIssues`）**：只筛选至少 100 字符且容器宽于 780px 的 P/ARTICLE/BLOCKQUOTE；不能等价为实际行长、70ch 或阅读疲劳，与第 4、10 项各截取前十条。
  6. **过小文字（`subMinimumTextIssues`）**：筛选计算字号小于 `11px` 的含可见非空直接文本节点元素（含带 `<br>` 或内联图标的混合节点，排除 `.sr-only`/`aria-hidden`；前 15 条）。
  7. **过小热区（`undersizedTargetIssues`）**：筛选渲染盒小于 `24 × 24 CSS px` 的非行内交互控件（复选框/单选框会合并评估包裹它的可见 `<label>` 点击热区；前 15 条），作为 WCAG 2.5.8 复查线索（未自动计算间距例外）。
  8. **隐式溢出裁切（`clippedOverflowIssues`）**：筛选未声明 `text-overflow: ellipsis` 但 `overflow-x/y` 为 `hidden` 或 `clip` 且发生内容溢出的可见容器，以及原生单行 `<select>` 当前选中项被原生下拉箭头挤压截字（`reason: "native-select-text-clipped"`；已自动排除标记 `aria-hidden="true"` 的纯装饰/位级滚动轨道节点，前 15 条）。
  9. **同容器重名动作（`duplicateActionLabels`）**：筛选同容器或同组相邻卡片内出现多个完全相同文案的可见按钮/链接（排除纯数字分页、`nav` 及具备各自独立标题的 `>=3` 张多实体数据卡片单一详情入口，前 15 条）。
  10. **工具栏多行折行（`wrappedToolbarIssues`）**：筛选横排 `header`、`nav`、`[role="toolbar"]` 或名称含 `toolbar`/`topbar`/`header`/`tabbar` 的 flex 容器内控件发生多行折行的候选（前 10 条）。
  11. **`[hidden]` 失效覆盖（`hiddenAttributeOverrides`）**：筛选声明了 HTML `hidden` 属性但计算样式 `display` 未设为 `none` 且仍占用渲染尺寸的元素（前 15 条）。
  12. **流内隐态占高（`invisibleFlowSpaceIssues`）**：筛选处于 `static`/`relative`/`sticky` 文档流中、`opacity: 0` 或 `visibility: hidden` 且尺寸不小于 `24 × 24 CSS px` 的占位节点（排除脱离文档流且不拦截指针或无可见子节点的浮层容器，以及与可见兄弟同处同一 CSS Grid 格且标记 `aria-hidden="true"` 的防抖宽度锁定占位；前 15 条）。
  13. **浮层视口边缘裁切（`viewportClippedFloats`）**：按 `fixed` 与 `absolute` 真实包含块区分局部裁切容器，筛选与视口相交但左/上/右/下边缘超出视口边界的浮层或气泡（前 15 条）。
  14. **侧栏/分栏夹心子面板挤压坍塌（`collapsedSubpanelIssues`）**：检测未被样式隐藏（排除 `display: none`、`[hidden]`、闭合 `<details>` 及 `max-height: 0` 手风琴）、宽度 `>=100px` 且内容高度 `scrollHeight >= 80px`，但在弹性/网格纵向抢高中可见高度被挤压至 `<36px`（含 `0px`）的子面板或滚动区（前 15 条）。
  15. **触控容器暴露原生滚动槽（`exposedTouchScrollbarIssues`）**：同时检测高度 `<=180px` 且存在横向溢出的横向选择轨/胶囊条（`axis: "x"`），以及窄屏视口（`innerWidth <= 500`）下存在纵向溢出且裸露未定制宽原生滚动槽（`>=10px`、未声明 `scrollbar-width: none`/`thin`）的内部主滚动容器（`axis: "y"`，豁免 `6–8px` 细滑块与 `html/body` 根滚动、表格/代码块；前 15 条）。

静态脚本另输出 `fontSizeStepsPx`、字号总跨度与数量候选，不执行相邻层级判断，也不测量韦伯阈值。规则名 `weber-type-scale`、`hickChunkingIssues`、`fovealMeasureIssues` 为兼容保留。

### 文字、遮挡与状态复查

在授权的真实页面，先进入目标状态并等待界面稳定，再运行检查。下例选择器换成实际元素。每次切换主题、方案、对象或滚动后重新检查受影响区域。

    inspectAestheticCraft({ rootSelector: "body", state: "详情已展开", criticalSelector: ".amount, .submit" })

- `textOverlapIssues` 比较不同元素文字逐行渲染区域，给出相交位置和尺寸。排除隐藏内容及滚动容器裁掉的部分。标题紧排、字体留白、装饰穿插可能产生候选，结合截图核实实际字形。相同元素、不同固定层和未渲染内容需另查。
- `criticalSelector` 直接匹配重要文字元素或高频控件。`criticalClipIssues` 报告文字行框越出 hidden/clip 边界超过 2 CSS px 的候选，含竖排。行框与笔画边界不同，省略号、滚动区、画布、SVG 以及 `aria-hidden` 内的可见文字另验。用实际截图和标签边界复查坐标轴与图内读数，提供可访问的等价信息。为每个实际状态重跑，核对末字与容器。
- `textInspection.criticalTargets` 对前 15 个进入命中检查的重要控件给出外框宽高、当前可见框中心和中心命中（屏外为 null）。据此定位操作前后跳动和遮挡，不能据此推断热区边缘、可访问名称、是否真的可点击或熟练度。仍需操作一次。
- `textContrastIssues` 只估算可解析的不透明实色前景与祖先实色底（含 `rgb()`、`oklch()`、`color()` 等浏览器实色），按普通和大号文字分别比较。检查 `textInspection.contrastSkipped`。`pseudoLayer` 表示存在可能承载底色的大面积绝对定位伪元素，需看合成结果。图片、半透明、滤镜、阴影、伪元素、兄弟覆盖、原生控件和复杂合成需在实际画面测量，不能将跳过视为通过。
- `ellipsisReview` 单列真实溢出的省略号容器。用实际输入方式打开完整内容，核对是否同一对象。必须常显的金额、单位、风险等以需求为准，标题悬停不能替代触屏入口。
- `occlusionIssues` 检查当前视口内控件或文字行中心的指针命中。浮层可能有意阻挡底层。透明穿透层、边角遮挡与整页滚走不能靠中心命中判断，仍须滚动、打开菜单并实点。
- `state` 只标记调用方已进入的状态。记录本次版本、视口与滚动位置。检查 `criticalMatches` 和 `criticalRendered`，重要对象须直接匹配。新清单各保留至多 15 条，优先显示重要项。用 `textInspection.totals` 核对总数，`overlapBudgetReached` 为真时缩小区域继续检查。索引仅在当前渲染中有效，重绘后重新定位。

未找到根节点时脚本兼容回退到 body，`rootMatched` 为假，目标检查记未验证。空结果不代表整页通过。精确比对单项样式用 `inspectStyleRoles`。
