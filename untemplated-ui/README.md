# Untemplated UI

帮助 AI 编程助手（如 ChatGPT Desktop Agent、Codex、Claude Code、Gemini 等）完成**存量界面的微质感精修（Track A）**与**新界面/多方案的破定式创作（Track B）**，诊断空间、溢出、交互状态和预览落地偏差，并在授权范围内完成 UI 实现与三级质量验收（Floor / Reflex / Finish）。适用于 Web、移动端/平板、桌面端应用、插件面板和触屏 WebView；内置全量筛查分级的 StyleKit 风格素材库（148 条风格素材，MIT）与自研**高阶品味与去卡片化器物素材库（Craft Library）**，让模型跳出“万物皆圆角白卡”与“夜航/拾X/隐X”等后训练固化模板。

## 核心特性

1. **双轨制执行分流 + 反定式破局协议（Dual-Track & Anti-Collapse）**
   - **Track A（存量 UI 优化轨 — 小幅精修 / 保功能焕新）**：针对已有项目的设置面板、悬浮监控卡、刷题工作台等，在需求模糊时先以简约 3 档说明确认改造力度——**小幅精修**保留既有 DOM 骨架与配色做微创提质；**保功能焕新** 100% 锁死原有功能、独立动作、字段与高辨识度数据编码，但放开布局重组、控件升级与风格/器物焕新；推翻结构与风格则转入 Track B 重新设计。
   - **Track B** 从业务对象和使用目标构思画面。完整方案分别验证使用取舍、单套质量与切换连续性。仅要求配色或材质时固定其他维度。
