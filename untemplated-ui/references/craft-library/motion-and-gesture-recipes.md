# 物理动效与触屏手势原子配方库（Motion & Gesture Primitives）

先确认哪个对象在变化，动作处于按下、行程、落位还是取消。以下是可改的实现起点。优先用 `transform` 和 `opacity`，涉及布局、模糊或着色器时在目标宿主实测帧耗。仅凭属性和动画时长不能保证帧率。下文的窗口监听适用于单次挂载的演示。组件反复挂载时用生命周期清理监听和定时器，避免重复提交。

---

## 一、 五条核心动效物理纪律

1. **空间运动（Spatial）与效果变化（Effect）严格分流**：
   - **空间运动**（位移、缩放、切卡、抽屉展开、回弹）：允许使用平滑物理阻尼或极克制微过冲弹簧（`--ease-snappy` / `--ease-spring-smooth` / `--ease-spring-tactile`）；
   - **效果变化**（颜色、背景色、透明度、边框色）：**严禁过冲弹跳**，一律用快速平滑的 `--ease-effect`（`120–160ms`）。
2. **绝不从 `scale(0)` 突兀弹出，且退场略快于入场**：弹层/菜单沿触发器 `transform-origin` 从 `opacity: 0; transform: scale(0.95) translateY(4px)` 进入（`180–220ms`），关闭收起更快（`120–150ms`）。
3. **原位包围盒锁定（Zero-Layout-Shift Bounding-Box Lock）**：音频播放声波、收藏点亮、复制打勾、按钮加载态等微动效，**必须在原有固定宽高盒内仅以 `transform`/`opacity` 动画**，严禁切换成更大元素撑动文字行或让小图标变成突兀大方块。
4. **连续触发零延迟接管与可打断性**：鼠标连续划过多个悬停提示或键盘高频连切卡片时，取消排队延迟直接切至目标态；手势拖动开始瞬间必须关闭 `transition`，松手瞬间才恢复过渡，绝不“粘胶水”。
5. **隐藏层停帧与减少动态效果“去位移保语义”**：通过 `visibility: hidden`、`opacity: 0` 或后台非活跃态隐藏的容器（不像 `display: none` 会自动停帧），必须显式声明 `animation: none`，防止看不见的循环动画在后台每帧触发图层重算；开启 `prefers-reduced-motion: reduce` 时，关闭引发眩晕的**位移、缩放、弹跳与循环滚动**（状态切换降为 `140ms` 纯透明度淡入），但对**持续加载/运行中指示器**降级为缓慢柔和的原地透明度呼吸（`1.6s` 明暗轻脉动），避免把活跃任务冻成疑似卡死的死图。

---

## 二、 四档标准 CSS 曲线与时长令牌（含精确采样 `linear()` 物理弹簧）

```css
:root {
  /* 1. 效果过渡：颜色/透明度专用，绝不过冲 */
  --ease-effect: cubic-bezier(0.2, 0, 0, 1);
  --dur-fast: 140ms;
  --dur-exit: 130ms;

  /* 2. 干脆工具入场：精密控制台、台账、弹层 */
  --ease-snappy: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-enter: 200ms;

  /* 3. 临界阻尼物理弹簧（零过冲，自然停稳，380ms）：卡片落位、抽屉、共享滑块 */
  --ease-spring-smooth: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-spring-smooth: 380ms;

  /* 4. 微过冲触感弹簧（约 3.8% 极克制回弹，440ms）：跟手回弹、收藏轻弹、开关切换 */
  --ease-spring-tactile: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-spring-tactile: 440ms;
}

@supports (animation-timing-function: linear(0, 1)) {
  :root {
    --ease-spring-smooth: linear(
      0, 0.063 7.1%, 0.196 14.3%, 0.345 21.4%, 0.484 28.6%, 0.604 35.7%,
      0.701 42.9%, 0.777 50%, 0.836 57.1%, 0.88 64.3%, 0.914 71.4%,
      0.938 78.6%, 0.956 85.7%, 0.968 92.9%, 1
    );
    --ease-spring-tactile: linear(
      0, 0.082 6.2%, 0.262 12.5%, 0.465 18.8%, 0.65 25%, 0.798 31.2%,
      0.905 37.5%, 0.975 43.8%, 1.015 50%, 1.034 56.2%, 1.038 62.5%,
      1.035 68.8%, 1.028 75%, 1.02 81.2%, 1.013 87.5%, 1.008 93.8%, 1
    );
  }
}

/* 隐藏后备层与非活跃容器显式停帧，防止不可见循环动画持续消耗帧率 */
[hidden], .is-hidden-layer, [aria-hidden="true"][data-inactive="true"] {
  animation: none !important;
}

@keyframes reduced-motion-breathe {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.38; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  /* 去位移保语义：需柔和切换的容器仅保留透明度/颜色微过渡，加载与活跃播放态降级为原地柔和呼吸 */
  [data-reduced-fade] {
    transition-property: opacity, background-color, border-color, color !important;
    transition-duration: 140ms !important;
  }
  [data-motion-vital="breathe"], .is-loading-spinner, .inline-audio-btn[aria-pressed="true"] .audio-wave {
    animation: reduced-motion-breathe 1.6s ease-in-out infinite !important;
  }
  .inline-audio-btn[aria-pressed="true"] .audio-wave i {
    animation: none !important;
    transform: scaleY(0.72);
  }
}
```

