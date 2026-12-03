<p align="center"><a href="README_ZH.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <img src="assets/readme/info-agent.svg" alt="Agent Skill · untemplated-ui">
  <img src="assets/readme/info-python.svg" alt="Python audit">
  <img src="assets/readme/info-license.svg" alt="License · MIT">
  <img src="assets/readme/info-benchmark.svg" alt="16 benchmark tasks">
  <img src="assets/readme/info-stylekit.svg" alt="StyleKit · offline">
  <a href="https://linux.do/"><img src="assets/readme/linux-do.svg" alt="LINUX DO community"></a>
</p>

<p align="center">
  <img src="assets/readme/cover.png" alt="Untemplated UI — Floor → Reflex → Finish" width="1280">
</p>

<h1 align="center">Untemplated UI</h1>

<p align="center"><strong>Design interfaces around what people need to do.</strong></p>

<p align="center">Existing UI refinement · Multi-design exploration · Real-browser verification</p>

<p align="center">
  <a href="#sponsor"><img src="assets/readme/fastai-sponsor-en.png" alt="FastAI model sponsor" width="180" height="28" align="middle"></a>
  <a href="#support"><img src="assets/readme/wechat-support-en.svg" alt="Support this project via WeChat" height="28" align="middle"></a>
</p>

**Untemplated UI** is a design skill for coding agents. On an existing screen, it identifies the controls, data, and states a redesign needs to preserve. On a new prototype, it builds the layout around the user’s workflow. It covers web tools, mobile and tablet interfaces, settings panels, and desktop widgets.

For an existing product, identify the states and actions to preserve. For exploratory work, use the same data across designs so you can compare the resulting workflows.

This overview is in English. The skill and many of its detailed references are in Chinese.

