# 色彩角色与中英混排

`P01–P12` 是实色起点，`G01–G03` 是成对的玻璃配色，`T01–T06` 是字体栈。选一组与内容相符的参数试排，品牌和无障碍约束优先。

先看内容的明暗分布、大面积底色和视觉焦点。品牌与关键动作可共享强调色，警告与异常须有额外形状或文字线索。按实际面积调饱和度，分别验证浅色和深色。显式切换主题时检查内层旧变量、禁用态、选中态、浮层与输入文字的最终计算颜色。

中文标题按语义组断行，给计量单位、符号与数字留出共同空间。混排时检查基线、字面大小、标点和离线回退。先测试最长标签与变化中的数字，再调字号。只比较布局时保留色板，多套完整设计见[选择范围](anti-collapse-and-divergence.md#先确定用户要比较什么)。

---

## 一、 12 套领域色板

下表按 WCAG 相对亮度公式计算，显示值向下保留两位。正文、次级及强调文字分别取三块实色底上的最低值。按钮比较按钮字与实色主色。没有计入透明、叠加、阴影和禁用态。普通强调文字以 4.5∶1 为下限。

**两处需要分色。** P01、P07 的原主色适合按钮填充。若在 `subtle` 上用作普通小字，分别改用 `--accent-text: #BB2D1C`（4.96∶1）和 `--accent-text: #A34908`（4.86∶1），或沿用正文色。表内保留原值以便识别风险。

| 编号与名称 | 适用领域与材质意象 | 三层底色 (`canvas` / `surface` / `subtle`) | 文字阶梯 (`ink` / `muted`) | 主色与按钮字 (`accent` / `on-accent`) | 实测最低对比度 |
| --- | --- | --- | --- | --- | --- |
| **`P01` 瑞士石墨与朱砂**<br>*(Swiss Graphite & Vermilion)* | 运维矩阵、瑞士网格、精密对账、硬核时间块 | `#F4F4F1` / `#FFFFFF` / `#EAEAE5` | `#141413` / `#52524E` | `#C8321E` / `#FFFFFF` | 正文 `15.27:1` · 次级 `6.50:1` · 强调文字 `4.42:1` · 按钮 `5.34:1` |
| **`P02` 雪花石膏与档案钴蓝**<br>*(Alabaster & Archival Cobalt)* | 多源配置、API 台账、跨端系统工具、法规索引 | `#F5F7FA` / `#FFFFFF` / `#EBF0F6` | `#111927` / `#475569` | `#1D4ED8` / `#FFFFFF` | 正文 `15.37:1` · 次级 `6.61:1` · 强调文字 `5.84:1` · 按钮 `6.70:1` |
| **`P03` 羊皮校样与勃艮第红**<br>*(Warm Vellum & Burgundy Proof)* | 合同脱敏校样、法考真题精读、人文批注手稿 | `#F7F3ED` / `#FFFDF9` / `#EDE6DC` | `#1E1916` / `#5C534C` | `#8F1D2C` / `#FFFFFF` | 正文 `14.05:1` · 次级 `6.06:1` · 强调文字 `7.12:1` · 按钮 `8.82:1` |
| **`P04` 工程制图纸与青石蓝**<br>*(Drafting Paper & Blueprint Slate)* | 网络探针、架构拓扑、测试诊断、工程台账 | `#EEF3F8` / `#F9FBFD` / `#E1EAF3` | `#0F2238` / `#415872` | `#0B5CAB` / `#FFFFFF` | 正文 `13.21:1` · 次级 `6.02:1` · 强调文字 `5.51:1` · 按钮 `6.70:1` |
| **`P05` 电子墨水哑光灰**<br>*(E-Ink Matte & Carbon Ink)* | 长时间零干扰阅读、背题卡片、极简写作台 | `#ECEBE6` / `#F5F4F0` / `#DFDDD6` | `#121211` / `#4D4C48` | `#262624` / `#F5F4F0` | 正文 `13.79:1` · 次级 `6.32:1` · 强调文字 `11.15:1` · 按钮 `13.77:1` |
| **`P06` 北欧桦木与深松绿**<br>*(Nordic Birch & Deep Pine)* | 日课复盘、自然观察库（配无框结构，禁套俗套圆角卡） | `#F3F5F2` / `#FAFBFA` / `#E6EAE4` | `#162019` / `#4A594E` | `#1F5C3A` / `#FFFFFF` | 正文 `13.75:1` · 次级 `6.09:1` · 强调文字 `6.51:1` · 按钮 `7.92:1` |
| **`P07` 钛雾灰与信号琥珀**<br>*(Titanium Mist & Signal Amber)* | 录屏场记、音频时码台、硬件参数监控、浮动插件 | `#F1F3F5` / `#FFFFFF` / `#E5E8EC` | `#15191E` / `#4E5661` | `#B45309` / `#FFFFFF` | 正文 `14.36:1` · 次级 `6.04:1` · 强调文字 `4.08:1` · 按钮 `5.02:1` |
| **`P08` 素瓷白与靛青账册**<br>*(Porcelain & Indigo Ledger)* | 账单统计、模型档位对比、传输队列、知识图谱 | `#F6F6F9` / `#FFFFFF` / `#ECECF3` | `#161626` / `#505068` | `#3730A3` / `#FFFFFF` | 正文 `15.17:1` · 次级 `6.64:1` · 强调文字 `8.44:1` · 按钮 `9.93:1` |
| **`P09` 工作室暖石与赭石棕**<br>*(Studio Stone & Umber)* | 素材画册、播客逐字稿、创意策展、个人知识集 | `#F3EFEA` / `#FCFBF9` / `#E7E0D6` | `#211C18` / `#5E534B` | `#9A3412` / `#FFFFFF` | 正文 `12.88:1` · 次级 `5.69:1` · 强调文字 `5.57:1` · 按钮 `7.30:1` |
| **`P10` 碳黑仪器与冰青光（暗色）**<br>*(Carbon Instrument & Crisp Cyan)* | 暗色连通性测速、实时流监控、高频 HUD 挂件 | `#0D1014` / `#151A21` / `#1E252F` | `#EDF2F7` / `#94A3B8` | `#38BDF8` / `#090D12` | 正文 `13.70:1` · 次级 `6.01:1` · 强调文字 `7.20:1` · 按钮 `9.09:1` |
| **`P11` 黑曜台账与暖金刻度（暗色）**<br>*(Obsidian Ledger & Warm Gold)* | 暗色音频剪辑轨、夜间审阅模式、精密金融终端 | `#111110` / `#1A1918` / `#242321` | `#F3F1EC` / `#A6A29A` | `#F59E0B` / `#111110` | 正文 `13.91:1` · 次级 `6.17:1` · 强调文字 `7.31:1` · 按钮 `8.79:1` |
| **`P12` 深岩灰与冷堇脉冲（暗色）**<br>*(Deep Slate & Violet Pulse)* | 暗色开发插件、多模型推理监控、时间轴分析台 | `#0F111A` / `#171A26` / `#212536` | `#EEF0F8` / `#9AA1B9` | `#A78BFA` / `#0F111A` | 正文 `13.34:1` · 次级 `5.91:1` · 强调文字 `5.58:1` · 按钮 `6.91:1` |

### 标准 CSS 变量落地模板（含柔和语义状态色，避免刺眼纯色底）

```css
:root {
  /* 以 P02 雪花石膏与档案钴蓝为例，按上表替换对应色值 */
  --bg-canvas: #f5f7fa;
  --bg-surface: #ffffff;
  --bg-subtle: #ebf0f6;
  --text-ink: #111927;
  --text-muted: #475569;
  --accent: #1d4ed8;
  --accent-text: var(--accent); /* P01 浅灰底/胶囊字改 #bb2d1c，P07 改 #a34908 */
  --text-on-accent: #ffffff;
  --accent-soft: color-mix(in srgb, var(--accent) 11%, transparent);

  /* 兼容旧变量别名 */
  --text-primary: var(--text-ink);
  --text-secondary: var(--text-muted);
  --accent-primary: var(--accent);

  /* 柔和微边框与低饱和语义状态色（10%-14% 底色 + 深色高对比状态字） */
  --border-subtle: rgba(15, 23, 42, 0.08);
  --border-strong: rgba(15, 23, 42, 0.16);
  --status-ok-bg: rgba(21, 128, 61, 0.11);
  --status-ok-fg: #166534;
  --status-warn-bg: rgba(180, 83, 9, 0.12);
  --status-warn-fg: #92400e;
  --status-warn-border: rgba(180, 83, 9, 0.35);
  --status-err-bg: rgba(185, 28, 28, 0.11);
  --status-err-fg: #991b1b;
}
/* 全局 [hidden] 防覆盖底线 */
[hidden] { display: none !important; }
```

### 深浅主题与玻璃底色

1. **面板**。连续阅读、表格、参数和精确对比优先保留稳定底色。指定透明时优先保证文字与对象仍能一同辨认。
2. **浮层**。浮动控件可露出底图。文字菜单的背景应能隔开下层文字。桌面、移动、电量节省及不支持滤镜时分别看。
3. **边缘**。按背景试亮边或暗边，避免浮层与底图相融。过量描边和叠影会分散注意。
4. **主按钮**。下表正文、次级文字均取三种实色底上的最小值。主按钮一项先将半透背景按给定透明度与三个底板分别做 sRGB 通道混合，再取白字最低对比。数值向下保留两位。高光、过渡、菜单、底图和真实折射要另测，尤其是文字经过亮斑时。实色回退随品牌选取。

| 编号与成对名称 | 适用场景 | 三层底板 (`canvas` / `surface` / `subtle`) | 文字阶梯 (`ink` / `muted`) | 控件玻璃 / 浮层玻璃 (`control` / `overlay`) | 着色玻璃主按钮 (`--glass-accent-bg` + 白字) | 实测最低对比度 |
| --- | --- | --- | --- | --- | --- | --- |
| **`G01-Light` 冰川银与深海蓝** | 跨端工具、桌面探针、控制舱（浅色） | `#F2F4F7` / `#FFFFFF` / `#E6ECF2` | `#111827` / `#475569` | `rgb(255 255 255 / 74%)` / `rgb(250 252 255 / 88%)` | `rgb(11 88 166 / 90%)` + `#FFFFFF` | 正文 `14.90:1` · 次级 `6.36:1` · 主按钮 `5.67:1` |
| **`G01-Dark` 玄武黑与冰海蓝** | 跨端工具、桌面探针、控制舱（深色） | `#0C0E12` / `#151921` / `#1E2430` | `#F1F5F9` / `#94A3B8` | `rgb(26 32 44 / 68%)` / `rgb(20 24 33 / 88%)` | `rgb(23 105 199 / 88%)` + `#FFFFFF` | 正文 `14.19:1` · 次级 `6.06:1` · 主按钮 `6.16:1` |
| **`G02-Light` 雾石英与松石青** | 连通测速、状态流、音频浮岛（浅色） | `#F1F5F4` / `#FAFCFB` / `#E3ECEA` | `#102321` / `#435B58` | `rgb(255 255 255 / 76%)` / `rgb(249 252 251 / 88%)` | `rgb(12 98 91 / 90%)` + `#FFFFFF` | 正文 `13.58:1` · 次级 `6.06:1` · 主按钮 `5.72:1` |
| **`G02-Dark` 深礁灰与深翠青** | 连通测速、状态流、音频浮岛（深色） | `#0B1111` / `#131C1C` / `#1B2727` | `#ECFDF5` / `#95B0AC` | `rgb(22 34 34 / 68%)` / `rgb(17 26 26 / 88%)` | `rgb(13 122 110 / 88%)` + `#FFFFFF` | 正文 `14.59:1` · 次级 `6.64:1` · 主按钮 `5.95:1` |
| **`G03-Light` 暖云母与勃艮第** | 策展画册、播客控制条、精读浮层（浅色） | `#F5F3F0` / `#FDFCFB` / `#EAE5DF` | `#1C1917` / `#57534E` | `rgb(255 253 250 / 76%)` / `rgb(252 250 247 / 88%)` | `rgb(143 29 44 / 90%)` + `#FFFFFF` | 正文 `13.96:1` · 次级 `6.09:1` · 主按钮 `7.17:1` |
| **`G03-Dark` 曜石褐与暗绯红** | 策展画册、播客控制条、精读浮层（深色） | `#110F10` / `#1A1618` / `#241F22` | `#F5F1F3` / `#A89FA4` | `rgb(34 27 31 / 68%)` / `rgb(25 20 23 / 88%)` | `rgb(176 42 67 / 88%)` + `#FFFFFF` | 正文 `14.49:1` · 次级 `6.30:1` · 主按钮 `7.33:1` |

```css
/* 成对玻璃色槽即用模板（以 G01 冰川银 / 玄武黑为例） */
:root {
  color-scheme: light;
  --bg-canvas: #f2f4f7;
  --bg-surface: #ffffff;
  --bg-subtle: #e6ecf2;
  --text-ink: #111827;
  --text-muted: #475569;
  --accent: #0b58a6;
  --text-on-accent: #ffffff;
  --glass-control-bg: rgb(255 255 255 / 74%);
  --glass-overlay-bg: rgb(250 252 255 / 88%);
  --glass-accent-bg: rgb(11 88 166 / 90%);
  --glass-border: rgba(15, 23, 42, 0.10);
  --glass-glint: rgba(255, 255, 255, 0.88);
  --glass-shadow: 0 8px 22px -12px rgba(37, 52, 78, 0.22);
}
[data-theme="dark"] {
  color-scheme: dark;
  --bg-canvas: #0c0e12;
  --bg-surface: #151921;
  --bg-subtle: #1e2430;
  --text-ink: #f1f5f9;
  --text-muted: #94a3b8;
  --accent: #1769c7;
  --glass-control-bg: rgb(26 32 44 / 68%);
  --glass-overlay-bg: rgb(20 24 33 / 88%);
  --glass-accent-bg: rgb(23 105 199 / 88%);
  --glass-border: rgba(255, 255, 255, 0.16);
  --glass-glint: rgba(235, 245, 255, 0.24);
  --glass-shadow: 0 8px 22px -12px rgba(0, 0, 0, 0.58);
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  :root, [data-theme="dark"] {
    --glass-control-bg: var(--bg-surface);
    --glass-overlay-bg: var(--bg-surface);
    --glass-accent-bg: var(--accent);
  }
}
```

---

## 二、阅读顺序与中文排印

先排一个真实标题、一段最难断开的正文和一行会变化的读数。字号与字重分工，扁平的标题层次可以先试换字重、字面宽度或留白。海报、说明文字和密集工作区按任务增减层次。小字不要代替空间取舍。

- **标题与插图**。先找主体轮廓留下的空处，再按语义把标题分组。宽屏可借留白形成短行，手机优先完整短语和自然换行。可在短语间用 `<wbr>`，只给短单位组用 `white-space:nowrap`。不要把整句锁进固定宽度或让单个标点独占末行。
- **正文与数据**。中文长文让段落、列表保持相近字面与行距。图签靠近对应细节。中英混排看基线与符号。数值与短单位一起换行，动态数字试等宽数字特性，换大数、负数和小数后复查列对齐。海报字可以放大，动作区仍保持熟悉且稳定。
- **实际验证**。测最窄布局、目标平台字体缺失时的回退与 200% 文字放大。看首尾字、分行、缩进、图注归属、选中态和操作是否仍在。图中文字与可访问替代各验一次。比较相同内容在[两类图文构图](../../assets/ui-parts/compare.html)中的表现。

### 1. 两种字阶起点

下面两段 CSS 分别演示工具和长文。复制需要的部分或沿用宿主令牌，像素注释按默认根字号 16px 换算。整页常规工具先用 4–5 档（单个卡片或子块内收敛在 3 档以内），标题有明确表达价值时允许独立比例（整页一般不超过 6 档）。不要让两份根样式相互覆盖。

```css
/* 档位 A：紧凑工具 / 探针 / 控制台 / 插件（示例） */
:root {
  --fs-xs: 0.75rem;    /* 12px：表头标签、胶囊角标、辅助时间戳 */
  --fs-sm: 0.875rem;   /* 14px：紧凑列表正文、控件文案、表格单元格 */
  --fs-base: 0.9375rem;/* 15px：主说明正文、输入区 */
  --fs-lg: 1.125rem;   /* 18px：分区标题、主卡标题 */
  --fs-hero: 1.5rem;   /* 24px：核心指标 / 页面主标题（大屏可配 1.75rem） */
}

```

```css
/* 档位 B：沉浸阅读 / 错题精读 / 合同校样（示例） */
:root {
  --fs-xs: 0.75rem;    /* 12px：旁注编号、来源角标 */
  --fs-sm: 0.875rem;   /* 14px：目录摘要、边注正文、工具条 */
  --fs-base: 1rem;     /* 16px：长文阅读正文（配 line-height: 1.75–1.85） */
  --fs-lg: 1.25rem;    /* 20px：案例/章节主标题 */
  --fs-hero: 1.625rem; /* 26px：卷首标题 / 核心得分锚点 */
}
```

### 2. 六套本地字体回退顺序

| 编号与气质 | `--font-sans` / `--font-display` 离线字体栈 | 可选代码/终端等宽栈（先试正文 `tabular-nums`） | 适用器物 |
| --- | --- | --- | --- |
| **`T01` 现代中性精密栈** | `"Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", sans-serif` | 仅代码/终端/日志按需启用：`"JetBrains Mono", "SF Mono", "Cascadia Mono", Consolas, monospace` | 探针、控制台、插件 HUD |
| **`T02` 人文书卷衬线标题 + 清爽正文** | 标题：`"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", "SimSun", Georgia, serif`<br>正文：同 `T01` 无衬线 | 金额、编号和时长优先沿用正文，按需开 `tabular-nums` | 法考错题本、文献边注页、播客文稿 |
| **`T03` 严肃公文校样栈** | 正文：`"PingFang SC", "Microsoft YaHei", system-ui, sans-serif`<br>条款编号/金额：强制 `tabular-nums` | 仅原始日志/代码按需启用：`"SF Mono", Consolas, "Liberation Mono", monospace` | 合同脱敏、法规对照、财务账单 |
| **`T04` 瑞士几何高张力栈** | `"Helvetica Neue", "Arial", "PingFang SC", "Microsoft YaHei UI", sans-serif`（标题 `font-weight: 700; letter-spacing: -0.025em`） | `"Cascadia Mono", "Consolas", monospace` | 瑞士网格矩阵、档位公示页 |
| **`T05` 温润低噪长读栈** | `system-ui, -apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`（正文 `letter-spacing: 0.01em`） | `ui-monospace, SFMono-Regular, Consolas, monospace` | 电子墨水背题、专注写作台 |
| **`T06` 移动端原生触感栈** | `-apple-system, BlinkMacSystemFont, "Roboto", "PingFang SC", "MiSans", sans-serif` | `ui-monospace, "SF Mono", monospace` | 手机竖屏测速、移动素材库 |