---

## 三、 十五套高品味交互与手势原子配方

### 配方 1 · 跟手卡片横滑切换状态机（轴向锁 + 速度甩动 + 橡皮筋阻尼）

给连续内容增加横滑，保留点按与键盘替代。示例由同一张卡片原位换内容，`onCommit` 同步更新索引。要替换 DOM 时，先解绑旧实例。若需要现成的图版或取景示例，用[离线部件](README.md#按任务取用运行样例)。

```css
.swipe-stage {
  position: relative;
  overflow: hidden;
  touch-action: pan-y pinch-zoom; /* 允许正常竖向滚屏，横向交由状态机接管 */
}
.swipe-card {
  will-change: transform, opacity;
  transform: translate3d(0, 0, 0);
}
.swipe-card.is-dragging {
  transition: none !important;
  user-select: none;
}
.swipe-card.is-settling {
  transition: transform var(--dur-spring-smooth) var(--ease-spring-smooth),
              opacity var(--dur-enter) var(--ease-effect);
}
.swipe-card.is-bouncing {
  transition: transform var(--dur-spring-tactile) var(--ease-spring-tactile);
}
```

```js
/* 轻量零依赖跟手切卡状态机（支持鼠标与触屏 Pointer Events） */
function bindSwipeDeck(stage, card, { getIndex, getCount, onCommit }) {
  let activeId = null, startX = 0, startY = 0, startT = 0, dx = 0, locked = null;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isBlocked = (e) => {
    if (e.target.closest('a, button, input, textarea, select, [role=button], [contenteditable], [data-no-swipe]')) return true;
    const sel = window.getSelection?.();
    return Boolean(sel && !sel.isCollapsed);
  };

  stage.addEventListener('pointerdown', (e) => {
    if (activeId !== null || !e.isPrimary || e.button !== 0 || isBlocked(e)) return;
    activeId = e.pointerId;
    startX = e.clientX; startY = e.clientY; startT = performance.now();
    dx = 0; locked = null;
    card.classList.remove('is-settling', 'is-bouncing');
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activeId) return;
    const rawDx = e.clientX - startX;
    const rawDy = e.clientY - startY;
    if (locked === null) {
      if (Math.abs(rawDx) < 8 && Math.abs(rawDy) < 8) return;
      locked = Math.abs(rawDx) > Math.abs(rawDy) * 1.25 ? 'x' : 'y';
      if (locked === 'y') { activeId = null; return; }
      stage.setPointerCapture?.(activeId);
      card.classList.add('is-dragging');
    }
    const idx = getIndex(), count = getCount();
    const atEdge = (idx === 0 && rawDx > 0) || (idx === count - 1 && rawDx < 0);
    dx = atEdge ? rawDx * 0.28 : rawDx; /* 首尾边界阻尼橡皮筋阻力 */
    if (reduced.matches) {
      card.style.opacity = '0.86';
      return;
    }
    const fade = Math.max(0.72, 1 - Math.abs(dx) / (stage.clientWidth * 1.6));
    card.style.transform = `translate3d(${dx}px, 0, 0)`;
    card.style.opacity = String(fade);
  });

  const finish = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    card.classList.remove('is-dragging');
    if (locked !== 'x') return;
    const dt = Math.max(16, performance.now() - startT);
    const velocity = Math.abs(dx) / dt; /* px/ms */
    const idx = getIndex(), count = getCount();
    const canGoNext = dx < 0 && idx < count - 1;
    const canGoPrev = dx > 0 && idx > 0;
    const commit = e.type === 'pointerup' && (canGoNext || canGoPrev)
      && Math.sign(e.clientX - startX) === Math.sign(dx) && Math.abs(e.clientX - startX) >= 8
      && (Math.abs(dx) > stage.clientWidth * 0.26 || velocity > 0.45);
    // 只在同一指针正常抬起时切换。同步改索引，避免快速连滑时上次的定时器覆盖本次。
    const dir = dx < 0 ? 1 : -1;
    if (commit) onCommit(idx + dir, dir);
    if (!reduced.matches) {
      if (commit) {
        card.style.transform = `translate3d(${dir * 24}px, 0, 0)`;
        void card.offsetWidth;
      }
      card.classList.add(commit ? 'is-settling' : 'is-bouncing');
    }
    card.style.transform = 'none';
    card.style.opacity = '1';
  };
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
  // 触摸从子元素转交给舞台时，子元素也会冒泡一次捕获丢失。
  stage.addEventListener('lostpointercapture', e => { if (e.target === stage) finish(e); });
  window.addEventListener('blur', () => {
    if (activeId !== null) finish({pointerId: activeId, type: 'blur'});
  });
}
```

---

### 配方 2 · 点击/键盘切卡轻方向过渡（Shared-Axis Short Slide）

用于目录点击或键盘 `←/→` 切卡：位移仅 `24px`、时长 `180ms`，绝不整屏慢飞拖累效率，高频连按直接覆盖重置。

```css
@keyframes card-enter-next {
  from { opacity: 0; transform: translate3d(24px, 0, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes card-enter-prev {
  from { opacity: 0; transform: translate3d(-24px, 0, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
.card-anim-next { animation: card-enter-next 180ms var(--ease-snappy) both; }
.card-anim-prev { animation: card-enter-prev 180ms var(--ease-snappy) both; }
```

---

### 配方 3 · 原位等高 `1em` 音频声波播放动画（Zero-Shift Equalizer）

**解决痛点**：防止句末小喇叭一进入播放态就变成突兀大方块或撑开行距。静态喇叭与动态三柱声波**严格共享同一固定宽高框（`1em × 1em`）**，仅靠 `scaleY` 居中律动。

```html
<button class="inline-audio-btn" type="button" aria-label="朗读此句" aria-pressed="false">
  <svg class="audio-idle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
  </svg>
  <span class="audio-wave" aria-hidden="true"><i></i><i></i><i></i></span>
</button>
```

```css
.inline-audio-btn .audio-wave {
  display: none;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 1em;
  height: 1em;
  color: var(--accent);
}
.inline-audio-btn[aria-pressed="true"] .audio-idle { display: none; }
.inline-audio-btn[aria-pressed="true"] .audio-wave { display: inline-flex; }
.audio-wave i {
  width: 2px;
  height: 0.85em;
  border-radius: 99px;
  background: currentColor;
  transform-origin: center;
  animation: eq-pulse 680ms var(--ease-effect) infinite alternate;
}
.audio-wave i:nth-child(2) { animation-delay: 160ms; }
.audio-wave i:nth-child(3) { animation-delay: 320ms; }
@keyframes eq-pulse {
  from { transform: scaleY(0.28); }
  to   { transform: scaleY(1); }
}
```

---

### 配方 4 · 无 JS 丝滑折叠展开（Grid `0fr -> 1fr` Accordion）

告别 `height: auto` 无法过渡和硬编码 `max-height: 999px` 造成的关闭延迟：

```css
.disclosure-body {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 240ms var(--ease-snappy),
              opacity 180ms var(--ease-effect);
}
.disclosure-body > .disclosure-inner { overflow: hidden; min-height: 0; }
.disclosure[data-open="true"] > .disclosure-body {
  grid-template-rows: 1fr;
  opacity: 1;
}
```

---

### 配方 5 · 原生 `popover` / `<dialog>` + `@starting-style` 锚定微弹层

沿触发方向设置 `transform-origin`（如上方按钮触发设为 `top right` 或 `top left`），绝不从 `scale(0)` 弹出：

```css
.soft-popover[popover] {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
  transform-origin: top right;
  transition: opacity var(--dur-exit) var(--ease-effect),
              transform var(--dur-exit) var(--ease-snappy),
              overlay var(--dur-exit) allow-discrete,
              display var(--dur-exit) allow-discrete;
}
.soft-popover[popover]:popover-open {
  opacity: 1;
  transform: scale(1) translateY(0);
  transition-duration: var(--dur-enter);
}
@starting-style {
  .soft-popover[popover]:popover-open {
    opacity: 0;
    transform: scale(0.95) translateY(-4px);
  }
}
```

---

### 配方 6 · 共享滑块指示条（Sliding Tab Indicator）

以单元素 `transform: translateX() scaleX()` 合成层滑动替代切换生硬的边框闪跳：

```css
.tab-rail { position: relative; display: inline-flex; gap: 4px; padding: 3px; border-radius: 10px; background: var(--bg-subtle); }
.tab-indicator {
  position: absolute; top: 3px; bottom: 3px; left: 0;
  border-radius: 7px;
  background: var(--bg-surface);
  box-shadow: 0 1px 2px rgba(15,23,42,.08);
  transform-origin: left center;
  transition: transform var(--dur-spring-smooth) var(--ease-spring-smooth);
  pointer-events: none;
}
```

---

### 配方 7 · SVG 图标路径级微动效（勾选绘制 / 铃铛轻摆 / 刷新旋转）

灵感源自 `lucide-animated` 等手工图标微交互：**全在原 `24×24` 视口内局部动，绝不改变按钮宽高**。

```css
/* 1. 勾选成功路径绘制（配 <path class="check-draw" d="M20 6 9 17l-5-5"/>） */
.check-draw {
  stroke-dasharray: 28;
  stroke-dashoffset: 28;
  transition: stroke-dashoffset 280ms var(--ease-snappy);
}
[data-checked="true"] .check-draw { stroke-dashoffset: 0; }

/* 2. 刷新图标顺滑旋转（点击时临时加 .is-spinning） */
.spin-icon { transition: transform 420ms var(--ease-snappy); }
.is-spinning .spin-icon { transform: rotate(360deg); }

/* 3. 提醒铃铛顶部锚点轻摆 */
.bell-icon { transform-origin: 50% 15%; }
.is-ringing .bell-icon { animation: bell-ring 520ms var(--ease-effect) both; }
@keyframes bell-ring {
  0%, 100% { transform: rotate(0); }
  20% { transform: rotate(12deg); }
  45% { transform: rotate(-10deg); }
  70% { transform: rotate(6deg); }
}

/* 4. 收藏/星标触感微弹 */
@keyframes icon-pop {
  0%   { transform: scale(1); }
  45%  { transform: scale(1.18); }
  100% { transform: scale(1); }
}
.icon-btn[data-pop="true"] svg { animation: icon-pop 280ms var(--ease-spring-tactile); }
```

---

### 配方 8 · 背景微缩跟手底部抽屉（Vaul 风格景深与下拉关闭）

- 抽屉打开时，主内容外框 `[data-sheet-backdrop]` 同步柔和后退：`transform: scale(0.96); border-radius: 16px; transition: transform 320ms var(--ease-spring-smooth), border-radius 320ms var(--ease-effect);`（关闭时复位），营造实体层叠景深。
- 顶部居中放置 `36px × 4px` 柔和抓手条（`border-radius: 99px`）作为清晰下拉线索；内容滚区设 `overscroll-behavior: contain`，仅在 `scrollTop <= 0` 且向下拉动（`dy > 0`）时 1:1 跟随 `translate3d(0, dy, 0)`，松手若 `dy > 96px` 或速度 `> 0.5px/ms` 顺势关闭（`150ms`），否则以 `--ease-spring-tactile` 弹回。

---

### 配方 9 · 等宽数字位级滚动过渡（NumberFlow 风格 Digit Roll）

用于余额、价格月/年切换、延迟汇总与 KPI 跳变：按位拆成独立裁剪槽，数值变更时平滑滚过数字带，强制配 `tabular-nums`。**无障碍必守**：视觉滚轮容器必须标记 `aria-hidden="true"`，并在旁用 `.sr-only` 提供真实可读数值，避免屏幕阅读器连续朗读 `0123456789`。

```html
<span class="sr-only" id="digit-live">2</span>
<span class="digit-slot" aria-hidden="true">
  <span class="digit-reel" style="--digit: 2">
    <span>0</span><span>1</span><span>2</span><span>3</span><span>4</span>
    <span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>
  </span>
</span>
```

```css
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
.digit-slot {
  display: inline-block;
  height: 1em;
  line-height: 1;
  overflow: hidden;
  vertical-align: -0.12em;
  font-variant-numeric: tabular-nums;
}
.digit-reel {
  display: flex;
  flex-direction: column;
  transform: translate3d(0, calc(var(--digit, 0) * -1em), 0);
  transition: transform 320ms var(--ease-spring-smooth);
}
.digit-reel > span { height: 1em; display: block; text-align: center; }
```

---

### 配方 10 · 可中断堆叠展开 Toast（Sonner 风格，避让底栏主控件）

**核心原则**：连发提示必须用 **CSS Transition**（可随时中途重算目标位，不闪跳），而非不可中断的 `@keyframes`；默认靠页面右上角或底栏上方安全区（`bottom: calc(var(--bottom-bar-h, 0px) + 16px)`），绝不居中遮挡播放条或提交按钮。

```css
.toast-stack {
  position: fixed;
  right: 16px;
  bottom: calc(var(--bottom-bar-h, 0px) + 16px);
  z-index: 60;
  width: min(320px, calc(100vw - 32px));
  pointer-events: none;
}
.toast-item {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  pointer-events: auto;
  transform-origin: bottom center;
  /* --idx: 0 为最新一条，依次向上叠缩；容器 [data-expanded="true"] 时扇形展开 */
  transform: translate3d(0, calc(var(--idx, 0) * -10px), 0) scale(calc(1 - var(--idx, 0) * 0.05));
  opacity: calc(1 - var(--idx, 0) * 0.18);
  transition: transform 280ms var(--ease-spring-smooth), opacity 200ms var(--ease-effect);
}
.toast-stack[data-expanded="true"] .toast-item {
  transform: translate3d(0, calc(var(--idx, 0) * -58px), 0) scale(1);
  opacity: 1;
}
```

---

### 配方 11 · 长按环形进度防误触确认按钮（Hold-to-Confirm，源自 Kokonut UI 思路）

用于已看清对象与后果的确认步骤。按满只标记就绪，仍在按钮内松手才执行。显示“按住，满环后松开”和就绪反馈。另给可点按、可键盘操作的常规确认入口，调用同一业务防重逻辑。滑出、系统取消和失焦均复位。危险操作不靠时长代替明确确认。

```css
.hold-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px; /* 同行与 .btn 保持等高；移动端独立底栏可整行统一放大至 40–44px */
  padding: 0 14px;
  border-radius: 8px;
  user-select: none;
  touch-action: none;
}
.hold-ring { width: 18px; height: 18px; transform: rotate(-90deg); flex-shrink: 0; }
.hold-ring circle { fill: none; stroke-width: 2.2; }
.hold-ring .track { stroke: currentColor; opacity: 0.22; }
.hold-ring .prog {
  stroke: currentColor;
  stroke-dasharray: 50.27; /* 2 * pi * 8 */
  stroke-dashoffset: 50.27;
  transition: stroke-dashoffset 140ms var(--ease-effect);
}
.hold-btn[data-holding="true"] .hold-ring .prog {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset var(--hold-time, 1200ms) linear;
}
```

```js
function bindHoldConfirm(btn, onConfirm, ms = 1200) {
  let timer, activeId = null;
  btn.style.setProperty('--hold-time', ms + 'ms');
  const inside = e => btn.contains(document.elementFromPoint(e.clientX, e.clientY));
  const cancel = () => {
    clearTimeout(timer);
    activeId = null;
    btn.dataset.holding = 'false';
    delete btn.dataset.ready;
  };
  btn.addEventListener('pointerdown', e => {
    if (activeId !== null || !e.isPrimary || e.button !== 0) return;
    activeId = e.pointerId;
    btn.setPointerCapture(activeId);
    btn.dataset.holding = 'true';
    timer = setTimeout(() => { btn.dataset.ready = 'true'; }, ms);
  });
  btn.addEventListener('pointermove', e => {
    if (e.pointerId === activeId && !inside(e)) cancel();
  });
  btn.addEventListener('pointerup', e => {
    if (e.pointerId !== activeId) return;
    const ok = btn.dataset.ready && !btn.disabled && inside(e);
    cancel();
    if (ok) onConfirm();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    btn.addEventListener(type, e => { if (e.target === btn && e.pointerId === activeId) cancel(); });
  }
  window.addEventListener('blur', cancel);
}
```

---

### 配方 12 · 异步提交按钮原位三态流转（In-Place Async Promise Button：Idle → Pending → Done ✓，源自 Liquid Glass 思路）

- **适用与护栏**：用于“发布 / 部署 / 保存配置 / 导出”等结果直接归属按钮自身的单次异步提交；通过 `display: inline-grid` 将三态文案叠放在同一 `grid-area: 1 / 1`，**按钮外框天然锁死在最宽文案尺寸（全程 `0px` 宽高跳动）**；必须传入真实异步 Promise（严禁套假 `setTimeout` 冒充完成）。

```html
<button class="btn btn-primary async-action-btn" type="button" data-state="idle">
  <span class="async-slot" data-slot="idle">发布变更</span>
  <span class="async-slot" data-slot="pending" aria-hidden="true">
    <i class="async-spinner is-loading-spinner"></i>发布中…
  </span>
  <span class="async-slot" data-slot="done" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="check-draw" d="M20 6 9 17l-5-5"/></svg>已发布
  </span>
</button>
```

```css
.async-action-btn {
  display: inline-grid;
  align-items: center;
  justify-items: center;
}
.async-action-btn .async-slot {
  grid-area: 1 / 1;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  opacity: 0;
  transform: translate3d(0, 5px, 0);
  transition: opacity 160ms var(--ease-effect), transform 220ms var(--ease-snappy);
  pointer-events: none;
}
.async-action-btn[data-state="idle"] [data-slot="idle"],
.async-action-btn[data-state="pending"] [data-slot="pending"],
.async-action-btn[data-state="done"] [data-slot="done"] {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
.async-action-btn[data-state="pending"] { cursor: progress; pointer-events: none; }
.async-action-btn .check-draw {
  stroke-dasharray: 28;
  stroke-dashoffset: 28;
  transition: stroke-dashoffset 280ms var(--ease-snappy);
}
.async-action-btn[data-state="done"] .check-draw { stroke-dashoffset: 0; }
@keyframes async-spin { to { transform: rotate(360deg); } }
.async-spinner {
  width: 14px;
  height: 14px;
  border-radius: 9999px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: async-spin 720ms linear infinite;
}
```

```js
function bindAsyncAction(btn, runTask, { resetAfter = 2200, onError } = {}) {
  let timer = null;
  btn.addEventListener('click', async () => {
    if (btn.dataset.state === 'pending') return;
    clearTimeout(timer);
    btn.dataset.state = 'pending';
    btn.setAttribute('aria-busy', 'true');
    try {
      await runTask();
      btn.dataset.state = 'done';
      btn.removeAttribute('aria-busy');
      if (resetAfter > 0) {
        timer = setTimeout(() => { btn.dataset.state = 'idle'; }, resetAfter);
      }
    } catch (err) {
      btn.dataset.state = 'idle';
      btn.removeAttribute('aria-busy');
      onError?.(err);
    }
  });
}
```

---

### 配方 13 · 轨道拖拽滑动确认（Slide-to-Confirm Track，与配方 11 长按确认互补）

滑动用于明确对象、后果和退出路径之后的确认步骤。按住拖过阈值再正常松手才执行。另提供真实按钮，点按或键盘打开同一确认流程。键盘快捷键不能替代 [WCAG 2.5.7 要求的单指针路径](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)。示例用原生确认框，生产环境传入包含当前对象及后果的确认函数。组件卸载时清除监听。

```html
<div class="slide-confirm" data-state="idle">
  <span class="slide-confirm-label" role="status">滑动确认发布上线</span>
  <button class="slide-confirm-thumb" type="button" aria-label="向右滑动或点按打开发布确认">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
  </button>
</div>
<button type="button" class="confirm-by-tap">点按确认发布…</button>
```

```css
.slide-confirm {
  --slide-x: 0px;
  --slide-prog: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 280px;
  height: 44px;
  padding: 3px;
  border-radius: 9999px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
  user-select: none;
  touch-action: pan-y pinch-zoom;
}
.slide-confirm-label {
  font-size: var(--fs-sm, 0.875rem);
  font-weight: 500;
  color: var(--text-muted);
  opacity: calc(1 - var(--slide-prog, 0) * 0.85);
  transition: opacity 140ms var(--ease-effect);
  pointer-events: none;
}
.slide-confirm-thumb {
  position: absolute;
  left: 3px;
  top: 3px;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 9999px;
  background: var(--accent);
  color: var(--text-on-accent);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 2px 6px rgba(15,23,42,.16);
  cursor: grab;
  transform: translate3d(var(--slide-x, 0px), 0, 0);
  transition: transform var(--dur-spring-tactile) var(--ease-spring-tactile);
}
.slide-confirm.is-dragging .slide-confirm-thumb {
  transition: none !important;
  cursor: grabbing;
}
.slide-confirm-thumb:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.confirm-by-tap { min-height: 44px; margin-top: 8px; }
@media (prefers-reduced-motion: reduce) {
  .slide-confirm-thumb, .slide-confirm-label { transition: none; }
}
```

```js
function bindSlideConfirm(track, onConfirm, {
  doneText = '已确认上线', ask = () => confirm('确认发布当前版本上线？'),
  tap = track.nextElementSibling,
} = {}) {
  const thumb = track.querySelector('.slide-confirm-thumb');
  const label = track.querySelector('.slide-confirm-label');
  const initialText = label.textContent;
  let activeId = null, startX = 0, maxTravel = 0, currentX = 0;

  const reset = () => {
    track.dataset.state = 'idle';
    track.style.setProperty('--slide-x', '0px');
    track.style.setProperty('--slide-prog', '0');
    label.textContent = initialText;
  };

  const commit = async () => {
    maxTravel = Math.max(0, track.clientWidth - thumb.offsetWidth - 6);
    track.dataset.state = 'pending';
    if (tap?.matches('.confirm-by-tap')) tap.disabled = true;
    track.style.setProperty('--slide-x', `${maxTravel}px`);
    track.style.setProperty('--slide-prog', '0');
    label.textContent = '正在执行…';
    try {
      await onConfirm();
      track.dataset.state = 'done';
      label.textContent = doneText;
      thumb.disabled = true;
    } catch {
      reset();
      label.textContent = '未发布，请重试';
      if (tap?.matches('.confirm-by-tap')) tap.disabled = false;
    }
  };

  const byTap = () => {
    if (activeId === null && track.dataset.state === 'idle' && ask()) commit();
  };
  if (tap?.matches('.confirm-by-tap')) tap.addEventListener('click', byTap);
  // 同一手势可能再发 click。仅允许真正的短点按或键盘/辅助技术激活。
  let moved = false;
  thumb.addEventListener('click', e => { if (!e.detail || !moved) byTap(); });
  thumb.addEventListener('pointerdown', (e) => {
    if (activeId !== null || !e.isPrimary || e.button !== 0 || track.dataset.state !== 'idle') return;
    activeId = e.pointerId;
    moved = false;
    startX = e.clientX;
    currentX = 0;
    maxTravel = Math.max(1, track.clientWidth - thumb.offsetWidth - 6);
    track.classList.add('is-dragging');
    thumb.setPointerCapture?.(e.pointerId);
  });

  thumb.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activeId) return;
    if (Math.abs(e.clientX - startX) > 5) moved = true;
    currentX = Math.min(maxTravel, Math.max(0, e.clientX - startX));
    track.style.setProperty('--slide-x', `${currentX}px`);
    track.style.setProperty('--slide-prog', (currentX / maxTravel).toFixed(3));
  });

  const finish = (e) => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    track.classList.remove('is-dragging');
    if (e.type !== 'pointerup' || Math.abs(e.clientX - startX) > 5) moved = true;
    if (e.type === 'pointerup' && currentX >= maxTravel * 0.82 && e.clientX - startX >= maxTravel * 0.82) commit();
    else reset();
  };
  thumb.addEventListener('pointerup', finish);
  thumb.addEventListener('pointercancel', finish);
  thumb.addEventListener('lostpointercapture', e => { if (e.target === thumb) finish(e); });
  window.addEventListener('blur', () => {
    if (activeId !== null) finish({pointerId: activeId, type: 'blur'});
  });
}
```

---

### 配方 14 · 触发器原位展开微面板（Trigger-Origin Unfolding Disclosure，源自 GlassPopover 思路）

- **适用与护栏**：围绕单个按钮（如定时提醒、导出格式、单行费用算式）就地展开的轻量面板，周围主页面保持可读可用；面板以触发角为 `transform-origin` 平滑展开（绝不从 `scale(0)` 突变），内含显式关闭按钮并支持点外部或按 `Escape` 收起后自动将键盘焦点归还触发器。

```html
<div class="unfold-anchor">
  <button class="btn btn-tonal unfold-trigger" type="button" aria-expanded="false" aria-controls="export-pop">导出选项</button>
  <div class="unfold-panel" id="export-pop" role="dialog" aria-label="导出选项" hidden>
    <div class="unfold-head">
      <span>选择导出范围</span>
      <button class="icon-btn unfold-close" type="button" aria-label="关闭导出选项">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="unfold-body">仅导出已筛选的 14 条异常记录</div>
  </div>
</div>
```

```css
.unfold-anchor { position: relative; display: inline-block; }
.unfold-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 40;
  min-width: 220px;
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 1px 2px rgba(15,23,42,.04), 0 10px 28px -6px rgba(15,23,42,.12);
  transform-origin: top right;
  opacity: 0;
  transform: scale(0.94) translate3d(0, -4px, 0);
  transition: opacity var(--dur-enter) var(--ease-effect),
              transform var(--dur-enter) var(--ease-snappy);
}
.unfold-panel.is-open {
  opacity: 1;
  transform: scale(1) translate3d(0, 0, 0);
}
.unfold-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: var(--fs-sm, 0.875rem);
  font-weight: 600;
}
```

```js
function bindUnfoldPanel(anchor) {
  const trigger = anchor.querySelector('.unfold-trigger');
  const panel = anchor.querySelector('.unfold-panel');
  const closeBtn = anchor.querySelector('.unfold-close');

  const close = (restoreFocus = false) => {
    if (panel.hidden) return;
    panel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    if (restoreFocus) trigger.focus();
  };

  const open = () => {
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => panel.classList.add('is-open'));
  };

  trigger.addEventListener('click', () => (panel.hidden ? open() : close(true)));
  closeBtn?.addEventListener('click', () => close(true));
  document.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !anchor.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.stopPropagation();
      close(true);
    }
  });
}
```

---

### 配方 15 · 液态玻璃黏滞流体动效与双节奏（Viscous Liquid Flow & Dual-Tempo）

以下时长和 `data-glass-tempo` 是本配方的 CSS 示例参数。需要 OneMoreThink 画质和交互时，取 [官方逐组件示例](../liquid-glass-ui-samples.md) 的 WebGL2 组件，按组件使用官方默认节奏与 `quick`。

- **适用与节奏选型**：
  - **Fluid 液态流动（默认，无属性或 `data-glass-tempo="fluid"`）**：用于标志性液态玻璃控件（`Button` 异相晃动与 Gel Pull、`Tabs` / `Switch` 行程膨胀清透、`Slider` 速度拉伸、`Select/Popover/Menu` 液桥与双轴展开、`Sweep` `1350ms` 双层波峰揭幕）。
  - **Quick 干脆快切（`data-glass-tempo="quick"`）**：用于高频键盘流、密集台账/控制台与连续快捷弹出菜单，将展开/收起压缩为 `250ms / 200ms`（`cubic-bezier(0.23, 1, 0.32, 1)`），`Sweep` 缩短至 `520ms`。
  - **合成层护栏**：动效只作用于 `transform`、`opacity`、`clip-path`、`box-shadow` 与自定义属性，绝不在 `backdrop-filter` 容器上直接动画 `filter: blur()`；同时提供 `@media (prefers-reduced-motion: reduce)` 归零降级。

```css
:root {
  --dur-liquid-press: 540ms;
  --dur-liquid-hover: 620ms;
  --dur-liquid-glide: 560ms;
  --dur-liquid-morph: 580ms;
  --dur-liquid-sweep: 1350ms;
  --dur-neck-open: 530ms;
  --dur-neck-close: 260ms;
  --ease-liquid-press: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-liquid-hover-x: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-liquid-hover-y: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-liquid-glide: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-liquid-morph: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-quick: cubic-bezier(0.23, 1, 0.32, 1);
}

@supports (animation-timing-function: linear(0, 1)) {
  :root {
    /* PRESS (omega=16, zeta=0.6) */
    --ease-liquid-press: linear(
      0, 0.116 6.2%, 0.362 12.5%, 0.624 18.8%, 0.840 25.0%, 0.987 31.2%,
      1.066 37.5%, 1.094 43.8%, 1.089 50.0%, 1.067 56.2%, 1.042 62.5%,
      1.020 68.8%, 1.004 75.0%, 0.995 81.2%, 0.991 87.5%, 0.991 93.8%, 1
    );
    /* HOVER_X (omega=17, zeta=0.42) & HOVER_Y (omega=12, zeta=0.34) 异相振荡 */
    --ease-liquid-hover-x: linear(
      0, 0.142 5.6%, 0.455 11.1%, 0.790 16.7%, 1.050 22.2%, 1.196 27.8%,
      1.233 33.3%, 1.195 38.9%, 1.120 44.4%, 1.043 50.0%, 0.984 55.6%,
      0.953 61.1%, 0.946 66.7%, 0.956 72.2%, 0.974 77.8%, 0.991 83.3%,
      1.005 88.9%, 1.011 94.4%, 1
    );
    --ease-liquid-hover-y: linear(
      0, 0.077 5.6%, 0.270 11.1%, 0.524 16.7%, 0.785 22.2%, 1.014 27.8%,
      1.184 33.3%, 1.286 38.9%, 1.321 44.4%, 1.300 50.0%, 1.240 55.6%,
      1.160 61.1%, 1.076 66.7%, 1.001 72.2%, 0.944 77.8%, 0.910 83.3%,
      0.897 88.9%, 0.902 94.4%, 1
    );
    /* GLIDE (560ms) & MORPH (580ms, zeta=0.58) */
    --ease-liquid-glide: linear(
      0, 0.084 6.2%, 0.272 12.5%, 0.487 18.8%, 0.685 25.0%, 0.843 31.2%,
      0.955 37.5%, 1.023 43.8%, 1.058 50.0%, 1.068 56.2%, 1.063 62.5%,
      1.051 68.8%, 1.036 75.0%, 1.022 81.2%, 1.011 87.5%, 1.004 93.8%, 1
    );
    --ease-liquid-morph: linear(
      0, 0.105 6.2%, 0.333 12.5%, 0.587 18.8%, 0.807 25.0%, 0.966 31.2%,
      1.060 37.5%, 1.101 43.8%, 1.105 50.0%, 1.087 56.2%, 1.060 62.5%,
      1.034 68.8%, 1.013 75.0%, 0.999 81.2%, 0.991 87.5%, 0.989 93.8%, 1
    );
  }
}

[data-glass-tempo="quick"] {
  --dur-liquid-press: 200ms;
  --dur-liquid-hover: 220ms;
  --dur-liquid-glide: 250ms;
  --dur-liquid-morph: 250ms;
  --dur-liquid-sweep: 520ms;
  --dur-neck-open: 250ms;
  --dur-neck-close: 200ms;
  --ease-liquid-press: var(--ease-quick);
  --ease-liquid-hover-x: var(--ease-quick);
  --ease-liquid-hover-y: var(--ease-quick);
  --ease-liquid-glide: var(--ease-quick);
  --ease-liquid-morph: var(--ease-quick);
}

/* 1) Tabs 更高清透折射透镜滑动 + 落位微收缩 */
.glass-indicator {
  transform: translateX(calc(var(--selected, 0) * 100%)) scale(1, 1);
  transition: transform var(--dur-liquid-glide) var(--ease-liquid-glide), box-shadow 420ms var(--ease-effect);
}
.glass-tabs[data-moving="true"] .glass-indicator {
  transform: translateX(calc(var(--selected, 0) * 100%)) scale(1.12, 1.32);
}
.glass-tabs[data-condensing="true"] .glass-indicator {
  transform: translateX(calc(var(--selected, 0) * 100%)) scale(0.98, 1.03);
}

/* 2) Popover 双轴异相摊开（纵轴先行、横轴柔和过冲） */
@keyframes glass-morph-in {
  0%   { opacity: 0; transform: translateY(-8px) scale(0.76, 0.42); }
  38%  { opacity: 1; transform: translateY(1px) scale(0.88, 1.045); }
  70%  { opacity: 1; transform: translateY(0) scale(1.032, 0.985); }
  100% { opacity: 1; transform: translateY(0) scale(1, 1); }
}

/* 3) Select 弯曲沙漏液桥拉断 */
@keyframes glass-neck-sever {
  0%   { opacity: 0.96; transform: scaleY(0.35) scaleX(1.25); clip-path: polygon(8% 0%, 92% 0%, 74% 50%, 94% 100%, 6% 100%, 26% 50%); }
  38%  { opacity: 0.9;  transform: scaleY(1.24) scaleX(0.92); clip-path: polygon(16% 0%, 84% 0%, 56% 50%, 84% 100%, 16% 100%, 44% 50%); }
  66%  { opacity: 0.55; transform: scaleY(1.06) scaleX(0.32); clip-path: polygon(32% 0%, 68% 0%, 51% 50%, 66% 100%, 34% 100%, 49% 50%); }
  100% { opacity: 0;    transform: scaleY(0.18) scaleX(0.06); clip-path: polygon(44% 0%, 56% 0%, 50% 50%, 56% 100%, 44% 100%, 50% 50%); }
}
```

```js
/* Switch 行程清透保持（data-travelling）与 Slider 指针速度拉伸（--vel-sx / --vel-sy） */
function bindLiquidSwitchAndSlider(root = document) {
  const isFluid = () => document.documentElement.dataset.glassTempo !== 'quick';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  for (const sw of root.querySelectorAll('.switch')) {
    let timer;
    sw.addEventListener('change', () => {
      clearTimeout(timer);
      if (reduced.matches) return;
      sw.dataset.travelling = 'true';
      timer = setTimeout(() => { delete sw.dataset.travelling; }, isFluid() ? 560 : 240);
    });
  }

  for (const slider of root.querySelectorAll('.range')) {
    let active = null, lastX = 0, lastT = 0, relax;
    const resetVel = () => {
      clearTimeout(relax);
      slider.style.setProperty('--vel-sx', '1');
      slider.style.setProperty('--vel-sy', '1');
    };
    slider.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || active !== null) return;
      active = e.pointerId;
      slider.setPointerCapture?.(active);
      slider.dataset.dragging = 'true';
      lastX = e.clientX;
      lastT = performance.now();
    });
    slider.addEventListener('pointermove', (e) => {
      if (active !== e.pointerId || reduced.matches) return;
      const now = performance.now();
      const vx = Math.abs(e.clientX - lastX) / Math.max(8, now - lastT);
      const stretch = Math.min(0.24, vx * 0.16);
      slider.style.setProperty('--vel-sx', (1 + stretch).toFixed(3));
      slider.style.setProperty('--vel-sy', (1 - stretch * 0.52).toFixed(3));
      lastX = e.clientX;
      lastT = now;
      clearTimeout(relax);
      relax = setTimeout(resetVel, 95);
    });
    const end = e => {
      if (active === null || (e.type !== 'blur' && e.pointerId !== active)) return;
      active = null;
      delete slider.dataset.dragging;
      resetVel();
    };
    window.addEventListener('blur', end);
    slider.addEventListener('lostpointercapture', end);
    slider.addEventListener('pointerup', end);
    slider.addEventListener('pointercancel', end);
  }
}
```
