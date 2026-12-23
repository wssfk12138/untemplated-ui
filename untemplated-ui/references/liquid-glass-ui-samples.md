# Liquid Glass UI 逐组件对照与离线样例

[打开 21 个官方演示的离线预览](../assets/liquid-glass-ui-samples.html) · [解包 TSX、着色器和依赖清单](../assets/liquid-glass-source.zip) · [第三方许可](../assets/liquid-glass-notices.txt)

基线为 OneMoreThink 英文版 /docs 与官方源码提交 `476bd84cf60d344ce76c76625bfde2ece43bfe4b`。离线预览采用同一批官方演示、WebGL2、控件行为和弹簧。页首「播放速度」默认选「官网节奏 1×」，逐组件使用上游节奏。选「慢速观摩 0.75×」可看清弹簧、液桥、Tabs 数字与整页波纹。选「官方快切」会调用官方 `setGlassTempo('quick')`。与官网取证时选 1×，并对齐主题、底纹、控件尺寸和交互阶段。慢速时钟只作用于预览 HTML 的动效，演示中的实时时钟和模拟请求仍用实际时间。系统的减少动态效果设置适用于三个档位。[官网总览](https://liquidglass.onemorethink.dev/docs) · [固定版本源码](https://github.com/bilalgursen/liquid-glass/tree/476bd84cf60d344ce76c76625bfde2ece43bfe4b)

## 彩色底景上的动作

[打开三景交互](../assets/studies/glass.html) · [单独取用引擎、底景与控件](craft-library/selected-studies.md#三景玻璃)。在极光海岸、琥珀光带与翡翠叶脉上试用播放、滑杆、开关、分段选取。此为补充研究，原 21 例的版本与节奏独立保留。

## 复用到自己的项目

1. **React 19 + Tailwind v4**。从源码包的 `component-map.json` 查组件名、演示入口和依赖版本。复制 `src/components/liquid-glass/` 及选中的演示文件，将 `@/` 指向项目源码目录。保留组件、着色器和弹簧源码。可以用官方 CLI 安装单个 registry 项，例如 `npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json`。在线 registry 会随官方更新，严格复现本预览时取本地固定源码。[官方安装](https://liquidglass.onemorethink.dev/docs/installation)
2. **加载主题和字体**。在应用入口引入源码包的 `src/styles.css`，沿用其中的暗色变体、字体角色和主题变量，在 `<html>` 上设 `data-theme="light"` 或 `data-theme="dark"`。可加载下方的官网字体样式表。项目若需断网运行，用许可文件列出的三个 Fontsource 包本地提供相同字体及字重，确保 CSS 家族名匹配 `Cal Sans`、`Geist`、`Geist Mono`。Badge 的展示文字需要 Cal Sans 400，Slide to Confirm 时钟需要 Geist 600。字体会影响控件宽度、字重和玻璃透镜的观感。[字体许可](../assets/liquid-glass-notices.txt)
3. **组装页面并检查交互**。沿演示的 import、props 和 DOM 结构接线，再替换文案、日期、底纹和模拟业务值。按下表的关键动作查看静息、行程和落位三态。Button、Select 和 Sweep 已在独立 React 项目中构建并检查了代表性运行路径。其它组件可沿相同源码入口接入，按目标宿主实测。
4. **单文件预览与无框架降级**。HTML 内嵌运行代码、字体和材质。已经通过本地 HTTP 验证，内置浏览器的文件协议限制使 `file://` 路径未获验证。已有无框架应用可用 CSS 近似，参考 [表面材质](craft-library/surface-icon-and-control-primitives.md)、[着色槽](craft-library/chromatic-and-type-systems.md) 与 [动效配方 15](craft-library/motion-and-gesture-recipes.md#配方-15--液态玻璃黏滞流体动效与双节奏viscous-liquid-flow--dual-tempo)。官方组件对无 WebGL2 和减少动态效果各有回退。

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cal+Sans&amp;family=Geist:wght@300;400;500;600&amp;family=Geist+Mono:wght@400;500&amp;display=swap">
```

```tsx
import { GlassButton } from '@/components/liquid-glass/glass-button'

export function PreviewButton() {
  return <GlassButton size="xl" tint={0}>预览</GlassButton>
}
```

Button 的完整背景和图标取 `glass-button-clear.tsx`。这些演示使用 WebGL2 取样实际底纹。保留 DOM 背景，或替换成业务自身需要的底纹。

## 组件对照

| 组件与离线入口 | 源码包内 `src/docs/demos/` 的文件 | 对照时操作 |
| --- | --- | --- |
| [Button](../assets/liquid-glass-ui-samples.html#button) | `glass-button-clear.tsx` | 按住拖出胶囊边界，查看网格折射、凝胶拉伸与松手回弹。 |
| [Action Button](../assets/liquid-glass-ui-samples.html#action-button) | `glass-action-button-basic.tsx` | 按下 Deploy，观察水滴融入、加载与完成，再用 Start over 复位。 |
| [Tabs](../assets/liquid-glass-ui-samples.html#tabs) | `glass-tabs-basic.tsx` | 从 Week 拖到 Year，观察选中透镜滑动及数据变化。 |
| [Badge](../assets/liquid-glass-ui-samples.html#badge) | `glass-badge-basic.tsx` | 观察连续流动文字在玻璃边缘的淡出。 |
| [Slide to Confirm](../assets/liquid-glass-ui-samples.html#slide-to-confirm) | `glass-slide-to-confirm-mirror.tsx` | 拖住透镜到末端，观察拉伸并核对 Stopped。 |
| [Card](../assets/liquid-glass-ui-samples.html#card) | `glass-card-basic.tsx` | 查看天气卡的圆角、背后内容和高光边缘。 |
| [Slider](../assets/liquid-glass-ui-samples.html#slider) | `range-slider.tsx` | 从 40 拖到约 70 再松手，比较透镜形状、轨道与读数。 |
| [Switch](../assets/liquid-glass-ui-samples.html#switch) | `switch.tsx` | 按住拨动开关，查看光学变化和落位。 |
| [Checkbox](../assets/liquid-glass-ui-samples.html#checkbox) | `checkbox.tsx` | 切换方形与圆形样例，查看勾线与底层变化。 |
| [Select](../assets/liquid-glass-ui-samples.html#select) | `glass-select-basic.tsx` | 打开选项，观察液桥拉伸、分离及选项进入。 |
| [Button Group](../assets/liquid-glass-ui-samples.html#button-group) | `glass-button-group-basic.tsx` | 比较连体工具组，展开 More 检查关联浮层。 |
| [Dropdown Menu](../assets/liquid-glass-ui-samples.html#dropdown-menu) | `glass-dropdown-menu-basic.tsx` | 打开与关闭 Options，观察液桥的来回过程。 |
| [Popover](../assets/liquid-glass-ui-samples.html#popover) | `glass-popover-basic.tsx` | 打开 Remind me，查看面板从触发器摊开及 Escape 行为。 |
| [Menu](../assets/liquid-glass-ui-samples.html#menu) | `glass-menu-basic.tsx` | 展开 More，观察玻璃生长及子菜单。 |
| [Search](../assets/liquid-glass-ui-samples.html#search) | `glass-search-basic.tsx` | 输入查询，观察输入框长成结果容器及键盘选择。 |
| [Input](../assets/liquid-glass-ui-samples.html#input) | `glass-input-basic.tsx` | 从无焦点进入输入，查看边缘、前景与表单状态。 |
| [Dialog](../assets/liquid-glass-ui-samples.html#dialog) | `glass-dialog-basic.tsx` | 打开 Spring launch 并关闭，比较对话框动画和焦点。 |
| [Accordion](../assets/liquid-glass-ui-samples.html#accordion) | `glass-accordion-basic.tsx` | 展开一项再展开另一项，观察胶囊变卡片以及相邻项让位。 |
| [Toast](../assets/liquid-glass-ui-samples.html#toast) | `glass-toast-basic.tsx` | 按 Notify，查看页面倾斜和提示浮出。 |
| [Date Reel](../assets/liquid-glass-ui-samples.html#date-reel) | `glass-date-reel-basic.tsx` | 拨动滚轮再选 Tomorrow, 9:00，比较惯性、逐列落位与六列布局。比较时对齐日期和页面语言。 |
| [Sweep](../assets/liquid-glass-ui-samples.html#sweep) | `glass-sweep-basic.tsx` | 按 Pay now，观察模拟等待、绿色落位和整页波峰，再返回订单。 |

[材质练习](../assets/liquid-glass-ui-samples.html#material-lab)使用[生成的底纹](../assets/liquid-glass-material.webp)观察横竖网格、曲线和斜线怎样穿过透明按钮。这个底纹用于扩展测试场景。实装玻璃在宿主应用中优先用在导航、操作控件和短时浮层，长文与密集数据优先用稳定表面。
