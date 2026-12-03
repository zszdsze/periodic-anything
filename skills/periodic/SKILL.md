---
name: periodic
description: Turn anything into a periodic table. Lays out the building blocks of any field (AI concepts, the tools in a stack, a course, a team's skills, a game or a fandom) as a classic periodic-table poster (SVG, interactive HTML and PNG) with a bundled zero-dependency renderer. Use when the user asks for a periodic table of something (元素周期表), or wants a one-page overview, cheat sheet, landscape or poster of the elements of a topic grouped into categories.
license: MIT
metadata:
  author: zszdsze
  homepage: https://github.com/zszdsze/periodic-anything
  version: 0.2.0
---

# Periodic: turn anything into a periodic table

You draw a periodic table of whatever the user cares about.

- An **element** is one building block of the topic: a concept, a tool, a technique, a person, a dish. It gets a one- to three-letter **symbol** (or one or two Chinese characters), a name and a short note.
- A **group** is a family of elements that do the same kind of job. Each group gets a colour, and the elements of a group form one coloured region of the table.

You write a short `.ptable` file in a Markdown-like format, and the bundled CLI does the rest: the classic periodic-table shape sized to your elements, colours, numbering, the legend and a key in the gap at the top, and export to SVG, interactive HTML and PNG. Never hand-write SVG.

## Run the CLI

The CLI is `scripts/periodic.mjs` in the folder that contains this SKILL.md. It needs Node 18+ and nothing else. Keep the quotes: skill folders often have spaces in their path.

```bash
P="<this-skill-folder>/scripts/periodic.mjs"
node "$P" new ai > table.ptable        # starter: ai | stack | course   (add --lang zh)
node "$P" check table.ptable           # lint; fix every error and warn
node "$P" render table.ptable --png    # writes table.svg, table.html and table.png
node "$P" render table.ptable --theme night -o night.png   # compare themes without overwriting table.svg
```

PNG export uses a local Chrome, Edge, Brave or Chromium in headless mode. If none is installed, deliver the SVG and HTML; the HTML page has a PNG button.

## Workflow

1. **Gather the facts.** Read the docs, code or sources the table is about. A periodic table looks authoritative, so every element must be real and every year or number right. Leave out what you cannot verify.
2. **Choose the elements.** Aim for 30 to 90 (fewer give a smaller outline; under 8 becomes a plain grid). Pick the things people would expect to find, plus a few they would not know yet. One idea per element: no duplicates under two names.
3. **Group them.** 5 to 9 groups, each a family that does one kind of job, each with 4 to 14 elements. Give each group a 2 to 5 word description for the legend.
4. **Order them.** Groups fill the table column by column, left to right, in the order you list them. Put the foundations first (they end up on the left, like the alkali metals) and the most advanced or newest group last. Within a group, list the most fundamental element first.
5. **Pick symbols.** One capital letter plus up to two lowercase letters, taken from the name in order so people can guess them (`Tf` Transformer, `Rg` RAG, `Hl` Human in the loop). A real chemical symbol that fits is a bonus (`Ag` AGENTS.md). Every symbol must be unique (`check` warns about clashes). For a symbol that is not spelled from the name, use brackets: `- [K8s] Kubernetes`. In a Chinese table, use one character from the name (`- 悟 孙悟空`, `- 唐 唐僧`): it reads like 氢 or 氦 on the real Chinese table. Leave the symbol out and one is generated.
6. **Write notes and values.** A note is 2 to 5 words saying what the element is or does (under about 18 Latin or 9 Chinese characters, or it is cut off). The optional value in the top-right corner is one kind of number for the whole table (a year, a version, a price, GitHub stars); name it with `key: Year`.
7. **Check.** Run `check --map` and fix every `error` and `warn`; each message says how. Notes are advice. The map shows the table as letters, one per group, capital where a group starts; if a group's first element sits alone at the bottom of another group's column, nudge group sizes by one or two.
8. **Render and look.** Run `render table.ptable --png` and look at the PNG if you can view images. Check that names are not squeezed, notes are not cut off and the colour regions read clearly.
9. **Deliver.** Give the paths to `table.html` (interactive: zoom, pan, click a group in the legend to highlight it, download PNG or SVG), `table.svg` and `table.png`, plus one or two sentences on what the table shows. Mention the other themes.

## The .ptable format

```markdown
# The Periodic Table of Something
> Subtitle (optional; repeat the line for a second line)

// Lines starting with // are comments. Settings go anywhere outside a group.
theme: classic
key: Year
footnote: Sources: …

## First group [blue] | What these elements do
- Tf Transformer | attention is all | 2017
- Em Embeddings | text as vectors
- Fine-tuning | adapt the weights

## Second group [orange] | Another family
- Rg RAG | retrieve, then write | 2020
- Ch Chunking | split the documents
```

This block is itself a valid table.

- **Elements** are list items: `- Symbol Name | note | value`. The symbol is the first word when it looks like one: a capital and up to two lowercase letters that appear in the name in that order (`Tf Transformer`, `Sk Agent Skills`), or any such word before a Chinese name. So `Red teaming` is a name, not the symbol `Red`. Otherwise the symbol is generated from the name (the third element above gets `Ft`). Force any symbol with brackets: `- [AI] Artificial intelligence`.
- **Groups** are `##` headings: `## Name [colour] | description`. Colours: `[blue] [orange] [green] [red] [purple] [teal] [pink] [yellow] [brown] [navy] [lime] [grey]` or a hex like `#2F6FDB`. Leave it out to use the next palette colour.
- **Numbers** are assigned in the order you list the elements.
- **Line breaks:** `\n` in a name breaks it where you want; long names wrap by themselves (at a space, or between Chinese characters), then shrink. About 7 Chinese characters fit on one line.
- **Settings:** `theme:` (classic, night, paper), `key:` (the label for the values, or `none` to hide the key tile), `footnote:`, `layout: grid` with `columns: 10` (a plain grid instead of the periodic shape), `tile: 120` (tile size in px), `legend: none`, `credit: off`, `lang: zh|en`.

The full reference is in [references/syntax.md](references/syntax.md); recipes for different kinds of tables are in [references/recipes.md](references/recipes.md).

## How the shape works

- The renderer picks the periodic silhouette that fits your element count: two tall columns on the left, a lower middle block with the famous gap above it, a block of right-hand columns and a full last column. Under about 19 elements there is no middle block, so the table looks like the first three rows of the real one; under 8 it becomes a plain grid.
- Elements fill it column by column in your order, so each group becomes a coloured band of whole columns. That is why the group order matters more than anything else: neighbouring groups end up next to each other.
- The legend and a key tile (the first element again, with each field labelled) go in the gap when they fit, otherwise below the table.
- `check --map` prints the height of every column. A group fills whole columns only when the group sizes before it add up to those heights.
- Group sizes shape the picture. A group of 2 next to a group of 14 reads as a stray colour; merge tiny groups or give them more elements (`check` notes `balance`).

## Quality bar

- `check` reports zero errors and zero warnings.
- Every symbol is unique and guessable; no name or note is cut off.
- Facts are verified; years and numbers are right.
- The table reads at a glance: the title says what it is, the legend says what each colour means, and the first and last groups are the ones people should notice.
