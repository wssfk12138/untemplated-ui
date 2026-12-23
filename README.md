<p align="center"><strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  <img src="assets/readme/info-agent.svg" alt="Agent Skill · untemplated-ui">
  <img src="assets/readme/info-python.svg" alt="Python audit">
  <img src="assets/readme/info-license.svg" alt="License · MIT">
  <img src="assets/readme/info-benchmark.svg" alt="16 benchmark tasks">
  <img src="assets/readme/info-stylekit.svg" alt="StyleKit · offline">
  <a href="https://linux.do/"><img src="assets/readme/linux-do.svg" alt="LINUX DO 社区"></a></p>

<p align="center">
  <img src="assets/readme/cover.png" alt="Untemplated UI · 去模板界面设计，Floor → Reflex → Finish" width="1280">
</p>

<h1 align="center">Untemplated UI</h1>

<p align="center"><strong>让 AI 做界面时，先看用户要完成什么，再决定界面该长什么样。</strong></p>

<p align="center">存量界面精修 · 多方案设计 · 真实浏览器验收</p>

<p align="center">
  <a href="#sponsor"><img src="assets/readme/fastai-sponsor-zh.png" alt="FastAI 模型赞助商" width="109" height="28" align="middle"></a>
  <a href="#support"><img src="assets/readme/wechat-support-zh.svg" alt="微信 · 赞助本项目" height="28" align="middle"></a>
</p>

**Untemplated UI** 是给编程助手用的界面设计 skill。交给它一个已有页面，它先理清哪些按钮、数据和状态必须保留；给它一个新想法，它从任务流程开始组织画面。适合工具网页、移动端与平板应用、设置面板和桌面悬浮窗。

处理已有项目时，先列出不能丢的状态与操作；探索新布局时，让几套方案使用同一组数据。两种任务都可以通过交付页面复查结果。

