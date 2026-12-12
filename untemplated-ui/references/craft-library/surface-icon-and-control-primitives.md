# 表面材质、极简图标与按钮/手势降噪原子库（Primitives）

本文件提供可与任意色板（`P01–P12`）、排印（`T01–T06`）和空间拓扑正交组合的 **底层视觉与交互原子**：表面材质（`M1–M7`）、容器形态（`K1–K4`）、复合控件原子（`C-A–C-C`）、极简几何 SVG 图标体系（含 28 个零依赖内联路径），以及根治“满屏带框文本大按钮”的 **四级交互降噪矩阵（`L1–L4`）**。

> **搭配纪律**：每套界面只选 **1 种主表面材质**（允许在顶栏/浮窗叠加 1 种辅助材质）和 **1 套统一描边图标风格**，禁止混搭多种图标粗细、禁止用粗糙 Emoji 充当核心工具按钮。

---

## 一、 七类正交表面材质原子（Surface & Material Primitives）

| 编号与名称 | 适用气质与搭配语法 | 核心 CSS 原子 |
| --- | --- | --- |
| **`M1` 纸感平铺**<br>*(Archival Paper & Ink)* | 精读、错题、合同校样、人文笔记；**禁厚阴影与大圆角** | `background: var(--bg-surface); border-bottom: 1px solid var(--border-subtle); box-shadow: none;` |
| **`M2` 三层软阶梯**<br>*(Soft 3-Tier Elevation)* | 现代设置、日常桌面与移动工具；**靠明度差与极淡微影分层，禁粗实线框** | `background: var(--bg-surface); border: 1px solid var(--border-subtle); box-shadow: 0 1px 2px rgba(15,23,42,.03), 0 6px 20px -4px rgba(15,23,42,.05);` |
| **`M3` 1px 细线微格**<br>*(Hairline Micro-Border Grid)* | 瑞士台账、探针矩阵、规格对比表；**零卡片套娃，以背景作 `1px` 分割线** | 父容器 `gap: 1px; background: var(--border-subtle); border: 1px solid var(--border-subtle);`；子格 `background: var(--bg-surface);` |
| **`M4` 受控微透玻璃**<br>*(Restrained Vibrancy)* | 默认用于顶栏、悬浮条与浮窗，指定透明内容时参见[材质例外](../reference-and-material.md#用户指定透明内容区)；须保证背后复杂内容上文字 `>=4.5:1`；平坦纯色底板无跨区色彩或滚动内容穿过时禁开透明模糊（会退化为脏灰条），须改用 `M2` 实色浅底 | `background: color-mix(in srgb, var(--bg-surface) 78%, transparent); backdrop-filter: blur(12px) saturate(140%); border: 1px solid var(--border-subtle);` |
| **`M5` 暗色微高光面**<br>*(Dark Specular Edge)* | 深色仪器、音视频轨、暗色测速舱；**靠明度微升 + 顶部 `1px` 内高光代替死黑重影** | `background: var(--bg-surface); border: 1px solid rgba(255,255,255,.07); box-shadow: inset 0 1px 0 rgba(255,255,255,.06);` |
| **`M6` 竖纹折射玻璃**<br>*(Fluted Glass Accent)* | **仅限展示页局部视觉重心或侧边光带**（禁铺满正文与数据表）；零外图纯 CSS 实现 | `background: repeating-linear-gradient(90deg, rgba(255,255,255,.16) 0 2px, transparent 2px 8px); backdrop-filter: blur(10px);` |
| **`M7` 光学边缘折射玻璃**<br>*(Specular Rim Tinted Glass)* | **纹底透光、平底着色 + 浅色细暗边 + 异相液滴微膨**：仅在有丰富底纹/网格/图像衬托的悬浮控制岛、媒体条或焦点胶囊使用透光折射；平坦底板上的大容器退回 `M2` 实色浅底，**核心主操作按钮则改用着色玻璃 `.btn-glass-tinted`**（不退成死灰药丸，也不在暗色玻璃上贴刺眼高明度粉彩实块）；纯 CSS 浅色玻璃必带 `rgba(15,23,42,.10)` 细暗边 + 顶白内高光 + 柔影防白融白，阅读浮层另配 `14–16px` 高覆盖模糊；交互过渡默认采用 `Fluid` 异相水滴微膨（`--dur-swell: 560ms` 默认、`220ms` `quick` 覆写） | `background: color-mix(in srgb, var(--glass-tint, var(--glass-control-bg, var(--bg-surface))) 74%, transparent); backdrop-filter: blur(6px) saturate(150%); border: 1px solid var(--glass-border, rgba(15,23,42,.10)); box-shadow: inset 0 1px 0 var(--glass-glint, rgba(255,255,255,.78)), inset 0 -1px 0 rgba(15,23,42,.08), var(--glass-shadow, 0 8px 22px -12px rgba(15,23,42,.16));` |

### 四种容器载体原子（告别万物套 `16px` 圆角白卡）

- **`K1` 无框分割行（Divider Row）**：高密条目列表与对账单，仅保留底部分割线 `border-bottom: 1px solid var(--border-subtle)`，行内留足呼吸内边距，零外框。
- **`K2` 内嵌浅底分组块（Grouped Inset）**：多项配置与表单分区，用 `--bg-subtle` 柔和托起一组相关控件，内部以 `1px` 极淡内缩线分隔。
- **`K3` 实体纸页（Archival Sheet）**：长文阅读、写作或合同校样，浅灰桌面托起单张有页边距的洁净纸面（`max-width: 40em`–`52em`）。
- **`K4` 轻量独立卡（Soft Card）**：仅在需要强空间隔离、网格自由排布或独立可拖拽/可横滑对象（如单词复习卡、单个摘要卡）时选用。

---

## 二、 交互表达四级降噪矩阵（合理用图标与手势替代文本按钮）

为消除“满屏带框汉字按钮挤占阅读空间”，同时避免把业务区分动作做成让人猜谜的“神秘图标”，所有交互入口按以下四级决策：

| 级别 | 判定标准与适用场景 | 推荐形态 | 不可妥协的护栏 |
| --- | --- | --- | --- |
| **`L1` 纯图标按钮**<br>*(Icon-Only)* | **全球零歧义标准动作**：播放/朗读、暂停、关闭、返回、搜索、刷新、复制、收藏/星标、编辑、删除、设置、深浅主题、更多（`⋯`）、展开/收起、步进箭头（`<` `>`） | 透明幽灵或微浅底图标按钮；图形精致（`16–20px` 或句末 `1em`），**砍掉冗余“播放”“复制”“设置”文字** | 必带 `aria-label` 与桌面 `title`；触控热区用透明内边距或伪元素扩至 `>=36×36px`（绝不把可见外框吹大）；激活/播放态外框尺寸严格锁定不变 |
| **`L2` 手势替代**<br>*(Gesture + Quiet Cue)* | 移动端/平板的**连续流式切换**：上一词/下一词、上一题/下一题、切卡、底部抽屉下拉关闭 | **移除底栏占空间的 `← 上一词 / 下一词 →` 文本大按钮**；改用跟手左右横滑 + 角落轻量页码（如 `46 / 87`）+ 桌面键盘 `←/→` + 顶部词带/目录单击直达 | 必配可见线索（露边、页码或抓手条）和单击到达路径；作答输入/文本选区期间锁定横滑防误切（见 [物理动效与手势配方库](motion-and-gesture-recipes.md)） |
| **`L3` 紧凑短词按钮**<br>*(Short Label / Icon+Text)* | **图标不足以区分语义的核心业务动作**：如“美音 / 英音”“存入作文本”“套用模板”“提交批改”“导出脱敏稿” | 动词精准控制在 2–4 字；每个操作区**最多 1 个实心主按钮**，其余降为无框文字链或浅底次按钮；同行超过 4 项时将低频项收进 `⋯` 菜单 | 严禁为了精简把需要语义区分的业务动作硬改成抽象纯图标 |
| **`L4` 原位直接操纵**<br>*(Direct Manipulation)* | 点句子即定位/高亮、点敏感词直接切打码/保留、点表头排序 | 省去独立的“切换状态”按钮，对象自身承接点击 | 为可点对象加轻底色/下虚线或悬停指针提示可交互性 |

---

## 三、 高品味按钮四级权重、复合控件原子与隐形大热区 CSS 配方

```css
/* 四级按钮统一基准：精炼紧凑、按下微阻尼、绝不用 transition: all */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: var(--fs-sm, 0.875rem);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 140ms cubic-bezier(.2,0,0,1),
              border-color 140ms cubic-bezier(.2,0,0,1),
              color 140ms cubic-bezier(.2,0,0,1),
              transform 120ms cubic-bezier(.22,1,.36,1);
}
.btn:active { transform: scale(0.97); }
.btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* 真禁用语义护栏：严禁单写 opacity: 0.4 假禁用（看着变灰却仍能点击与触发 :active 缩放） */
.btn:disabled, .btn[aria-disabled="true"],
.icon-btn:disabled, .icon-btn[aria-disabled="true"] {
  opacity: 0.45;
  cursor: not-allowed;
  pointer-events: none;
  transform: none;
}

/* 1. 唯一实心主按钮（每区最多 1 个） */
.btn-primary { background: var(--accent); color: var(--text-on-accent); }
/* 1b. 液态着色玻璃主按钮（支持 Fluid 560ms / Quick 220ms 异相水滴微膨，避免暗色玻璃上硬贴高明度粉彩实块） */
.btn-glass-tinted {
  --dur-swell: 560ms;
  position: relative;
  overflow: hidden;
  background: var(--glass-accent-bg, var(--accent));
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(6px) saturate(150%);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.42),
              inset 0 -1px 1px rgba(9, 30, 66, 0.22),
              0 8px 20px -10px rgba(11, 88, 166, 0.35);
  transition: transform var(--dur-swell) cubic-bezier(.22, 1.15, .36, 1),
              background-color 220ms cubic-bezier(.2, 0, 0, 1),
              border-color 220ms cubic-bezier(.2, 0, 0, 1),
              box-shadow var(--dur-swell) cubic-bezier(.22, 1, .36, 1);
}
[data-glass-tempo="quick"] .btn-glass-tinted {
  --dur-swell: 220ms;
}
@media (hover: hover) and (pointer: fine) {
  .btn-glass-tinted:hover { transform: scale(1.018, 1.028); }
}
.btn-glass-tinted[data-pressing="true"] {
  transform: scale(1.032, 0.968);
}
.btn-glass-tinted[data-pressing="true"]::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at var(--press-x, 50%) var(--press-y, 50%), rgba(255, 255, 255, 0.32), transparent 62%);
}
@media (prefers-reduced-motion: reduce) {
  .btn-glass-tinted { --dur-swell: 120ms; }
  .btn-glass-tinted:hover,
  .btn-glass-tinted[data-pressing="true"] { transform: none; }
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .btn-glass-tinted { background: var(--accent); backdrop-filter: none; }
}
/* 2. 次级浅底按钮（并列常用动作） */
.btn-tonal { background: var(--bg-subtle); color: var(--text-ink); }
/* 3. 微边框次按钮 */
.btn-outline { background: transparent; color: var(--text-ink); border-color: var(--border-strong); }
/* 3b. Apple HIG 可切换筛选芯片（静态 1px 可辨边界，禁用零边框透明灰字伪装） */
.filter-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 30px;
  padding: 0 12px;
  border-radius: 9999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-muted);
  font-size: var(--fs-xs, 0.75rem);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms cubic-bezier(.2, 0, 0, 1),
              border-color 140ms cubic-bezier(.2, 0, 0, 1),
              color 140ms cubic-bezier(.2, 0, 0, 1),
              transform 120ms cubic-bezier(.22, 1, .36, 1);
}
@media (hover: hover) and (pointer: fine) {
  .filter-chip:hover {
    background: var(--bg-subtle);
    color: var(--text-ink);
    border-color: var(--border-strong, var(--border-subtle));
  }
}
.filter-chip:active {
  background: var(--bg-subtle);
  transform: scale(0.97);
}
.filter-chip[aria-pressed="true"] {
  background: color-mix(in srgb, var(--accent) 12%, var(--bg-surface));
  color: var(--accent);
  border-color: color-mix(in srgb, var(--accent) 36%, transparent);
  font-weight: 600;
}
.filter-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* 4. L1 纯图标幽灵按钮：与 .btn 保持 36px 等高对齐，内嵌 18px 精致图标，伪元素隐形扩充触控热区至 40px */
.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, transform 120ms ease-out;
}
.icon-btn::after { content: ""; position: absolute; inset: -2px; }
.icon-btn svg { width: 18px; height: 18px; display: block; flex-shrink: 0; }
@media (hover: hover) and (pointer: fine) {
  .icon-btn:hover { background: var(--bg-subtle); color: var(--text-ink); }
}
.icon-btn:active { transform: scale(0.94); }

/* 句末随文等高朗读按钮（图标严锁 1em，盒模型 >=24px 合规不撑行距，伪元素再扩触控区至 36px） */
.inline-audio-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  min-height: 24px;
  width: 1.5em;
  height: 1.5em;
  margin: -4px 0 -4px 0.15em;
  padding: 0;
  vertical-align: -0.22em;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  white-space: nowrap;
}
.inline-audio-btn::after { content: ""; position: absolute; inset: -6px; }
.inline-audio-btn svg { width: 1em; height: 1em; display: block; flex-shrink: 0; }
```

### 三款高频复合控件与边缘遮罩原子（告别“独立带框按钮墙”）

- **`C-A` 连体共享胶囊工具组（Unified Action Capsule，`role="toolbar"` + `aria-label`）**：2–5 个关联动作（如播放/跳秒、撤销/重做/分割、紧凑模式组）共享**唯一外层表面壳** `.btn-group`，内部子项 `.btn-group-item` 为零外框透明平按钮，分组之间用 `1px` 内缩线 `.btn-group-sep` 分隔（**严禁在连体组内再嵌套独立带框 `.btn`**）；同行独立按钮或两个胶囊组之间间距保持 `>= 8px` 防视觉粘连，同行所有控件锁定同一高度档位（如统一 `36px` 或 `40px`，严禁用 `transform: scale()` 强凑高度）。

```css
.btn-group {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 2px;
  border-radius: 10px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
}
.btn-group-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 32px;
  min-height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-ink);
  font-size: var(--fs-sm, 0.875rem);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 140ms cubic-bezier(.2,0,0,1),
              color 140ms cubic-bezier(.2,0,0,1),
              transform 120ms cubic-bezier(.22,1,.36,1);
}
@media (hover: hover) and (pointer: fine) {
  .btn-group-item:hover { background: var(--bg-surface); }
}
.btn-group-item:active { transform: scale(0.96); }
.btn-group-item[aria-pressed="true"] {
  background: var(--bg-surface);
  box-shadow: 0 1px 2px rgba(15,23,42,.06);
}
.btn-group-item:disabled, .btn-group-item[aria-disabled="true"] {
  opacity: 0.42;
  cursor: not-allowed;
  pointer-events: none;
  transform: none;
}
.btn-group-sep {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--border-subtle);
  flex-shrink: 0;
}
```

- **`C-B` 触感透镜拨动开关（Tactile Lens Toggle Switch，`role="switch"` + `aria-checked`）**：专用于**点击即刻生效**的二元设置（如深色模式、实时通知、过滤规则；需点“保存”随表单统一提交的多选项用 Checkbox，3 态及以上用分段器 Tabs）。轨道 `40×24px`，`::after` 隐形扩充热区至 `>=36px`；按下或拨动瞬间圆白滑块带微妙透镜内高光并横向微展 `scaleX(1.12)`（纯 `transform` + `background-color`，零布局抖动）。

```css
.lens-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 40px;
  height: 24px;
  padding: 2px;
  border: 1px solid var(--border-subtle);
  border-radius: 9999px;
  background: var(--bg-subtle);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 160ms cubic-bezier(.2,0,0,1),
              border-color 160ms cubic-bezier(.2,0,0,1);
}
.lens-switch::after { content: ""; position: absolute; inset: -6px; }
.lens-switch-thumb {
  width: 18px;
  height: 18px;
  border-radius: 9999px;
  background: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 1px 3px rgba(15,23,42,.18);
  transform: translate3d(0, 0, 0) scaleX(1);
  transform-origin: left center;
  transition: transform 240ms cubic-bezier(.22,1,.36,1);
  pointer-events: none;
}
.lens-switch:active .lens-switch-thumb {
  transform: translate3d(0, 0, 0) scaleX(1.12);
}
.lens-switch[aria-checked="true"] {
  background: var(--accent);
  border-color: transparent;
}
.lens-switch[aria-checked="true"] .lens-switch-thumb {
  transform: translate3d(16px, 0, 0) scaleX(1);
  transform-origin: right center;
}
.lens-switch[aria-checked="true"]:active .lens-switch-thumb {
  transform: translate3d(16px, 0, 0) scaleX(1.12);
}
.lens-switch:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
```

- **`C-C` 无色差边缘渐隐遮罩带（`.edge-fade-x`）与短词胶囊护栏**：横向滚动胶囊轨、词带或装饰色带在两侧柔和消隐时，采用与底色无关的纯 Alpha 遮罩（避免写死白/黑渐变盖块在切主题或换底色时露出尴尬色块）；状态胶囊 `.status-pill` 只承载单个短状态词或短计数（约 2–6 字，如 `已保存`、`姓名 · 8`），较长复合状态（如 `草稿已于 2 分钟前自动保存`）直接用无框次级文本。

```css
.edge-fade-x {
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
}
```

---

## 四、 离线极简几何 SVG 图标规范与 28 个高频内联词典

遵循 Lucide / Phosphor / SF Symbols 极简几何原则：全部图标共用 **`viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`**（选中态星标/收藏等可切 `fill="currentColor"`，切忌混用不同描边粗细）。以下 28 个高频 L1 标准动作可直接离线内联复用：

| 动作语义 | 精简 `<path>` / SVG 内部元素（嵌入 `viewBox="0 0 24 24"`） |
| --- | --- |
| **朗读/音量** `volume` | `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9.5 9.5 0 0 1 0 13.6"/>` |
| **播放** `play` | `<polygon points="6 4 20 12 6 20 6 4"/>` |
| **暂停** `pause` | `<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>` |
| **停止** `stop` | `<rect x="5" y="5" width="14" height="14" rx="2"/>` |
| **关闭** `x` | `<path d="M18 6 6 18M6 6l12 12"/>` |
| **返回** `arrow-left` | `<path d="M19 12H5M12 19l-7-7 7-7"/>` |
| **左/右步进** `chevron-l/r` | 左：`<path d="m15 18-6-6 6-6"/>` · 右：`<path d="m9 18 6-6-6-6"/>` |
| **上/下展开** `chevron-u/d` | 上：`<path d="m18 15-6-6-6 6"/>` · 下：`<path d="m6 9 6 6 6-6"/>` |
| **搜索** `search` | `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>` |
| **筛选** `filter` | `<path d="M3 6h18M7 12h10M10 18h4"/>` |
| **刷新** `refresh` | `<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>` |
| **复制** `copy` | `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>` |
| **已确认/勾** `check` | `<path d="M20 6 9 17l-5-5"/>` |
| **收藏/星标** `star` | `<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>` |
| **书签** `bookmark` | `<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>` |
| **编辑** `edit` | `<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>` |
| **删除** `trash` | `<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>` |
| **设置** `sliders` | `<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>` |
| **浅色/太阳** `sun` | `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>` |
| **深色/月亮** `moon` | `<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>` |
| **更多菜单** `more` | `<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>` |
| **外链/跳回** `external` | `<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>` |
| **新建/加号** `plus` | `<path d="M12 5v14M5 12h14"/>` |
| **列表/目录** `menu` | `<path d="M4 6h16M4 12h16M4 18h10"/>` |
| **撤销** `undo` | `<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6.7 3L3 13"/>` |
| **重做** `redo` | `<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6.7 3L21 13"/>` |
| **归档** `archive` | `<rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/>` |
| **前往/发送** `arrow-right` | `<path d="M5 12h14M13 5l7 7-7 7"/>` |

---

## 五、 真实工程可选的高品味开源生态参考（允许安装依赖时选用）

在**离线单文件 HTML / 无构建预览**中一律直接使用本库零依赖内联原子；在**真实前端工程且获准引入依赖**时，可按以下许可清晰的高品味生态补齐对应维度（严禁整仓照搬或忽略许可边界）：

| 需求维度 | 优选生态（附许可提醒） | 定位与取用建议 |
| --- | --- | --- |
| **极简矢量与动态图标** | `Lucide`（ISC/MIT） · `Phosphor`（MIT） · `Tabler Icons`（MIT） · `lucide-animated`（MIT） | 统一单套描边风格；工具栏高频图标可用路径微动效提升精致度 |
| **标准化 CSS Token 与字体** | `Open Props`（MIT） · `UNCUT.wtf`（免费商用独立字体目录，选字前核对单款字体许可） | 规范间距、阴影与缓动变量；品牌展示页可替换默认系统无衬线字体 |
| **克制派产品微交互原语** | `Motion Primitives`（MIT） · `Kokonut UI`（MIT） · `Cult UI`（MIT） · `Vaul` & `Sonner`（MIT） · `NumberFlow`（MIT） · `Uiverse Galaxy`（MIT） | 优先借鉴 Morphing Popover、Hold Button、背景微缩抽屉、堆叠展开 Toast 与数字滚动过渡 |
| **轻质背景着色器与平滑滚动** | `Paper Shaders`（Apache 2.0） · `Lenis`（MIT） · `Animation Handbook`（无依赖 Web 动效技法参考） | 仅用于展示/策展页增强材质与滚动编排，不滥用于高频工具主操作区 |
| **WebGL2 真实光学折射控件** | `Liquid Glass UI`（MIT，`bilalgursen/liquid-glass`） | 从[逐组件对照与离线样例](../liquid-glass-ui-samples.md)选择官方 demo 和固定源码，按目标宿主验证 |
| **商业许可须另行核对的参考库** | `React Bits` / `Animate UI`（含 `Commons Clause` 限制） · `Magic UI`（MIT，偏展示营销） | 仅作交互灵感参考；引入商业产品代码前须单独核查许可条款 |
