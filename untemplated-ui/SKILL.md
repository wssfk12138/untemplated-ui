---
name: untemplated-ui
description: "Create or refine web UI, mobile and tablet interfaces, desktop web UI, plugin panels, and touchscreen WebView apps or prototypes with task-based visual hierarchy, navigation and touch ergonomics, offline StyleKit references, and scoped verification. Image generation remains separate."
---

# Untemplated UI

从用户要完成的事和最值得看的内容出发，设计、精修或检查真实界面。本文适用于 Web、桌面与移动端、平板、插件和触屏 WebView。单纯生成图片、后台逻辑或素材授权判断另行处理。

## 先确定范围和交付条件

- **只读诊断**只给位置、证据、影响和修正建议。**预览**只交付可查看的方案。**实装**沿用已有授权，结构重排、导航变化、信息删减、默认折叠或整体风格变化先展示预览。已确认方案无需再问。用户要独立 HTML 时，完整可运行的首版即可作为预览。
- **Track A · 存量优化**先走原任务，保留独立操作、字段、链接、草稿、共享状态与原有语义编码。小幅精修保留骨架、位置和主色。保功能焕新允许重排和升级控件。迁移前后逐项核对入口与结果。预览复用真实组件与基线，交付格式变化不扩大范围。邻页仅要求排查时，只报告。
- **Track B · 新建或完整重设计**先确定核心对象、首要动作和观察尺度。明确要求推翻旧版时，提取业务与保留项，重新组织信息和视觉，避免沿用旧预览骨架。应用结构重设先查[导航归属与跨端布局](references/craft-library/app-layout-and-ia-archetypes.md)。跨端可共享数据与视觉语言，分别设计桌面并行操作和触屏路径。
- **交付前重查最后一次改动。** 修改控件、主题、布局或数据后，用交付版本重看受影响的视口与状态。首屏截图只覆盖当时的画面。每项关键要求都要有实际观察，缺证标为未验证。

### 存量 UI 改造力度确认（模糊需求才问）

用户只说美化且幅度影响结果时，简短说明“小幅精修保留布局与配色、保功能焕新允许重排、重新设计从头构图”，按现场推荐一档并确认一次。已指定范围就直接执行。明确免问或单轮无法问答且幅度未知时，默认保功能焕新并说明选择。只要几套配色、材质或局部布局，就只改变相应维度。

## 构思与选择

1. **工程底线。** 当前要求、适用的项目规则、保留项和无障碍要求先落实。关键数值、单位、来源、操作后果与错误信息可辨。选择改变后，逐处核算明细、总量、步骤文案与反馈。切到另一对象再返回，检查应保留的值与应复位的图标、可访问状态。危险操作防误触并明确确认，输入中保护草稿，避免整页滑动误切。
2. **设计判断。** 确定用户第一眼需要看到什么、下一步做什么。观察形态、时间、空间或关系中哪一个最能解释内容，用它组织构图。对照场景可并置两个相关焦点。导航与高频动作位置稳定，减少重复入口和无用说明。紧凑工具区保留可辨边界和命中面积，持续阅读区留足行宽与节奏。以 Apple HIG 为优先参考，结合目标平台与实际操作。
3. **可替换偏好。** 未指定方向时按[场景与默认偏好](preferences/user-defaults.md)选起点。先做[新建构图或存量焕新](references/new-ui-design.md)的相关段，再按需要组合[布局、材质、色彩、排印、图标与动效](references/craft-library/README.md)。用内容解释选择，避免凭习惯套固定风格。尺寸、色板、家族与密度示例可调整。局部修补直达相关专题，无需逐维声明、凑够文件数或向用户展示内部计划。
4. **多方案先分清比较对象。** 配色或材质候选保持结构与数据一致。完整方案从各自最适合的用法出发，让组织方式、核心载体与视觉表达有实质区别。用户只要一份时只交一份。细则见[方案类型与取舍](references/craft-library/anti-collapse-and-divergence.md#先确定用户要比较什么)。

## 执行门禁

- **看得清。** 真实渲染后，缩小看重心与节奏，正常尺寸看正文、数值、图标、留白和领域细节。长页检查中段与结尾。用户指定图片或透明材质时，保留主体、工作区与实色回退，在真实合成背景上检查可读性。普通文字对比度以 4.5∶1 为底线，大号字与适用例外查[无障碍](references/accessibility.md)。
- **用得对。** 选一个有区分度的非默认值，沿实际动作核对输入、联动结果、返回与异常。重绘后重新定位元素，在可见状态测量。检查窄边界、菜单展开、滚动到底、对象切换及适用的深浅主题。多方案逐版看成品，再逐对比较差异和切换前后状态。见[交互断言](references/interaction-assertions.md)和[验收路径](references/preview-and-verification.md#关键要求与验收对应)。
- **针对成品精修。** 优先修阻断、错值、重叠和遮挡，再修构图、字阶、色彩、状态和动效。空间运动跟随操作，颜色与透明度平稳变化，原位图标外框稳定，支持减少动态效果。已成熟部分保持不动。
- **检查与交付。** 新 HTML 交付前运行 `python scripts/score-style-source.py --html <页面路径> --check-aesthetics`。在真实浏览器的目标尺寸载入 `scripts/inspect-style-roles.js`，调用 `inspectAestheticCraft()` 并看实际画面。离线交付先验证离线入口，受限时用仅绑定回环地址的临时 HTTP 服务，注明差异并关闭。工具不可用时说明未测范围。按[风格证据与评价](references/style-evaluation.md)处理候选告警，脚本不代替视觉与操作判断。
- 交付指明入口、实际验证的版本与状态、关键取舍和剩余缺口。结果区分通过、失败、未验证、有理由的不适用。复杂多轮任务可用[审查模板](assets/review-template.md)。保留有效证据，只重跑失效部分。

## 按需专题路由

按当前决策定位标题、锚点或关键词。工具分页时核对返回范围是否包含目标段，缺哪段补哪段。复用仍有效的上下文。

| 当前需要 | 读取位置 |
| --- | --- |
| 品牌展示、文化内容、原创主视觉、个性化构图 | [内容与构图](references/new-ui-design.md#从内容构思画面) |
| 视觉参数、排印、深浅主题 | [设计规范](references/design-standards.md) · [色彩与字体](references/craft-library/chromatic-and-type-systems.md) |
| 图标、控件层级、离线 SVG、手势与过渡 | [表面与控件](references/craft-library/surface-icon-and-control-primitives.md) · [动效配方](references/craft-library/motion-and-gesture-recipes.md) |
| 行宽、层次、留白、双栏、触屏、断框与遮挡 | [空间与布局](references/space-and-layout.md) · [溢出与回归](references/overflow-and-regression.md) |
| 工具栏、表单、弹层、选区、动态列表与文案 | [组件与状态](references/components-and-states.md) |
| 参考图、壁纸与玻璃 | [参考与材质](references/reference-and-material.md) · 指定 OneMoreThink 时查[官方组件、源码与节奏](references/liquid-glass-ui-samples.md) |
| 多版、跨端、迁移、截图与实际入口 | [预览与验证](references/preview-and-verification.md#按场景读取) · [跨端对照](references/cross-platform-parity.md) |
| 需要具体风格规格、组件或配色参考 | [StyleKit 指南](references/stylekit/guide.md) · [筛选矩阵](references/stylekit/preferences/curated-taste-matrix.md)，仅读命中项，实际引用前核对对应规格 |
| 反复返工或追溯依据 | [按症状查案例](references/casebook.md) · [设计理念](DESIGN_PHILOSOPHY.md) |
