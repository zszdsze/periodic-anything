<p align="center">
  <a href="examples/ai-agents.svg">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/ai-agents-night.png">
      <img src="examples/ai-agents.png" alt="The Periodic Table of AI Agents: 60 elements in 8 coloured groups (Models, Prompting, Memory, Tools, Planning, Multi-agent, Safety, Ops) laid out in the classic periodic-table shape, from Tf Transformer and Ll LLM on the left to Ev Evals and Fb Fallbacks on the right, with a legend and a key tile in the gap at the top.">
    </picture>
  </a>
</p>

<h3 align="center">Turn anything into a periodic table.</h3>

<p align="center">
An agent skill for <b>Claude Code</b>, <b>Codex</b>, <b>Cursor</b>, <b>Gemini CLI</b>, <b>OpenCode</b> and any agent that reads Agent Skills.<br>
AI concepts, tool stacks, courses, teams, fandoms and coffee become classic periodic-table posters: SVG, interactive HTML and PNG.
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-periodic-1b1b1f?style=flat-square" alt="Agent Skill"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1b1b1f?style=flat-square" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1b1b1f?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/periodic-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/periodic-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/periodic-anything/"><b>Live playground</b></a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#install">Install</a> ·
  <a href="#what-can-you-tabulate">Ideas</a> ·
  <a href="#the-ptable-format">Format</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

---

Ask your agent for a periodic table of anything. It researches the topic, picks the 40 to 90 things people should know, sorts them into families and gives each one a symbol, a short note and, if you like, a year. The bundled renderer does the layout: the classic silhouette sized to fit, every group a band of colour, numbering, a legend and a key tile in the famous gap. Then the agent lints the table, looks at the PNG and fixes what it sees.

<p align="center">
  <img src="assets/demo.gif" width="760" alt="Animation: a .ptable text file is typed line by line (Models, Prompting, Memory and Tools groups with elements such as LLM, Few-shot, RAG and MCP) while the table below it grows from a small grid into the classic periodic-table shape.">
  <br><sub>The agent writes a few lines of text. periodic-anything lays out the table.</sub>
</p>

```text
/periodic the building blocks of AI agents
```

The table at the top is [`examples/ai-agents.ptable`](examples/ai-agents.ptable): 81 lines of text in, a poster out. Click it for the full-size SVG. In dark mode you are looking at the `night` theme.

## Quick start

```bash
npx skills add zszdsze/periodic-anything
```

Then, in Claude Code (or `$periodic` in Codex):

```text
/periodic every tool in this repo's stack
/periodic a first course in machine learning, with week numbers
/periodic the jargon of Kubernetes, for newcomers
```

No API keys, no `npm install`. The renderer is one zero-dependency JavaScript file that runs on Node 18+ (and in the browser).

## Gallery

<table>
  <tr>
    <td><a href="examples/coffee.svg"><img src="examples/coffee.png" alt="The Periodic Table of Coffee in the paper theme: 47 elements in seven groups (Beans, Processing, Roast, Brewing, Espresso drinks, Gear, Craft), from Ar Arabica to Ex Extraction, with the legend in the gap."></a></td>
  </tr>
  <tr>
    <td><sub><b>Anything.</b> The Periodic Table of Coffee, from the bean to the cup: 47 elements, seven groups, the <code>paper</code> theme and no key tile. <a href="examples/coffee.ptable">source</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/ai-agents.zh.svg"><img src="examples/ai-agents.zh.png" alt="AI 智能体元素周期表: the same 60 elements with Chinese names and notes, grouped into 模型, 提示词, 记忆, 工具, 规划, 多智能体, 安全 and 运维."></a></td>
  </tr>
  <tr>
    <td><sub><b>Any language.</b> The AI agents table in Chinese (AI 智能体元素周期表). Names wrap and shrink to fit; the credit and the key labels follow the language. <a href="examples/ai-agents.zh.ptable">source</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/xiyouji.svg"><img src="examples/xiyouji.png" alt="西游记人物元素周期表: 70 characters from Journey to the West in eight factions, from 悟 孙悟空 and the pilgrims on the left through the underworld, the dragon palaces, heaven and Vulture Peak to the demons with and without powerful patrons on the right."></a></td>
  </tr>
  <tr>
    <td><sub><b>Any story.</b> Journey to the West as a periodic table: 70 characters in eight factions, each symbol one character of the name (悟 for Sun Wukong, like 氢 on the Chinese periodic table), demons split into those with a heavenly patron and those without. <a href="examples/xiyouji.ptable">source</a></sub></td>
  </tr>
