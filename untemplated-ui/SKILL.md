---
name: untemplated-ui
description: "Create or refine web UI, mobile and tablet interfaces, desktop web UI, plugin panels, and touchscreen WebView apps or prototypes with task-based visual hierarchy, navigation and touch ergonomics, offline StyleKit references, and scoped verification. Image generation remains separate."
---

# Untemplated UI

从用户要完成的事和最值得看的内容出发，设计、精修或检查真实界面。本文适用于 Web、桌面与移动端、平板、插件和触屏 WebView。单纯生成图片、后台逻辑或素材授权判断另行处理。

## 先确定范围和交付条件

- **只读诊断**只给位置、证据、影响和修正建议。**预览**只交付可查看的方案。**实装**沿用已有授权，结构重排、导航变化、信息删减、默认折叠或整体风格变化先展示预览。已确认方案无需再问。用户要独立 HTML 时，完整可运行的首版即可作为预览。
- **Track A · 存量优化**先走原任务，保留独立操作、字段、链接、草稿、共享状态与原有语义编码。小幅精修保留骨架、位置和主色。保功能焕新允许重排和升级控件。迁移前后逐项核对入口与结果。预览复用真实组件与基线，交付格式变化不扩大范围。邻页仅要求排查时，只报告。
- **Track B · 新建或完整重设计**先确定核心对象、首要动作和观察尺度。明确要求推翻旧版时，提取业务与保留项，重新组织信息和视觉，避免沿用旧预览骨架。应用结构重设先查[导航归属与跨端布局](references/craft-library/app-layout-and-ia-archetypes.md)。跨端共享数据语义。优先参考 Apple HIG，结合实际宿主、任务和输入方式调整。
- **交付前重查最后一次改动。** 修改控件、主题、布局或数据后，用交付版本重看受影响的视口与状态。首屏截图只覆盖当时的画面。每项关键要求都要有实际观察，缺证标为未验证。

### 存量 UI 改造力度确认（模糊需求才问）

用户只说美化且幅度影响结果时，简短说明“小幅精修保留布局与配色、保功能焕新允许重排、重新设计从头构图”，按现场推荐一档并确认一次。已指定范围就直接执行。明确免问或单轮无法问答且幅度未知时，默认保功能焕新并说明选择。只要几套配色、材质或局部布局，就只改变相应维度。

## 构思与选择

