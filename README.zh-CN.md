<p align="center">
  <a href="examples/ai-agents.zh.svg">
    <img src="examples/ai-agents.zh.png" alt="AI 智能体元素周期表：60 个元素分成 8 个彩色分组（模型、提示词、记忆、工具、规划、多智能体、安全、运维），按经典元素周期表的形状排列，顶部空缺处放着图例和说明格。">
  </a>
</p>

<h3 align="center">万物皆可做成元素周期表。</h3>

<p align="center">
给 <b>Claude Code</b>、<b>Codex</b>、<b>Cursor</b>、<b>Gemini CLI</b>、<b>OpenCode</b> 以及所有支持 Agent Skills 的 AI 助手用的技能。<br>
AI 概念、技术栈、课程大纲、团队、角色、甚至咖啡，都能变成一张经典元素周期表海报：SVG、可交互 HTML、PNG。
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-periodic-1b1b1f?style=flat-square" alt="Agent Skill"></a>
  <a href="#安装"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1b1b1f?style=flat-square" alt="零依赖">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1b1b1f?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/periodic-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/periodic-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/periodic-anything/?lang=zh"><b>在线试玩</b></a> ·
  <a href="#作品集">作品集</a> ·
  <a href="#安装">安装</a> ·
  <a href="#能做成什么">灵感</a> ·
  <a href="#ptable-格式">格式</a> ·
  <a href="#原理">原理</a> ·
  <a href="README.md">English</a>
</p>

---

让你的 AI 助手把任何主题做成一张元素周期表。它会先查资料，挑出这个主题里最该知道的 40 到 90 个东西，按「家族」分组，再给每个元素起一个符号、写一句注释，需要的话再标上年份。排版交给内置的渲染器：自动选出能正好装下这些元素的经典周期表轮廓，每个分组一条色带，自动编号，图例和说明格放进顶部那个著名的空缺里。最后 AI 会检查这张表、看一眼 PNG，发现问题自己改。

<p align="center">
  <img src="assets/demo.gif" width="760" alt="动图：一个 .ptable 文本文件被逐行输入（模型、提示词、记忆、工具四个分组，元素有 LLM、Few-shot、RAG、MCP 等），下方的表格随之从小网格长成经典的元素周期表形状。">
  <br><sub>AI 只写几行文字，periodic-anything 负责排版。</sub>
</p>

```text
/periodic 把 AI 智能体的核心概念做成元素周期表
```

上面这张图就是 [`examples/ai-agents.zh.ptable`](examples/ai-agents.zh.ptable)：81 行纯文本进去，一张海报出来。点击可以看大图 SVG。

## 快速开始

```bash
npx skills add zszdsze/periodic-anything
```

然后在 Claude Code 里说（Codex 里用 `$periodic`）：

```text
/periodic 把这个仓库用到的技术栈做成元素周期表
/periodic 一门机器学习入门课，标上第几周
/periodic Kubernetes 的黑话，给新人看的
```

不需要 API key，也不需要 `npm install`。渲染器是一个零依赖的 JavaScript 文件，Node 18+ 就能跑（浏览器里也能跑）。

## 作品集

<table>
  <tr>
    <td><a href="examples/xiyouji.svg"><img src="examples/xiyouji.png" alt="西游记人物元素周期表：70 位人物分成 8 大阵营，左边是取经五众和人间，中间从地府、龙宫、天庭到灵山，右边是有后台的妖和没后台的妖。"></a></td>
  </tr>
  <tr>
    <td><sub><b>什么故事都行。</b>西游记人物元素周期表：70 位人物、8 大阵营，符号取名字里的一个字（悟、唐、猪、沙，就像 氢、氦），妖怪按“有没有后台”分成两族。<a href="examples/xiyouji.ptable">源文件</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/ai-agents.svg"><img src="examples/ai-agents.png" alt="The Periodic Table of AI Agents：英文版，60 个元素，classic 主题。"></a></td>
  </tr>
  <tr>
    <td><sub><b>英文版。</b>The Periodic Table of AI Agents，同样 60 个元素，<code>classic</code> 主题。<a href="examples/ai-agents.ptable">源文件</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/coffee.svg"><img src="examples/coffee.png" alt="The Periodic Table of Coffee：paper 主题，47 个元素分成 7 组（咖啡豆、处理法、烘焙、冲煮、意式饮品、器具、技巧）。"></a></td>
  </tr>
  <tr>
    <td><sub><b>什么都能做。</b>咖啡元素周期表，从一颗豆子到一杯咖啡：47 个元素、7 个分组、<code>paper</code> 主题、不显示说明格。<a href="examples/coffee.ptable">源文件</a></sub></td>
  </tr>
</table>