</table>

Every table is also an interactive page: scroll to zoom, drag to pan, click a group in the legend to highlight its elements, download PNG or SVG. Try them in the [playground](https://zszdsze.github.io/periodic-anything/).

## What can you tabulate?

Anything with many parts that fall into a few families:

| Table | Elements are | Groups are | Try |
| --- | --- | --- | --- |
| A field | concepts and techniques | what they do | `/periodic the building blocks of RAG` |
| Your stack | languages, libraries, services | the job each one does | `/periodic every dependency in this repo` |
| A codebase | commands, modules, config keys | layers or areas | `/periodic every command and flag of this CLI` |
| A course | topics, with the week | modules, in teaching order | `/periodic a semester of linear algebra` |
| A product | features | product areas | `/periodic every feature of Claude Code` |
| A glossary | jargon | domains | `/periodic crypto jargon for my parents` |
| A cast or a team | characters, people | houses, factions, roles | `/periodic the characters of Journey to the West` |
| A hobby | dishes, moves, gear | families, stages | `/periodic coffee, from bean to cup` |

## Install

**Claude Code (plugin)**

```bash
claude plugin marketplace add zszdsze/periodic-anything
claude plugin install periodic@periodic-anything
```

**Any agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, …) with the skills CLI**

```bash
npx skills add zszdsze/periodic-anything
```

**Let your agent install it.** Paste this into any coding agent:

> Install the periodic skill: read https://raw.githubusercontent.com/zszdsze/periodic-anything/main/INSTALL.md and follow it.

**By hand.** Copy [`skills/periodic`](skills/periodic) into your agent's skills folder, for example `~/.claude/skills/periodic` for Claude Code or `~/.agents/skills/periodic` for Codex.

**Just the renderer**, no agent:

```bash
npx github:zszdsze/periodic-anything render table.ptable --png
```

PNG export drives a local Chrome, Edge, Brave or Chromium in headless mode. Without one you still get the SVG and the interactive HTML (which has its own PNG button).

## The .ptable format

A table is a short Markdown-like file. Groups are `##` headings, elements are list items.

```markdown
# The Periodic Table of AI Agents
> Every building block of an agent

key: Year

## Models [blue] | The reasoning engine
- Tf Transformer | attention is all | 2017
- Ll LLM | large language model
- Fine-tuning | adapt the weights

## Tools [red] | How it acts
- Mc MCP | plug in any tool | 2024
- Sk Agent Skills | folders of know-how | 2025
```

- `- Symbol Name | note | value`. Leave the symbol out (`- Fine-tuning`) and a unique one is generated (`Ft`); force any symbol with brackets (`- [K8s] Kubernetes`).
- `## Group [colour] | description`. Twelve named colours adapted to each theme, or `#hex`. Groups fill the table column by column in the order you list them.
- `key: Year` labels the values in the corner of each tile; the key tile in the gap shows what every field means.
- `theme:` (`classic`, `night`, `paper`), `footnote:`, `layout: grid`, `tile: 120`, `lang: zh`, `credit: off`.

Full reference: [skills/periodic/references/syntax.md](skills/periodic/references/syntax.md). Recipes for different kinds of tables: [recipes.md](skills/periodic/references/recipes.md).

## CLI

```text
periodic render <table.ptable> [-o out.svg|out.html|out.png] [--theme classic|night|paper] [--png]
periodic check  <table.ptable> [--map] [--json] [--strict]
periodic png    <table.ptable> [-o out.png] [--scale 2]
periodic new    ai|stack|course [--lang zh]
periodic themes
```

`periodic check` is the agent's feedback loop. It reports clashing symbols, names and notes that would be cut off at the tile edge, empty or lopsided groups, each with the fix:

```text
warn  table.ptable:14 "Rate limits" and "RAG" both use the symbol Ra. Give one of them another
      symbol, for example Rl, Rt, Rm. [symbol]
```

`check --map` draws the table as text, one letter per group (capital where a group starts), so an agent that cannot see images still knows where every group landed.

## How it works

