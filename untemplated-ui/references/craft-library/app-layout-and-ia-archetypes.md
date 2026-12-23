# Apple HIG 应用宏观布局拓扑与信息架构去重指南

用于应用导航、工作区重排与桌面和移动适配。先按任务决定内容归属，再选择[对象载体](bespoke-domain-instruments.md)。下方原型、比例和断点供试排，需按实际屏幕、字体和任务验证。展示页无需套用工作台。

---

## 一、 编码前信息架构（IA）去重四条红线（Anti-Overlap Gate）

应用重排先检查以下四类问题。局部修补只检查受影响的部分。

### 1. 一级导航互斥律（Tab Bars / Sidebars）
- **核心依据**：遵循 Apple HIG *Tab Bars* 与 *Sidebars* 原则——一级入口必须代表**互斥且对等的任务域**（如“任务台账 / 诊断测速 / 偏好设置”），不得承担重复的概览广告位。
- **红线禁令**：严禁两个一级标签页顶部共用同一张占屏 `>35%` 的大横幅摘要卡与主操作栏（例如“概览页”和“列表页”顶上各自挂着几乎一样的大横幅和启动按钮）。
- **重构解法**：将重叠的“概览 + 列表”合并为**“紧凑可收束状态带 + 带快筛胶囊的主列表”**；把腾出的一级席位让给真正异构的独立任务域，或直接收敛 Tab 数量。

### 2. 动作与结果同域就近律（Action-Result Co-location）
- **核心依据**：同一核心业务动作在同级视图中**只能设立 1 处主归属**，触发按钮必须与其持久化结果展示区同处一个可见域（同一工作台或同一滚动流）。
- **红线禁令**：严禁在 A 页（如“概览”）摆一颗巨大的主操作按钮、点击后仅弹一个临时结果框，同时又在 B 页（如“节点/记录”）再摆一颗同名按钮并把持久化结果表放在 B 页——这会强迫用户跨页核对且制造“到底在哪执行”的认知分裂。
- **重构解法**：主操作按钮锚定在持久化结果台账上方或合一顶栏中；若另一视图确需快捷触发，仅保留轻量直达跳转或共享同一结果状态的紧凑只读摘要，不重复造同名主按钮。

### 3. 常驻 Inspector 信息增量门槛（macOS Split Views & Inspectors）
- **核心依据**：遵循 Apple HIG *Split Views* 与 *Inspectors*——右侧常驻检查器只有**提供高密度新信息**时才值得占用宝贵的横向宽度，且必须支持通过顶栏按钮随时收折。
- **红线禁令**：若右侧栏只是把左侧主表已经展示的 5–6 列字段竖着重新抄一遍、仅多出 1 个状态码和 1–2 个操作按钮，**严禁常驻占掉 `1/3` 横向宽度**，这属于纯粹的横向空间浪费与视觉重复。
- **准入门槛与替代解法**：
   - **常驻依据**。核对用户是否需要边看主表边查看趋势、参数或编辑选中对象。有用的补充内容配可见收折入口，纯重复字段收回主区。
  - **不达标降级**：信息增量不足 `30%` 时，改为**行内展开 / 悬停快捷动作 + 按需 Popover / Sheet**；或者干脆把右栏位置让给**异构互补副工具微舱**（如“测速对比舱 / 实时诊断流”，见下方骨架 A2），让用户一屏统揽、免去来回切页。

### 4. 更多菜单（`⋯` Pull-Down Menu）收纳分级律（Menus & Toolbars）
- **核心依据**：遵循 Apple HIG *Menus* 与 *Toolbars*——下拉菜单用于收纳低频但明确的次级命令，菜单标题与分隔组必须准确反映其真实作用域。
- **红线禁令**：
  1. 严禁把同屏已经清晰可见的主按钮、筛选开关或一级导航再抄进 `⋯` 菜单凑数。
  2. 移动端进入子页/详情页必须走**栈式导航返回（Navigation Stack Back）**或**模态 Sheet**，严禁通过跳转脱离底部 Tab Bar 所在容器导致导航选中胶囊/透镜丢失、用户迷失当前域。
- **收纳范围**：`⋯` 仅收纳导入/导出配置、离线备份、清理缓存、恢复默认设置、查看诊断日志等低频次级动作，并按动作后果分组隔离破坏性选项。