> **Sponsor:** [FastAI](https://www.fastaitoken.com/register?aff=BF9KNKFHX725&promo=WSSFK&utm=untemplated-ui) sponsors model access for this project. It offers an AI model gateway for models including DeepSeek, GLM, Kimi, GPT, and Claude, and advertises US$3 in trial credit on registration. Check the provider's website for current offers, model availability, and service terms. The author receives referral compensation when you register or purchase through this link, helping fund maintenance. Sponsorship does not influence the skill's behavior, analysis, or recommendations. [Sponsor details ↓](#sponsor)

## Why use it?

A settings redesign still needs separate actions for checking and installing an update. If a brief asks for several designs, users should be able to see the differences in layout and workflow.

| Starting point | How it approaches the work |
| --- | --- |
| Refine an existing UI | Inventory fields, actions, and states before adjusting hierarchy, spacing, type, and touch targets. Recheck the original workflow in the finished page. |
| Build from a short brief | Select from 148 offline StyleKit styles and a library of task-specific layouts. A contract reviewer can show source text beside redactions; a network monitor can bring an unhealthy route to the foreground. |
| Explore several designs | Keep data and state consistent while changing navigation, the primary work area, or reading order. Each design gives the user a different trade-off to try. |

<a id="install"></a>

## Quick start

### Install as a skill

Download and extract the repository ZIP. Copy the entire `untemplated-ui` folder containing `SKILL.md` into your agent’s skills directory, keeping `references/`, `assets/`, and `scripts/` in place.

| Host | Install location |
| --- | --- |
| Codex | `~/.codex/skills/untemplated-ui/` |
| Claude Code | `~/.claude/skills/untemplated-ui/` |

### Install a local distribution

Open the extracted repository and copy its [untemplated-ui](untemplated-ui/SKILL.md) skill directory into the location listed above.

### Prepare your first task

Choose a page you can open. Note what should change, what must still work, and the width at which you use it.

### Invoke the skill

Start a fresh Codex chat and type `$untemplated-ui`. In another host, select the skill by name. For a first run, pick a screen you already know well enough to test:

```text
$untemplated-ui Refine this settings page for a 1024 × 768 laptop. Keep every setting accessible and keep “Check update” and “Install update” as separate actions. Verify the result in the actual page.
```

## Model usage and cost

References can be read selectively for each task. The benchmark table separates input, cached input, output, and response counts for this run.

## Input format

For a redesign, supply the existing page or code and the behavior to preserve. A prototype can start from a short scenario, with references, sample data, and target sizes when available.

## Workflow

[![Input, route, build, and verify](assets/readme/workflow-en.svg)](assets/readme/workflow-en.svg)

| Stage | Action | Deliverable |
|---|---|---|
| Scope | Identify the task, viewport, and constraints | Change boundary |
| Route | Refine an existing UI or design a prototype | Layout decisions |
| Build | Connect data, controls, and states | Working page |
| Verify | Exercise the page at target sizes | Screenshots and checks |

### Using the results afterward

Open the delivered file and repeat the original task at both the usual and narrowest target widths. Select the screenshots below to see them at full size.

<a id="showcase"></a>

## See the comparisons

### W11 · One settings panel, two submissions

Both groups received the same proxy subscription settings page. The brief asked for a cleaner layout while preserving every setting, button, and link. We captured the default state of both archived HTML submissions in Chrome at **1024 × 768**. Look for the same pair of actions in each: after checking for an update, the user can still choose whether to install it.

| Group B · No skill | Group A · Untemplated UI enabled |
| --- | --- |
| [![Settings panel without the skill, showing the version toolbar and two settings columns](assets/readme/w11-without.png)](assets/readme/w11-without.png) | [![Settings panel with the skill, showing separate Check Update and Install Update buttons](assets/readme/w11-with.png)](assets/readme/w11-with.png) |

<details>
<summary>Show the original page supplied to both groups</summary>

[![Original W11 settings page with heavy black borders, a bright green status strip, and a two-column form](assets/readme/w11-baseline.png)](assets/readme/w11-baseline.png)

</details>

### W07 · One focus timer, three ways to work

The brief asked for three switchable designs using the same tasks and weekly records. These **three screenshots come from one Group A submission**, captured at 1440 × 900. Follow the timer across the three views to see which activity each layout puts first.

| Time ledger | Focus ring | Task workbench |
| --- | --- | --- |
| [![Time ledger](assets/readme/w07-a.png)](assets/readme/w07-a.png) | [![Focus ring](assets/readme/w07-b.png)](assets/readme/w07-b.png) | [![Task workbench](assets/readme/w07-c.png)](assets/readme/w07-c.png) |
| Timer on the left, task log in the middle, weekly review on the right. | The current countdown takes the center; tasks sit alongside it. | A three-column board leads, with timer controls docked below. |

Select a screenshot to see it at full size.

<a id="benchmark"></a>

## Benchmark data

On 2026-12-03, two chats using the same OpenAI `gpt-6.1-sol`, `high`, and Fast settings completed 16 tasks in order: six new single-design prototypes, four multi-design tasks, and six redesigns. Each group submitted 16 HTML files.

| Recorded usage | Group A · With skill | Group B · No skill |
| --- | --- | --- |
| Input tokens, including cached input | 37,938,772 | 48,585,170 |
| Cached input tokens | 36,842,112 | 47,442,176 |
| Output tokens | 437,518 | 466,560 |
| Model responses | 259 | 382 |

These figures describe one model and one test suite. Each group reused its chat, so later tasks carried earlier context. During desktop recovery on W10, Group B saw the skill catalog; its tool log showed no skill-file read. Catalog isolation resumed on W11. The run recorded usage and did not assign design scores.

## Privacy and boundaries

> [!IMPORTANT]
> Check screenshots, billing samples, and logs for personal details, credentials, and local paths before sharing. The figures here cover the stated model and tasks.

## Compatibility

| Use | Environment |
|---|---|
| Load the skill | Agent Skills hosts; see Quick start for installation paths |
| Source checks | Python |
| Geometry and interaction checks | A real browser |

## Repository layout

```text
untemplated-ui/
├── SKILL.md
├── agents/openai.yaml
├── assets/review-template.md
├── preferences/user-defaults.md
├── references/
│   ├── craft-library/
│   └── stylekit/
└── scripts/
    ├── score-style-source.py
    └── inspect-style-roles.js
```

## Development and testing

The package includes `scripts/score-style-source.py` to flag HTML/CSS patterns and `scripts/inspect-style-roles.js` to inspect overflow, touch targets, and collapsed panels in a real browser. Both produce findings for review.

```bash
python untemplated-ui/scripts/score-style-source.py --html index.html --check-aesthetics
```

<a id="community"></a>

## Contributing

Join the [LINUX DO community](https://linux.do/) to discuss the skill. If a panel overflows, a button disappears, or three designs look alike, include the original prompt, viewport width, and a screenshot so others can reproduce it.

## References and acknowledgments

Thanks to [AnxForever/stylekit](https://github.com/AnxForever/stylekit) for the style references and to users who tested interfaces and shared reproducible issues.

## License

Bundled StyleKit materials come from [AnxForever/stylekit](https://github.com/AnxForever/stylekit) and are distributed under the MIT License, Copyright (c) 2026 AnxForever. Include the [StyleKit notice](untemplated-ui/references/stylekit/NOTICE.md) when redistributing them. Untemplated UI is available under the [MIT License](LICENSE). Third-party names and logos belong to their respective owners.

<a id="sponsor"></a>

## Sponsor

<h3><img src="assets/readme/fastai-icon.png" alt="FastAI icon" width="28" height="28" align="middle"> FastAI · Model sponsor</h3>

[FastAI](https://www.fastaitoken.com/register?aff=BF9KNKFHX725&promo=WSSFK&utm=untemplated-ui) provides an AI model gateway with models including DeepSeek, GLM, Kimi, GPT, and Claude, plus image and video generation. The provider describes its Chinese-model groups as self-hosted deployments and advertises US$3 in trial credit on registration. Consult FastAI for current plans, available models, offers, and service details.

The author receives referral compensation when you register or purchase through the links above. This supports project maintenance. Sponsorship does not influence skill behavior, analysis, or recommendations.

<p align="center">
  <a href="https://www.fastaitoken.com/register?aff=BF9KNKFHX725&amp;promo=WSSFK&amp;utm=untemplated-ui">
    <img src="assets/readme/fastai-register-en.svg" alt="Register with FastAI">
  </a>
</p>

<a id="support"></a>

## Support this project

If this skill saves you time designing or refining interfaces, you can support the author through WeChat. Contributions are voluntary and do not purchase services, feature priority, or custom development commitments.

<p align="center">
  <img src="assets/readme/wechat-sponsor-qr.png" alt="Author's WeChat support QR code" width="320">
</p>

Thank you to everyone who reports issues, adds tests, shares practical experience, or supports development.