1. **工程底线。** 当前要求、适用的项目规则、保留项和无障碍要求先落实。关键数值、单位、来源、操作后果与错误信息可辨。选择改变后，逐处核算明细、总量、步骤文案与反馈。切到另一对象再返回，检查应保留的值与应复位的图标、可访问状态。危险操作防误触并明确确认，输入中保护草稿，避免整页滑动误切。
2. **先走一遍。** 设想没见过产品的人从首屏认出对象、做出第一步、看懂结果和撤回。再连续做两项，常用动作留在对象旁或稳定位置，能猜出其他含义的图标配短词。桌面看指针往返、按下与释放，手机看左右手和手势取消，平板看握持、分屏和外接输入。持续阅读或监看处稳定字列、单位与焦点。按需查[首次、连续操作与长看](references/craft-library/attention-and-input.md)。
3. **从内容决定构图。** 并排想两种都能用的画面。第一眼看见什么，哪处细节能让人认出这个产品？试换任务，观察放大的内容会挡住什么、紧凑后哪处差别消失。保留有效的动作位置与识别线索。小修直接解决局部问题。需要示范看[两组取舍](references/new-ui-design.md#同一任务换一种排法)或[操作对照](assets/ui-parts/compare.html)。[场景偏好](preferences/user-defaults.md)仅作起点。
4. **多方案先分清比较对象。** 配色或材质候选保持结构与数据一致。完整方案从各自最适合的用法出发，让组织方式、核心载体与视觉表达有实质区别。用户只要一份时只交一份。细则见[方案类型与取舍](references/craft-library/anti-collapse-and-divergence.md#先确定用户要比较什么)。

需要素材时，在技能根目录用 `node scripts/compose-ui.cjs --find 关键词` 找单件，`--read 编号` 取正文。运行样例先 `--list`，再 `--describe 名称`。按关系选，按设备调，没命中就沿用原组件或另做。只取本次需要的部分。

## 执行门禁

- **看得清。** 真实渲染后，缩小看重心与节奏，正常尺寸看正文、数值、图标、留白和领域细节。长页检查中段与结尾。用户指定图片或透明材质时，保留主体、工作区与实色回退，在真实合成背景上检查可读性。普通文字对比度以 4.5∶1 为底线，大号字与适用例外查[无障碍](references/accessibility.md)。
- **用得对。** 选一个有区分度的非默认值，沿实际动作核对输入、联动结果、返回与异常。重绘后重新定位元素，在可见状态测量。把查找与筛选叠加再改状态，检查下一项与撤销。用最长内容和极端值检查实际裁切边界。按需验窄窗、菜单、滚动、深浅主题。多方案逐版看成品，再逐对比较差异和切换前后状态。见[交互断言](references/interaction-assertions.md)和[验收路径](references/preview-and-verification.md#关键要求与验收对应)。
- **针对成品精修。** 优先修阻断、错值、重叠和遮挡，再修构图、字阶、色彩、状态和动效。空间运动跟随操作，颜色与透明度平稳变化，原位图标外框稳定，支持减少动态效果。已成熟部分保持不动。
- **检查与交付。** 新 HTML 交付前运行 `python scripts/score-style-source.py --html <页面路径> --check-aesthetics`。在真实浏览器的目标尺寸载入 `scripts/inspect-style-roles.js`，调用 `inspectAestheticCraft()` 并看实际画面。关键文字与高频按钮可用 `criticalSelector` 指定。离线交付先验证离线入口，受限时用仅绑定回环地址的临时 HTTP 服务，注明差异并关闭。工具不可用时说明未测范围。遇到告警或取证争议再查[风格证据与评价](references/style-evaluation.md)。脚本不能判定美感。
- 交付指明入口、实际验证的版本与状态、关键取舍和剩余缺口。结果区分通过、失败、未验证、有理由的不适用。复杂多轮任务可用[审查模板](assets/review-template.md)。保留有效证据，只重跑失效部分。

## 按需专题路由

按当前决策定位标题、锚点或关键词。工具分页时核对返回范围是否包含目标段，缺哪段补哪段。复用仍有效的上下文。

| 当前需要 | 读取位置 |
| --- | --- |
| 选载体、动作、表面、明暗，复用可运行部件 | [搭配与导出](references/craft-library/README.md#按任务取用运行样例) · [离线组合预览](assets/ui-parts/index.html) |
| 品牌展示、文化内容、原创主视觉、个性化构图 | [内容与构图](references/new-ui-design.md#从内容构思画面) |
| 领域色板、中英排印、HIG 规范与视觉标尺 | [色彩与字体](references/craft-library/chromatic-and-type-systems.md) · [设计规范](references/design-standards.md) |
| 图标、控件层级、离线 SVG、手势与过渡 | [表面与控件](references/craft-library/surface-icon-and-control-primitives.md) · [动效配方](references/craft-library/motion-and-gesture-recipes.md) |
| 行宽、层次、留白、双栏、触屏、断框与遮挡 | [空间与布局](references/space-and-layout.md) · [溢出与回归](references/overflow-and-regression.md) |
| 工具栏、表单、弹层、选区、动态列表与文案 | [组件与状态](references/components-and-states.md) |
| 取现成素材、像素、馆藏、纸纹或彩色玻璃 | `node scripts/compose-ui.cjs --studies 关键词` 筛选，`--study 名称` 查限制。见[取用与组合](references/craft-library/selected-studies.md) · [三景玻璃交互](assets/studies/glass.html) |
| 参考图、壁纸与玻璃 | [参考与材质](references/reference-and-material.md) · 指定 OneMoreThink 时查[官方组件、源码与节奏](references/liquid-glass-ui-samples.md) |
| 多版、跨端、迁移、截图与实际入口 | [预览与验证](references/preview-and-verification.md#按场景读取) · [跨端对照](references/cross-platform-parity.md) |
| 需要具体风格规格、组件或配色参考 | [StyleKit 指南](references/stylekit/guide.md) · [筛选矩阵](references/stylekit/preferences/curated-taste-matrix.md)，仅读命中项，实际引用前核对对应规格 |
| 反复返工或追溯依据 | [按症状查案例](references/casebook.md) · [设计理念](DESIGN_PHILOSOPHY.md) |
