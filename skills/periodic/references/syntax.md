# The .ptable format

A `.ptable` file is plain text in a Markdown-like format. Everything is optional except at least one group with at least one element.

## Title and subtitle

```
# The Periodic Table of AI Agents
> Every building block of an agent
> (a second > line adds a second subtitle line)
```

## Settings (`key: value`)

| Key | Values | Default |
| --- | --- | --- |
| `theme` | `classic` (white), `night` (dark), `paper` (cream, serif title). Aliases: light, dark, vintage. | `classic` |
| `key` | The label for the values in the top-right corner of each tile (`Year`, `Stars`, `Version`), or `none` to hide the key tile. | `Value` |
| `layout` | `periodic` (the classic silhouette) or `grid` (plain rows). Tables with fewer than 8 elements are always a grid. | `periodic` |
| `columns` | Columns for `layout: grid`. | about √(2.4 × n) |
| `tile` | Tile size in pixels, 72 to 200. Text scales with it. | `108` |
| `legend` | `auto`, `none` | `auto` |
| `footnote` | Any text, shown in small print at the bottom left. | none |
| `credit` | `on`, `off` (the small "made with periodic-anything" in the corner) | `on` |
| `lang` | `en`, `zh`: the language of the credit, the key labels and the HTML page. Detected from the table's words when left out. | auto |

Unknown keys produce a warning and are ignored.

## Groups

```
## Name [colour] #hex | Description
```

- Everything before `|` is the name (shown in the legend). The description after `|` appears under it.
- Colour: one of `[blue] [orange] [green] [red] [purple] [teal] [pink] [yellow] [brown] [navy] [lime] [grey]`, or a hex code. Palette names adapt to the theme. Without a colour, the next unused palette colour is used.
- Groups fill the table column by column in the order they are listed.

## Elements

```
- Symbol Name | note | value
```

Any Markdown list marker works (`-`, `*`, `+`, `1.`).

- **Symbol:** the first word, when it looks like a symbol: a capital letter followed by up to two lowercase letters whose letters appear in the name in the same order (`Tf Transformer`, `Sk Agent Skills`, `Rag Retrieval-augmented generation`), or one or two Chinese characters. Before a Chinese name any such word counts (`Ll 大语言模型`). So `Red teaming` and `Web search` are names, not symbols. To force any other symbol, put it in brackets: `- [AI] Artificial intelligence`, `- [C#] C Sharp`. Without a symbol, one is generated from the name (initials for several words, otherwise the first letter plus a later consonant), avoiding symbols already used.
- **Name:** long names wrap onto two lines at the best space; `\n` forces a break. A name too long for two lines is shrunk, then cut off (`check` warns).
- **Note:** a few words under the name. About 18 Latin or 9 Chinese characters fit at the default tile size; longer notes are cut off (`check` warns).
- **Value:** optional, shown small in the top-right corner. Use one kind of value for the whole table and label it with `key:`.
- Elements are numbered in the order they are listed.

## Comments

Lines starting with `//` are ignored, as are `<!-- … -->` blocks and code fences.

## Diagnostics

| Code | Level | Meaning |
| --- | --- | --- |
| `symbol` | warn / note | Two elements share a symbol (warn; the message suggests free ones), or a symbol-like first word such as `Au Gold` was read as part of the name (note). |
| `name` | warn | A name is cut off at the tile edge. |
| `note` | warn | A note is cut off at the tile edge. |
| `value` | warn | A value is cut off in the top-right corner. |
| `empty-group` | warn | A group has no elements. |
| `group-name` | warn | A `##` heading has no name. |
| `groups` | warn / note | More than 12 groups, or only one. |
| `size` | warn / note | More than 118 (note) or 150 (warn) elements. |
| `small` | note | Fewer than 12 elements. |
| `balance` | note | Some groups are tiny next to others. |
| `option`, `token`, `syntax`, `theme` | warn | Something in the file could not be read. |