> **赞助商**：[FastAI](https://www.fastaitoken.com/register?aff=BF9KNKFHX725&promo=WSSFK&utm=untemplated-ui) 是本项目的模型赞助商。如果你需要接入 DeepSeek、GLM、Kimi、GPT、Claude 等模型，可以了解其模型中转服务；注册即送 3 美元体验金。通过此链接注册或充值，作者会获得返利，用于继续维护本项目。[查看赞助说明 ↓](#sponsor)

## 为什么需要它

设置页改版后，“检查更新”和“安装更新”仍要能分开操作。探索多个方案时，用户应该能从布局和操作顺序中看出区别。这个技能从这些具体要求出发。

| 你手上的任务 | 适合交给它的工作 |
| --- | --- |
| 已有 UI 要精修 | 先盘点原页面的字段、操作和状态，再调整层级、字号、间距和触控区域；交付时复查关键操作。 |
| 从一句话开始做原型 | 按使用场景从离线 StyleKit 的 148 种风格和项目自带的界面范例中选择。例如，审阅合同时让原文和脱敏结果并排，巡检节点时突出异常线路。 |
| 要几个真正不同的方案 | 共用数据和状态，改变导航、主要操作区域或阅读顺序，让每种方案都有可说明的取舍。 |

<a id="install"></a>

## 快速开始

### 作为技能安装

在[最新发行页](https://github.com/wssfk12138/untemplated-ui/releases/latest)下载并解压技能 ZIP，把包含 `SKILL.md` 的整个 `untemplated-ui` 文件夹放入宿主的技能目录。保留 `references/`、`assets/` 和 `scripts/` 的相对位置。

| 宿主 | 安装位置 |
| --- | --- |
| Codex | `~/.codex/skills/untemplated-ui/` |
| Claude Code | `~/.claude/skills/untemplated-ui/` |

### 安装本地分发包

打开解压后的仓库，将其中的 [untemplated-ui 技能目录](untemplated-ui/SKILL.md) 复制到上表所列位置。

### 准备第一项任务

挑一个可以打开的页面，写下想改的布局、必须保留的动作和常用屏幕宽度。

### 调用技能

在 Codex 的新对话中输入 `$untemplated-ui`。其他宿主可按技能名启用。第一次尝试时，可以拿一个自己熟悉、改完容易核对的页面：

```text
$untemplated-ui 帮我精修这个设置页。在 1024 × 768 的笔记本上，要能看全配置项；“检查更新”和“安装更新”仍然是两个独立动作。请用实际页面验证。
```

### 试用离线示例

在解压后的技能目录里打开 `assets/ui-parts/compare.html`，切换三种布局，观察同一份内容和选中项如何呈现。打开 `assets/studies/index.html` 浏览选材图册，或在 `assets/studies/glass.html` 中用三种背景对比清透、柔雾和实色控件。[选材指南](untemplated-ui/references/craft-library/selected-studies.md)介绍了如何单独提取和复用素材。

要查找单个部件或核对素材来源与许可，可在技能目录用 Node.js 运行以下命令，无需安装 npm 依赖。

```sh
node scripts/compose-ui.cjs --find 边缘遮罩
node scripts/compose-ui.cjs --study carousel
```

## 模型与成本

按当前任务选读本地风格资料。实测表分列输入、缓存输入、输出和模型响应次数，可用于比较本轮两组的用量。

## 输入是什么

精修时提供现有界面、代码和需要保留的操作。新建时从一段使用场景开始，有参考图、样例数据或窄屏要求时一并提供。

## 工作流

[![输入、分流、实现与核验](assets/readme/workflow-zh.svg)](assets/readme/workflow-zh.svg)

| 阶段 | 主要动作 | 产出 |
|---|---|---|
| 确认范围 | 明确任务、屏幕和保留项 | 改动边界 |
| 选择路径 | 精修已有页面或设计新原型 | 布局与取舍 |
| 实现交互 | 接入数据、控件和状态 | 可操作页面 |
| 实际核验 | 在目标视口完成关键操作 | 截图与检查记录 |

### 交付后如何复查

打开交付文件，在常用窗口和最窄目标窗口各走一次原任务。下方截图可点击查看原尺寸。

<a id="showcase"></a>

## 看实测对比

### W11 · 同一张设置页，两份交卷

题目只要求把现有代理订阅设置面板改得更整齐，并保留全部配置项、按钮和链接。下图是两组交卷的默认状态，均从归档 HTML 在 Chrome 中以 **1024 × 768** 重新截取。对照时可以先找同一对动作：“检查更新”之后，还要能独立选择“安装更新”。

| B 组 · 无 skill | A 组 · 启用 Untemplated UI |
| --- | --- |
| [![无 skill 的设置页，含版本工具栏和左右配置区](assets/readme/w11-without.png)](assets/readme/w11-without.png) | [![启用 skill 的设置页，含检查更新和安装更新两个独立按钮](assets/readme/w11-with.png)](assets/readme/w11-with.png) |

<details>
<summary>展开查看两组拿到的原始页面</summary>

[![W11 原始 HTML，粗黑边框、亮绿色运行状态和双栏表单](assets/readme/w11-baseline.png)](assets/readme/w11-baseline.png)

</details>

### W07 · 一个专注计时器，三种用法

同一组任务与每周记录，要做三套可切换的界面。下面三张都是 **A 组同一份交卷**在 1440 × 900 下的实测截图。看计时器的位置，就能看出每套方案把哪件事放在第一位。

| 时间台账 | 专注留白 | 任务工作台 |
| --- | --- | --- |
| [![时间台账](assets/readme/w07-a.png)](assets/readme/w07-a.png) | [![专注留白](assets/readme/w07-b.png)](assets/readme/w07-b.png) | [![任务工作台](assets/readme/w07-c.png)](assets/readme/w07-c.png) |
| 左侧计时，中间记任务，右侧看本周投入。 | 把当前倒计时放到中央，任务退到侧边。 | 让三列看板占主位，计时控件贴在底部。 |

点图可查看原尺寸。

<a id="benchmark"></a>

## 实验数据

2026-12-03，两个对话使用相同的 OpenAI `gpt-6.1-sol`、`high` 和 Fast 设置，依序完成 16 道题：6 道新建单方案、4 道多方案、6 道存量精修。每组各交 16 份 HTML。

| 本轮记录 | A 组 · 启用 skill | B 组 · 无 skill |
| --- | --- | --- |
| 输入 token（含缓存） | 37,938,772 | 48,585,170 |
| 其中缓存输入 token | 36,842,112 | 47,442,176 |
| 输出 token | 437,518 | 466,560 |
| 模型响应数 | 259 | 382 |

这是同一模型、同一套题的一轮记录。两组各自沿用同一对话，后题包含前题上下文。W10 的 B 组经桌面端恢复时看到了技能目录，工具日志中未见读取技能文件；W11 起恢复目录隔离。上述数值记录用量，本轮未给作品打分。

## 隐私与边界

> [!IMPORTANT]
> 公开展示前请检查页面截图、模拟账单与日志中是否带有个人资料、密钥或本机路径。本次实验数据对应列出的模型和任务。

## 兼容性

| 用途 | 环境 |
|---|---|
| 加载技能 | 支持 Agent Skills 的宿主，安装目录见「快速开始」 |
| 源码检查 | Python |
| 按需检索与导出素材 | Node.js |
| 几何与交互检查 | 真实浏览器 |

## 项目结构

```text
untemplated-ui/
├── SKILL.md
├── agents/openai.yaml
├── assets/
│   ├── review-template.md
│   ├── ui-parts/
│   └── studies/
├── preferences/user-defaults.md
├── references/
│   ├── craft-library/
│   └── stylekit/
└── scripts/
    ├── compose-ui.cjs
    ├── materials.cjs
    ├── studies.cjs
    ├── score-style-source.py
    └── inspect-style-roles.js
```

## 开发与测试

包里的 `scripts/score-style-source.py` 可初筛 HTML/CSS；`scripts/inspect-style-roles.js` 可在真实浏览器里检查溢出、触控区域和被挤压的面板。两者都输出供复核的线索。

```bash
python untemplated-ui/scripts/score-style-source.py --html index.html --check-aesthetics
```

<a id="community"></a>

## 贡献

欢迎到 [LINUX DO 社区](https://linux.do/) 交流。如果遇到窄屏溢出、按钮消失或几套方案看起来一样，反馈时附上原始提示词、视口宽度和截图，其他人会更容易复现。

## 参考与致谢

感谢 [AnxForever/stylekit](https://github.com/AnxForever/stylekit) 提供风格参考，也感谢参与测试并分享可复现问题的用户。

## 许可证

内置 StyleKit 素材来自 [AnxForever/stylekit](https://github.com/AnxForever/stylekit)，依 MIT 许可分发，版权归属为 Copyright (c) 2026 AnxForever。分发这些素材时请随附 [StyleKit 许可全文](untemplated-ui/references/stylekit/NOTICE.md)。Untemplated UI 本体采用 [MIT 许可证](LICENSE)。Liquid Glass 随包组件、运行依赖和字体的授权见[第三方许可声明](untemplated-ui/assets/liquid-glass-notices.txt)。选材图册和三景玻璃中各项素材的来源、改动和许可见[选材声明](untemplated-ui/assets/studies/CREDITS.txt)。第三方名称和标志归各自权利人所有。

<a id="sponsor"></a>

## 赞助商

<h3><img src="assets/readme/fastai-icon.png" alt="FastAI 图标" width="28" height="28" align="middle"> FastAI · 模型赞助商</h3>

如果你正在寻找稳定、实惠的 AI 模型中转服务，可以看看 [FastAI](https://www.fastaitoken.com/register?aff=BF9KNKFHX725&promo=WSSFK&utm=untemplated-ui)。它支持 DeepSeek、GLM、Kimi、GPT、Claude 等模型，也提供图片与视频生成能力；国模分组采用大厂自部署模型，注册即送 3 美元体验金。

通过上方链接注册或充值，作者会获得返利，用于继续维护本项目。

<p align="center">
  <a href="https://www.fastaitoken.com/register?aff=BF9KNKFHX725&amp;promo=WSSFK&amp;utm=untemplated-ui">
    <img src="assets/readme/fastai-register-zh.svg" alt="FastAI 注册与体验">
  </a>
</p>

<a id="support"></a>

## 赞助本项目

如果这个技能帮你节省了设计或精修界面的时间，可以请作者喝杯咖啡。

<p align="center">
  <img src="assets/readme/wechat-sponsor-qr.png" alt="微信赞赏码" width="320">
</p>

感谢每一位提交问题、补充测试、分享使用经验和支持开发的人。