每张表同时也是一个可交互网页：滚轮缩放、拖动平移、点图例里的分组高亮它的元素、一键下载 PNG 或 SVG。去[在线试玩](https://zszdsze.github.io/periodic-anything/?lang=zh)里打开它们随便改。

## 能做成什么

只要一个主题有很多组成部分、又能分成几个「家族」，就能做成周期表：

| 周期表 | 元素是 | 分组是 | 试试 |
| --- | --- | --- | --- |
| 一个领域 | 概念和技术 | 它们的用途 | `/periodic RAG 的所有核心概念` |
| 你的技术栈 | 语言、库、服务 | 各自负责的事 | `/periodic 这个仓库的所有依赖` |
| 一个代码库 | 命令、模块、配置项 | 分层或模块 | `/periodic 这个 CLI 的所有命令和参数` |
| 一门课 | 知识点，标上周次 | 章节，按授课顺序 | `/periodic 一学期的线性代数` |
| 一个产品 | 功能 | 产品板块 | `/periodic Claude Code 的所有功能` |
| 一份术语表 | 黑话 | 领域 | `/periodic 讲给爸妈听的币圈黑话` |
| 角色或团队 | 人物 | 阵营、门派、职位 | `/periodic 西游记里的人物` |
| 一个爱好 | 菜品、招式、装备 | 流派、阶段 | `/periodic 咖啡，从豆子到杯子` |

## 安装

**Claude Code（插件）**

```bash
claude plugin marketplace add zszdsze/periodic-anything
claude plugin install periodic@periodic-anything
```

**任何 Agent（Claude Code、Codex、Cursor、Gemini CLI、OpenCode 等），用 skills CLI**

```bash
npx skills add zszdsze/periodic-anything
```

**让 AI 自己装。**把这句话发给任意编程助手：

> 安装 periodic 技能：读取 https://raw.githubusercontent.com/zszdsze/periodic-anything/main/INSTALL.md 并按步骤执行。

**手动安装。**把 [`skills/periodic`](skills/periodic) 文件夹复制到 AI 助手的 skills 目录，比如 Claude Code 是 `~/.claude/skills/periodic`，Codex 是 `~/.agents/skills/periodic`。

**只用渲染器**，不需要 AI：

```bash
npx github:zszdsze/periodic-anything render table.ptable --png
```

导出 PNG 时会以无头模式调用本机的 Chrome、Edge、Brave 或 Chromium。没装浏览器也没关系，照样能拿到 SVG 和可交互 HTML（网页里自带 PNG 下载按钮）。

## .ptable 格式

一张表就是一个类似 Markdown 的短文本文件。`##` 标题是分组，列表项是元素。

```markdown
# AI 智能体元素周期表
> 智能体的每一块积木

key: 年份

## 模型 [blue] | 推理引擎
- Tf Transformer | 注意力机制 | 2017
- Ll 大语言模型 | LLM
- Ft 微调 | 调整权重

## 工具 [red] | 它怎么动手
- Mc MCP | 接入任何工具 | 2024
- Sk Agent Skills | 打包的技能 | 2025
```

- `- 符号 名称 | 注释 | 数值`。不写符号会自动生成一个不重复的；想用任意符号就加方括号：`- [K8s] Kubernetes`。
- `## 分组 [颜色] | 说明`。12 种具名颜色，会随主题自动调整，也可以写 `#hex`。分组按你书写的顺序，从左到右一列一列填进表里。
- `key: 年份` 是每个格子右上角数值的含义；顶部空缺里的说明格会标出每个位置代表什么。
- `theme:`（`classic`、`night`、`paper`）、`footnote:`、`layout: grid`、`tile: 120`、`lang: zh`、`credit: off`。

完整语法见 [skills/periodic/references/syntax.md](skills/periodic/references/syntax.md)，不同主题的做法见 [recipes.md](skills/periodic/references/recipes.md)。

## 命令行

```text
periodic render <table.ptable> [-o out.svg|out.html|out.png] [--theme classic|night|paper] [--png]
periodic check  <table.ptable> [--map] [--json] [--strict]
periodic png    <table.ptable> [-o out.png] [--scale 2]
periodic new    ai|stack|course [--lang zh]
periodic themes
```

`periodic check` 是 AI 的反馈回路：符号重复、名称或注释会被格子边缘截断、分组为空或大小悬殊，它都会指出来，并告诉你怎么改。加上 `--map` 还会用字母把整张表画出来（每组一个字母，大写是这组的第一个元素），看不了图片的 AI 也知道每组落在哪里。

## 原理

1. **解析。**`.ptable` 文件被解析成分组和元素。没写符号的元素会根据名称自动生成（多个单词取首字母，否则取前两个字母或首字母加后面的辅音），保证不重复。
2. **选形状。**渲染器会搜索一个正好装下所有元素的周期表轮廓：左边两列高柱，中间一块矮一些、上方留出空缺，右边一块，最后是一整列。它会给每种行数和区块宽度的组合打分，看浪费了多少格子、比例离海报有多近。多出来的格子从中间区块的顶部去掉，就像真正的周期表那样逐级下沉。
3. **填充。**元素按你书写的顺序一列一列填进去，所以每个分组都是一整条色带，相邻的分组也挨在一起。
4. **排字。**名称一行放得下就一行，放不下就在最合适的位置折成两行（英文在空格处，中文在字与字之间），再放不下就缩小字号。还是太长就截断，`check` 会提醒你。
5. **图例和说明格。**空缺够大时，图例和一个说明格（把第一个元素放大，标出每个位置的含义）放在空缺里，否则放在表格下方。
6. **检查，再看一眼。**`check` 把问题翻译成直白的修改建议；技能会让 AI 渲染出 PNG、看一眼、再迭代。

因为 AI 只需要写 `.ptable` 文本，它输出的文字量**大约只有最终 SVG 的 1/15**，所以更快、更省 token，也永远不会出现语法错误的 SVG。

## 运行了什么

一切都在你的电脑上完成。技能用你本机的 Node.js 运行 [`skills/periodic/scripts`](skills/periodic/scripts) 里可读、未压缩、零依赖的脚本：

- `periodic.mjs`（命令行）读取你指定的 `.ptable` 文件，在旁边（或 `-o` 指定的位置）写出 `.svg`、`.html` 和 `.png`。
- `png.mjs` 生成 PNG 的方式是：用临时目录里的一次性配置以无头模式启动你本机的 Chrome、Edge、Brave 或 Chromium，给本地页面截图，然后删除临时目录。可以用 `PERIODIC_CHROME` 指定浏览器。
- `--open` 会请操作系统打开结果。

不会下载、上传或发送任何东西，生成的 HTML 页面也不发起任何网络请求。

## 常见问题

**会调用 API 或上传我的数据吗？**不会。全部本地运行，HTML 页面没有任何外部请求。

**一张表能放多少个元素？**1 到大约 150 个。8 个以上才会用经典周期表形状，30 到 120 个最好看；更少的会排成普通网格。

**符号必须是真实的化学元素吗？**不必，任意一到三个字母（或一两个汉字）都行。能和真实元素对上是彩蛋：`Ag` 是 AGENTS.md，`Ca` 是 Constitutional AI。

**生成的图能编辑吗？**能。SVG 结构干净，Figma、Illustrator、Inkscape、Keynote 都能打开；原始的 `.ptable` 源码也嵌在 SVG 里，以后可以重新生成。

**用什么字体？**系统字体（Helvetica Neue、Arial、苹方、微软雅黑、Noto Sans CJK），`paper` 主题的标题用衬线体。中文、日文、韩文都没问题。

## 同一作者的其他项目

整个系列和全部作品都在 **[zszdsze.github.io](https://zszdsze.github.io/?lang=zh)**。

<table>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/journey-to-the-west.zh.png" alt="用 metro-anything 绘制的西游记取经线路图。"></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>：万物皆可画成地铁图。学习路线、代码库、产品路线图、历史和故事都能画成地铁线路图，同样零依赖、为 AI 助手而设计。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/iceberg-anything"><img src="https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/examples/llm.zh.webp" alt="用 iceberg-anything 画的大模型冰山。"></a></td>
    <td><b><a href="https://github.com/zszdsze/iceberg-anything">iceberg-anything</a></b>：万物皆可画成冰山图。人人都知道的浮在水面上，越冷门的沉得越深，每一条都带解释和出处，同样零依赖、为 AI 助手而设计。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/xiyouji.webp" alt="用 tierlist-anything 画的西游记妖怪从夯到拉。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>：万物皆可排成从夯到拉。从 S 排到 D，每一项都有理由；不服的人可以在网页上拖格子重新排名，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/xiyouji.webp" alt="用 alignment-chart-anything 画的原著《西游记》阵营九宫格。"></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>：万物皆可阵营九宫格。从守序善良到混乱邪恶，也可以自定义坐标轴，每一格都有理由和出处；不服的人可以在网页上把两格拖着互换，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="42%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.zh.webp" alt="用 tech-radar-anything 画的 AI 编程技术雷达。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>：万物皆可技术雷达。采纳、试验、评估、暂缓，每个圆点都有理由和出处；不同意的人可以在网页上把圆点拖到别的环，再把链接发回去。</td>
  </tr>
</table>

## 参与贡献

欢迎提 Issue 和 PR，尤其是新的示例表、主题和排版改进。提交前请运行 `npm test` 和 `npm run check`，用 `npm run examples` 重新渲染作品集。

如果 periodic-anything 帮你做出了喜欢的东西，点个 Star 能让更多人发现它。

## 许可证

[MIT](LICENSE) © zszdsze
