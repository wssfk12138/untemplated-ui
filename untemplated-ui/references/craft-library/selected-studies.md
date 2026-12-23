# 从任务取素材

[四组实操与目录](../../assets/studies/index.html) · [三景玻璃](../../assets/studies/glass.html) · [作品、依赖和许可](../../assets/studies/CREDITS.txt)

先用一行说明谁在什么场合反复做哪件事，哪块要持续看，什么变化能证明完成。用相同数据和操作检验选材前后。只想改善按压反馈时，无须换整个界面的配色、字体和布局。

## 先找一项

在技能目录中运行，无须联网或安装 npm 依赖。一次看一个条目，勿读整份打包脚本或图片数据。

```sh
node scripts/compose-ui.cjs --studies 滑动
node scripts/compose-ui.cjs --study carousel
node scripts/compose-ui.cjs --take carousel --output ./carousel
node scripts/compose-ui.cjs --offline shelf --output ./shelf.html
node scripts/compose-ui.cjs --offline glass --scene amber --finish mist --output ./glass.html
node scripts/compose-ui.cjs --take lenses --output ./lenses
```

`--studies` 不加关键词看短清单。`--take` 向已有父目录下的新目录写入选中的文件及 `study.json`，含来源、限制、文件摘要。`lenses` 另带可改示例和三张解封的 PNG。`--offline` 是带许可的单页预览，体积较大。产品只取真正用到的资产，遵循各项许可。输出不会覆盖已有同名文件或目录。结构、动作和内部色阶用原来的 `--find`、`--read` 和 `--assess`；两套名称分开。

## 怎样组合

先选一种信息结构，再配能说明结果的动作。在内容、外轮廓、字形、材质之中，选择最能改变识别效果的一处承载画风。其他层呼应一个可复述的特征，例如同一边线、同一光向、同一节拍。把风格层拿掉，仍应能识别对象、状态和下一步。

| 目标 | 首选及可选搭档 | 避免与退路 |
| --- | --- | --- |
| 轻松的收藏或翻页 | `bitmap` 给页码和短标题，`bits` 描轮廓，`pixel-key` 看按钮结构 | 12px 字模用整数倍试排。视觉图标可小，热区独立。长文换正文体，当前页、收藏状态与总数始终独立。 |
| 对照艺术品 | `irises` 或 `milkmaid` 作主画，`carousel` 负责滑动。画外取一个明度足够的操作色 | 切换作者、画名、图与出处必须同步。保留全貌，避免玻璃或纸纹压在笔触上。无拖动时可点击切换。 |
| 批注与阅读 | `title-serif` 区分标题，`body-sans` 读正文。`hand`、`sketch` 或 `paper-light` 做批注或纸感 | 先看字再看纹理。用最高纹理强度和最长正文复查，弱设备保留平面。三款中文字体均为改名演示子集，不能据此承诺全字库覆盖。 |
| 重复选取、连续输入 | `split` 比较列表详情，`sidebar` 看入口归属，`combo` 看输入与选择，`drawer` 放临时设置 | 先确认框架。手机返回保留原选择与滚动，平板双栏切单栏不得丢草稿。桌面高频切换少走动，键盘关闭后归还焦点。 |
| 进度和结果 | `easing` 控制速度，`mark`、`toggle`、`panel` 分别处理收藏、开关和面板，真实等待用 `wait`，可选 `sound` | 一次动作给一个明确结果。图标动画停下后仍能判断成功与否。音频默认关闭，失败和静音可从界面独立判断。 |
| 趋势、分支与数值 | `bars` 比一个量，`line` 比同单位的多列，`flow` 看依赖 | 先给问题和关键数，精确值可回看，负值、缺失和零分别处理。折线不能替代依赖关系。 |
| 玻璃与静态构想 | `lenses` 做运行试验，`inspiration` 看三种外形 | 图中按钮、图标和刻度只供造型参考。重做可编辑文字、原生控件、焦点与状态。 |

**移植时做一次删减对照。** 同一视口、数据、焦点、主题，先去掉最显眼的装饰。若目标更容易找到，恢复原来的结构，仅留下能解释状态或品牌的细节。若去掉后内容失去层级，尝试用边界、间距或明度补回。审美偏好仍需看图和真实任务反馈。样张里的每个搭档都可去掉。

## 三景玻璃

沿用[原 21 例的引擎与许可](../liquid-glass-ui-samples.md)，这里单独研究真实底景、手感和可读性。`coast` 暗海用浅图标，`amber` 亮缎用深图标，`leaf` 密集叶脉先试柔雾。`clear` 看折射，`mist` 压干扰，`solid` 看去掉透明时状态是否完整。场景名是试验条件，项目内应换成实际内容并重查最亮和最暗的交界。

- `glass.html` 用按钮、原生范围输入、开关和单选组。`glass.css` 保持点击或触摸区域稳定。`glass.js` 的 `backdrop` 与画面共享居中裁切，含轨道。`mount` 将各小透镜交给同一 WebGL 2 引擎。迁移到滚动内容时要重采实际底层，不能拿固定贴图冒充页面折射。
- 按住播放键观察边缘，拖滑杆看轨道弯折，松开或取消再看归位。拖动底部分段并离手，确认切换只提交一次。鼠标点选、方向键与触屏拖动应指向同一结果。慢放只放慢弹簧，进度演示仍为 12 秒。减少动态时直接落位，系统减少透明、强制颜色或无 WebGL 时保留实色操作。
- [Apple 材质](https://developer.apple.com/design/human-interface-guidelines/materials)与[动效](https://developer.apple.com/design/human-interface-guidelines/motion)用于判断材质放在哪一层、什么动作值得表现。优先给导航与可操作前景。长时间注视的正文和精读数据需要稳定底色。原生 SwiftUI 另看[自定义玻璃视图](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)。此处是 Web 演示。

## 来源与边界

24 组第三方选材与 2 组补充研究分别登记在 [清单](../../assets/studies/catalog.js)。`mode` 标出浏览器脚本、字体、媒体、宿主源码等。React、Compose 和 HTML 源码片段保留上游结构，宿主依赖、局部样式与焦点处理须另核。四组实操用本地实现和浏览器库，原生搜索示例不代表已经移植 React Aria。不得将页面演示视为框架源码的编译验收。

只有登记的文件获选。Radix Colors 仅观察色阶分工，Phosphor 仅比较字重，Tabler 仅看一致的线性轮廓。三者不提供可提取资产，不照抄色值、路径、站点样张。外部站点、依赖、商标与其他馆藏各有边界。`files` 中列出单件出处和 SHA-256，文本以 UTF-8、LF 校验。字体改制、脚本打包、馆藏来源以及归属声明随组保留。公开使用前核对整包许可和目标项目的要求。