2. **6 维组合式设计语言（Craft Library）+ 148 款 StyleKit 拆件词典**
   - [设计对照](assets/ui-parts/compare.html)用同一批内容试三种构图。先做任务，再看不同取舍。图表可从本机 JSON 读入数据生成独立页面，支持缺测与不等间隔时点。
   - [同一任务的三种排法](assets/ui-parts/compare.html)可切换图文比例、中文排印和动作位置，保留已选项目。用 `node scripts/compose-ui.cjs --find 搜索` 检索单件，`--read icon-search` 只读相关条目。
   - [选材图册](assets/studies/index.html)包括像素手记、油画导览、纸上批注、数据观测台。另有[三景液态玻璃](assets/studies/glass.html)。[按任务取一件](references/craft-library/selected-studies.md)，保留[来源、改动与许可](assets/studies/CREDITS.txt)。第三方授权只适用于相应文件。
   - [组合素材](assets/ui-parts/index.html)含植物图版、潮位读数、海岸取景与打样清单。读数可换成一至两列同单位的本地 JSON。直接在本地打开并切换、操作、下载，或按[搭配说明](references/craft-library/README.md#按任务取用运行样例)导出单文件或嵌入片段。
   - `references/craft-library/` 按任务和搭配条件组织专题：组合语法总控、**Apple HIG 应用宏观布局拓扑与 IA 去重（`app-layout-and-ia-archetypes.md`，含 `A1–A5` macOS/iOS/Liquid Glass 异构骨架与 IA 去重四红线）**、反定式正交矩阵、8 大去卡片化器物、12 套实测色板与 3 套深浅成对玻璃四槽色板（含着色主按钮）及 6 套字体栈和字阶示例、7 类表面材质（`M1–M7`）、3 款复合控件原子与 `.filter-chip` 静态边界芯片及 28 个统一离线 SVG 图标与 L1–L4 图标/手势降噪原子库、**15 套物理动效与触屏手势配方库（含液态玻璃黏滞流体与 `Fluid`/`Quick` 双节奏物理、CSS `linear()` 弹簧、跟手切卡状态机、等高 `1em` 音频声波、原位三态异步按钮与轨道滑动确认）**，以及 20 款领域任务加速器。
   - `references/stylekit/preferences/curated-taste-matrix.md` 将 148 款上游 StyleKit 筛分为 Tier S（36 款，6 大生产力审美家族）、Tier A（31 款）、Tier B（23 款）与 Tier X（58 款默认隔离池），作为按维拆件参考词典而非整套模板。
3. **8 条量化微质感转换律 + 本地 HTTP 真图门禁 + 双检查脚本**
   - 将抽象的“美观与内行感”转化为可检验的 CSS 与几何关系，并规定 `file://` 受阻时的零安装本地 HTTP 真实视口取证门禁（严禁 `jsdom` 或假 DOM 盲测）。
   - `scripts/score-style-source.py` 支持 `--html`、`--css` 和 `--check-aesthetics`。浏览器端 `inspectAestheticCraft()` 另查实际几何、文字重叠、实色对比度、省略内容和中心命中。详见[检查范围与限制](references/style-evaluation.md#文字遮挡与状态复查)。

## 人体工学与设计参数补充

- 按任务核对阅读行宽（含中文 `em` 版心起点）、字号变化后的重排、高频操作位置、实际命中区、图形状态与必要标签，以及操作分组的可发现性。
- 增加 OKLCH 配色与暗色极性对比思路、字阶与间距组织、两套明暗 CSS 变量模板；按项目已有 tokens 映射，不把模板值当作官方阈值。
- 静态脚本新增字号分布候选、独立 CSS 扫描与 `transition: all` / `100vh` / `hidden-display-override` / `multiline-mark-box-break` 提示；浏览器脚本新增操作组数量、宽文本、过小字、过小热区、隐式裁切、同容器重名按钮、工具栏折行、`[hidden]` 失效、流内透明占位与浮层视口裁切候选，并排除隐藏祖先；所有输出均需结合真实操作和画面复核。
- [设计理念与证据边界](DESIGN_PHILOSOPHY.md) 说明规则、代码模板和观察工具如何配合，不承诺跨模型的确定性美学提升。

## 使用入口与目录

从 [SKILL.md](SKILL.md) 确定范围和验证目标，按需定位相应专题。

- `SKILL.md`：双轨执行分流、前置防错与反平庸约束、按需专题路由与轻量化执行门禁。
- [场景偏好](preferences/user-defaults.md) 包括工具、展示、文化内容与个性化方向。
- `references/design-standards.md`：Apple HIG（macOS / iOS / Liquid Glass）优先原则与 **8 条量化微质感转换律（Aesthetic Craft Tokens）**。
- [Liquid Glass UI 逐组件对照](references/liquid-glass-ui-samples.md)：21 个 OneMoreThink 官方演示的单文件预览、固定版本源码包与关键手势。
- [新界面与存量改造](references/new-ui-design.md) 讲解业务对象、构图、跨端适配与成品精修。
- `references/craft-library/`：6 维组合式设计语言与原子素材库，入口见 [README.md](references/craft-library/README.md)（含 4 条搭配语法、`A1–A5` Apple HIG 应用宏观布局拓扑与 IA 去重四红线、反定式矩阵、8 类器物、12 套色板/6 套字阶、7 类表面材质、3 款复合控件原子与 `.filter-chip` 及 28 个极简图标与 L1–L4 降噪原子、15 套物理动效与跟手手势配方含液态玻璃黏滞流体与 `Fluid`/`Quick` 双节奏物理、20 款任务加速器）。
- `references/style-evaluation.md`：四层取证体系、三级美学门禁（Floor / Reflex / Finish）与检查脚本说明。
- `references/space-and-layout.md`、`references/components-and-states.md`、`references/overflow-and-regression.md`、`references/accessibility.md`、`references/preview-and-verification.md`、`references/interaction-assertions.md`、`references/cross-platform-parity.md`、`references/reference-and-material.md`：空间诊断、组件状态、无障碍、跨端对照与预览验证专题。
- `references/casebook.md` 与 `references/cases/`：C01–C26 独立匿名化排障案例，按症状按需读取。
- `scripts/score-style-source.py` 与 `scripts/inspect-style-roles.js`：源码静态美学初筛（HTML/CSS）与浏览器渲染样式/微质感几何检查助手。
- `assets/review-template.md` 提供可选简记与多轮审查模板。
- `references/stylekit/`：内置 148 条风格素材库，入口见 [guide.md](references/stylekit/guide.md)，四级品味筛选见 [curated-taste-matrix.md](references/stylekit/preferences/curated-taste-matrix.md)，选型默认见 [selection-defaults.md](references/stylekit/preferences/selection-defaults.md)，来源与许可见 [NOTICE.md](references/stylekit/NOTICE.md)。
- `agents/openai.yaml`：skill 展示元数据。

## 案例与许可

案例正文自包含，不依赖私人对话地址或个人设备文件。历史经验摘要与独立复现实验须明确区分；原始记录未随包提供时，不声称读者可直接复验历史结论。新增或更新案例请遵循 [案例维护约定](references/casebook.md#新增与更新案例)。

Untemplated UI 本体采用 [MIT 许可证](LICENSE)。第三方素材各自适用随附的许可。`references/stylekit/` 内的 StyleKit 素材按 MIT 许可（Copyright (c) 2026 AnxForever）分发，转载时须保留其归属声明；Liquid Glass UI 示例所带源码、运行依赖和字体的许可见 [随附声明](assets/liquid-glass-notices.txt)；选材图册与三景玻璃各单项素材的来源、改动及许可见 [选材声明](assets/studies/CREDITS.txt)。