---

## 二、 桌面工作台（macOS App Frame）与手机单手流（iOS Navigation Flow）双端异构铁律

先查[单手、双手、指针和混合输入](attention-and-input.md#一次与连续做三次)。下表是适合双端工具的起点。平板别按宽度自动套桌面版，窄插件也别自动套手机底栏。

跨端保留相同任务与数据语义，分别决定哪些内容应同时可见、操作在哪里、返回时保留什么。能用响应式结构实现就复用，避免仅等比缩放。

| 维度 | 桌面工作台（macOS App Frame） | 手机单手流（iOS Navigation Flow） |
| --- | --- | --- |
| **顶栏形态** | 借鉴 **macOS Unified Toolbar**：`48px–56px` 紧凑合一顶栏，单行集成标题、分段视图切换（Segmented Control）、核心汇总微胶囊与主启动动作 | 借鉴 **iOS Large Title 滚动收束**：首屏紧凑标题配右侧轻量工具钮，随列表上滑自动收束为 `44px–48px` 粘性小顶栏，释放纵向可视区 |
| **导航结构** | 顶栏分段切换或 `210px–250px` 左侧边栏（Sidebar），结合非对称分栏或可收折三栏一屏展示，减少无意义页签切换 | 多个互斥一级域可用底部导航，贴合安全区。单任务无需凑页签；避免重复浮栏占用正文。表面随内容与宿主选取 |
| **首屏可用区** | 高频工作台可先试把约七成高度给主要列表或画布。按能否同屏比较和操作来调，避免纯装饰横幅挤走任务。 | 保留可识别的当前对象与就近操作，按小屏、键盘与安全区实测可见内容。 |
| **筛选与二元控件** | 紧凑内联分段器、带状态计数的筛选胶囊或表头过滤；原生多选/下拉须保证宽度不截断文本 | 即时生效的二元设置可用开关，批量提交的选项可用复选框，分组筛选可用具名选项。整项可点，状态清晰 |
| **筛选与首行** | 试排 12–16px 间距，必要时用分隔线。 | 测试误触与视觉粘连，结合热区调整。 |

---

## 三、 五套通用应用级 CSS 宏观骨架（App Shell Archetypes A1–A5）

以下 5 套骨架均为零外部依赖的现代原生 CSS Grid/Flex 实现，按目标平台与任务结构择一取用，再在其主内容槽内嵌入 [专属器物库](bespoke-domain-instruments.md) 中的具体工作台部件与 [量化微质感标尺](../design-standards.md) 变量。

### A1 · 桌面合一顶栏 + 全高细线工作台（macOS Unified Toolbar + Full-Height Workbench）

**适用场景**：高频操作台账、节点/代理/文件管理器、API 调试与日志监控桌面端。  
**结构示例**。52px 单行工具栏承接标题、分段视图与主动作，留出尽量多的空间用于连续浏览主表。

```css
.app-shell-a1 {
  display: grid;
  grid-template-rows: 52px minmax(0, 1fr);
  height: 100vh;
  height: 100dvh;
  background: var(--bg-canvas);
  color: var(--text-ink);
}

/* macOS Unified Toolbar：52px 单行合一，中央放主控制器而非空 flex-1 走廊 */
.unified-toolbar {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
}

.toolbar-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 0;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 主工作台：可选超紧凑状态微条 + 占满剩余 >=70% 视口的独立滚动台账区 */
.workbench-stage {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 12px;
  padding: 16px 20px;
  min-height: 0;
}

.compact-status-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding: 10px 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}

.ledger-viewport {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}
```

---

### A2 · 桌面非对称主表 + 右侧异构互补副舱（Asymmetric Main Ledger + Orthogonal Utility Pods）

**适用场景**：核心台账需要与实时测速、诊断流、配额消耗或快捷键面板**同屏并行观察**，避免用户在两个 Tab 间反复切换。  
**结构要点**：左侧 `minmax(0, 2.2fr)` 为主数据台账，右侧 `minmax(280px, 340px)` 纵向叠放 2–3 个轻量异构互补副工具微舱；`<960px` 自动降级为单列堆叠或按需抽屉。

```css
.app-shell-a2 {
  display: grid;
  grid-template-rows: 52px minmax(0, 1fr);
  height: 100vh;
  height: 100dvh;
  background: var(--bg-canvas);
}

.asymmetric-stage {
  display: grid;
  grid-template-columns: minmax(0, 2.2fr) minmax(280px, 340px);
  gap: 16px;
  padding: 16px 20px;
  min-height: 0;
}

.main-ledger-pane {
  display: flex;
  flex-direction: column;
  gap: 12px; /* 保证工具栏与台账首行 >=12px 间距 */
  min-width: 0;
  min-height: 0;
  overflow: auto;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 14px 16px;
}

.utility-pods-rail {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.utility-pod {
  padding: 14px 16px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

@media (max-width: 959px) {
  .app-shell-a2 {
    height: auto;
    min-height: 100dvh;
  }
  .asymmetric-stage {
    grid-template-columns: 1fr;
  }
}
```

---

### A3 · 桌面可收折三栏主从检查器（Sidebar + Content + Collapsible Inspector）

**适用场景**。用户需要边浏览目录和主画布，边对照选中项的详情或持续编辑属性。
**结构要点**：支持通过 `[data-inspector-open="false"]` 收折右栏让内容区瞬间扩宽；`<960px` 视口下左侧边栏与右侧检查器默认收起（不挤死也不遮挡主工作区），仅在显式切换 `[data-sidebar-open="true"]` 或 `[data-inspector-open="true"]` 时作为浮层抽屉 / Sheet 展开。

```css
.app-shell-a3 {
  display: grid;
  grid-template-columns: 228px minmax(0, 1fr) 312px;
  height: 100vh;
  height: 100dvh;
  background: var(--bg-canvas);
  overflow: hidden;
}

.app-shell-a3[data-inspector-open="false"] {
  grid-template-columns: 228px minmax(0, 1fr) 0px;
}

.a3-sidebar {
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-subtle);
  overflow-y: auto;
  padding: 14px 10px;
}

.a3-content {
  display: grid;
  grid-template-rows: 52px minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
}

.a3-inspector {
  border-left: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px;
}

.app-shell-a3[data-inspector-open="false"] .a3-inspector {
  visibility: hidden;
  pointer-events: none;
  padding: 0;
  border-left: none;
  overflow: hidden;
}

/* <960px 窄窗口：侧栏与检查器默认收起，仅在显式打开时以覆盖抽屉 / Sheet 滑出，避免遮挡主工作区 */
@media (max-width: 959px) {
  .app-shell-a3,
  .app-shell-a3[data-inspector-open="false"] {
    grid-template-columns: 1fr;
  }
  .a3-sidebar {
    display: none;
  }
  .app-shell-a3[data-sidebar-open="true"] .a3-sidebar {
    display: block;
    position: fixed;
    top: 12px;
    left: 12px;
    bottom: 12px;
    width: min(280px, calc(100vw - 24px));
    z-index: 40;
    border: 1px solid var(--border-strong, var(--border-subtle));
    border-radius: 14px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.16);
  }
  .a3-inspector {
    display: none;
  }
  .app-shell-a3[data-inspector-open="true"] .a3-inspector {
    display: block;
    position: fixed;
    top: 12px;
    right: 12px;
    bottom: 12px;
    width: min(340px, calc(100vw - 24px));
    z-index: 40;
    visibility: visible;
    pointer-events: auto;
    border: 1px solid var(--border-strong, var(--border-subtle));
    border-radius: 14px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.16);
  }
}
```

---

### A4 · 移动端紧凑可收束状态带 + 粘性筛选单手流（Compact Collapsible Status + Sticky Filter List + Floating Tab Capsule）

**适用场景**：手机端单手高频查看、筛选与快速切换域（2–4 个一级 Tab）。  
**结构要点**：顶部状态区紧凑（`<=28%–32%` 视口高），下方粘性筛选栏自带 `>=12px` 下边距呼吸空间；底部仅设 1 枚浮动 Liquid Glass Tab Capsule（含安全区留白，绝不在其上方再叠第二条全宽悬浮操作栏），列表底部留足垫片防止末行被底栏遮挡。

```css
.app-shell-a4 {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--bg-canvas);
  /* 为底部浮动胶囊留出可达滚区，避免最后一条列表项被遮挡 */
  padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px));
}

/* 顶部可收束状态带：严格控制在首屏 <=28%-32% 高度内 */
.mobile-status-header {
  padding: calc(12px + env(safe-area-inset-top, 0px)) 16px 12px;
  max-height: 30dvh;
}

/* 粘性筛选工具栏：与首行列表项之间保持 >=12px 净间距 */
.sticky-filter-bar {
  position: sticky;
  top: 0;
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 10px 16px;
  margin-bottom: 12px;
  background: var(--bg-canvas);
  border-bottom: 1px solid var(--border-subtle);
}

/* .filter-chip 权威样式复用 node scripts/compose-ui.cjs --read filter-chip，此处仅锁定横向防收缩 */
.sticky-filter-bar .filter-chip {
  flex: 0 0 auto;
}

.mobile-list-feed {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 16px;
}

/* 底部浮动 Liquid Glass Tab Capsule：严格单层，贴合安全区 */
.floating-tab-capsule {
  position: fixed;
  left: 50%;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 30;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(68px, 1fr);
  gap: 4px;
  padding: 5px;
  border-radius: 999px;
  background: var(--glass-control-bg, rgba(255, 255, 255, 0.78));
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--glass-border, var(--border-subtle));
  box-shadow: var(--glass-shadow, 0 8px 28px rgba(0, 0, 0, 0.12)), inset 0 1px 0 var(--glass-glint, rgba(255, 255, 255, 0.65));
}
```

---

### A5 · 沉浸主画布舞台 + 边缘浮动玻璃控制岛（Edge-to-Edge Stage + Floating Liquid Glass Control Dock）

**适用场景**：地图/拓扑图、音视频时间线、画板、文档精读舞台等需要最大化无遮挡视口的内容主导型应用。  
**结构示例**。实色内容舞台、悬浮导航和按需弹层各司其职。避免重复玻璃叠加。用户指定透明内容时见[背景与材质](../reference-and-material.md#用户指定透明内容区)。

```css
.app-shell-a5 {
  position: relative;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: var(--bg-canvas);
}

/* 第 1 层：边到边内容舞台（实色/纯粹内容面，绝不加 backdrop-filter） */
.edge-to-edge-stage {
  position: absolute;
  inset: 0;
  overflow: auto;
  padding: 76px 24px 92px; /* 避让上下浮动控制岛的初始安全余量 */
}

/* 第 2 层：边缘浮动 Liquid Glass 控制岛 */
.floating-glass-dock {
  position: fixed;
  z-index: 25;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: var(--glass-control-bg, rgba(255, 255, 255, 0.76));
  backdrop-filter: blur(18px) saturate(165%);
  -webkit-backdrop-filter: blur(18px) saturate(165%);
  border: 1px solid var(--glass-border, var(--border-subtle));
  box-shadow: var(--glass-shadow, 0 6px 24px rgba(0, 0, 0, 0.10)), inset 0 1px 0 var(--glass-glint, rgba(255, 255, 255, 0.6));
}

.floating-glass-dock.top-center {
  top: calc(14px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
}

.floating-glass-dock.bottom-center {
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  left: 50%;
  transform: translateX(-50%);
}
```

---

## 四、 完全重构（Full Redesign）去旧骨架清单

当用户明确要求**“完全重构 / 重新设计 / 不基于旧预览修改”**时（此时 [跨端对照](../cross-platform-parity.md) 中的区域顺序锁定规则不再适用），按以下 4 步切断旧版视觉惯性：

1. **仅提取无形资产，丢弃旧版 DOM 壳**：从旧代码或旧设计稿中**只提取**三样东西——① **业务能力清单**（支持哪些任务）、② **操作契约**（每个动作的入参、状态变化与持久化落点）、③ **数据字段全集**（哪些字段真正被用户决策需要）。**严禁抄写旧版的区块上下顺序、大横幅摘要卡位置或统一白盒卡片网格**。
2. 合并重复摘要，明确主动作的归属，压缩只复述列表的详情区，保留有独立用途的入口。
3. 根据实际操作选择桌面并行工作区与手机单手路径。上方 A1–A5 是示例，可组合或另选。用真实数据核验首屏可比较的内容与切换成本。
4. 核对未选中筛选项的边界、工具栏与首行的间隔、展开状态和键盘操作。需要表达领域特征时查[对象呈现示例](bespoke-domain-instruments.md)。