1. **Parse.** The `.ptable` file becomes groups and elements. Missing symbols are generated from the names (initials for several words, otherwise the first two letters or the first letter and a later consonant), never repeating one already used.
2. **Choose the shape.** The renderer searches for the periodic silhouette that holds exactly your elements: two tall columns on the left, a lower middle block with the gap above it, a block of right-hand columns and a full last column. It scores every combination of rows and block widths on wasted cells and on how close the table comes to a poster's proportions. Leftover cells come off the top of the middle block, the way the real table steps down.
3. **Fill.** Elements fill the silhouette column by column in your order, so each group becomes a band of whole columns and neighbouring groups sit next to each other.
4. **Fit the text.** Each name takes one line if it fits, otherwise breaks onto two at the best space (or between Chinese characters), otherwise shrinks. Anything still too long is cut off, and `check` says so.
5. **Legend and key.** When the gap is big enough, the legend and a key tile (the first element again, with each field labelled) go inside it; otherwise below the table.
6. **Lint and look.** `check` turns problems into plain-language fixes; the skill tells the agent to render a PNG, look at it and iterate.

Because the agent only writes the `.ptable` text, it produces about **15× less text than the SVG it gets back**, which makes tables faster, cheaper and never syntactically broken.

## What it runs

Everything stays on your machine. The skill runs the readable, unminified, zero-dependency scripts in [`skills/periodic/scripts`](skills/periodic/scripts) with your local Node.js:

- `periodic.mjs` (the CLI) reads the `.ptable` file you name and writes `.svg`, `.html` and `.png` next to it, or where `-o` says.
- `png.mjs` makes PNGs by starting your installed Chrome, Edge, Brave or Chromium in headless mode with a throwaway profile in a temp folder, screenshotting a local page, then deleting the folder. Set `PERIODIC_CHROME` to pick the browser.
- `--open` asks your operating system to open the result.

Nothing is downloaded, uploaded or sent anywhere, and the generated HTML page makes no network requests.

## FAQ

**Does it call an API or send my data anywhere?** No. Everything runs locally; the HTML page has no external requests.

**How many elements can a table have?** Anything from 1 to about 150. The classic shape needs 8 or more and looks best from about 30 to 120; smaller tables become a plain grid.

**Do the symbols have to be real chemistry?** No, any one to three letters (or one or two Chinese characters) work. Real ones are a bonus when they fit: `Ag` for AGENTS.md, `Ca` for Constitutional AI.

**Can I edit the result?** Yes. The SVG is plain and clean (Figma, Illustrator, Inkscape, Keynote all open it), and the original `.ptable` source is embedded inside it, so the table can be regenerated later.

**Which fonts?** System fonts (Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK), with a serif title in the `paper` theme. Chinese, Japanese and Korean text works.

## Also by zszdsze

The whole series, with a gallery of every example, is at **[zszdsze.github.io](https://zszdsze.github.io/)**.

<table>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/ai-history.png" alt="The AI Metro, a subway map of the history of AI drawn with metro-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>: turn anything into a subway map. Learning paths, codebases, roadmaps, histories and stories drawn as transit maps, with the same zero-dependency, agent-first design.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/llm.webp" alt="The LLM Iceberg, made with iceberg-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>: turn anything into an iceberg chart. What everyone knows on the tip and the deep cuts in the abyss, with an explanation and a source for every item and the same zero-dependency, agent-first design.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/claude-code.webp" alt="The Claude Code Features Tier List, made with tierlist-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>: turn anything into a tier list. Ranked from S to D with a reason for every pick, on a page where readers drag the tiles to re-rank and share their own order.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/ai-alignment.webp" alt="The AI Alignment Alignment Chart, drawn with alignment-chart-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>: turn anything into an alignment chart. Lawful Good to Chaotic Evil, or any two axes, with a reason and a source in every cell, on a page where readers swap the cells to argue back.</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.webp" alt="The AI Coding Radar, drawn with tech-radar-anything."></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>: turn anything into a tech radar. Adopt, Trial, Assess and Hold, with a reason and a source for every blip, on a page where readers drag blips to another ring to disagree and share their own radar.</td>
  </tr>
</table>

## Contributing

Issues and pull requests are welcome, especially new example tables, themes and layout improvements. Run `npm test` and `npm run check` before sending a change, and `npm run examples` to re-render the gallery.

If periodic-anything made something you like, a star helps other people find it.

## License

[MIT](LICENSE) © zszdsze
