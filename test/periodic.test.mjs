import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, compile, renderHTML, docLang, textMap, THEMES } from '../skills/periodic/scripts/periodic-core.mjs';
import { TEMPLATES } from '../skills/periodic/scripts/templates.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('parses groups, symbols, notes and values', () => {
  const doc = parse('# T\n## Models [blue] | brains\n- Tf Transformer | attention | 2017\n- [AI] Artificial intelligence\n- Fine-tuning | weights\n');
  assert.equal(doc.title, 'T');
  assert.equal(doc.groups[0].color, 'blue');
  assert.equal(doc.groups[0].desc, 'brains');
  const [a, b, c] = doc.elements;
  assert.deepEqual([a.symbol, a.name, a.note, a.value], ['Tf', 'Transformer', 'attention', '2017']);
  assert.deepEqual([b.symbol, b.name], ['AI', 'Artificial intelligence']);
  assert.equal(c.symbol, null);
});

test('a leading word is only a symbol when it reads like one', () => {
  const sym = (line) => parse(`## G\n- ${line}\n`).elements[0];
  assert.equal(sym('Sk Agent Skills').symbol, 'Sk');
  assert.equal(sym('Ll 大语言模型').symbol, 'Ll');
  assert.equal(sym('Red teaming').symbol, null);
  assert.equal(sym('Red teaming').name, 'Red teaming');
  assert.equal(sym('Web search').symbol, null);
  assert.equal(sym('Go modules').symbol, null);
  assert.equal(sym('[Xy] Something').symbol, 'Xy');
  const gold = compile('## G\n- Au Gold\n- Red teaming\n');
  const notes = gold.diagnostics.filter((d) => d.code === 'symbol');
  assert.equal(notes.length, 1, 'only the two-letter, one-word case is pointed out');
  assert.ok(notes[0].level === 'info' && notes[0].message.includes('[Au] Gold'), notes[0].message);
});

test('generated symbols are unique and guessable', () => {
  const res = compile('## G\n- Retrieval\n- Reranking\n- Red teaming\n- Rate limits\n- Routing\n- Reflection\n- Reasoning\n- Recall\n');
  const syms = res.scene.tiles.map((t) => t.el.symbol);
  assert.equal(new Set(syms.map((s) => s.toLowerCase())).size, syms.length, syms.join(' '));
  assert.ok(syms.every((s) => s[0] === 'R'));
  assert.equal(syms[2], 'Rt', 'initials for several words');
});

test('duplicate symbols are reported with free suggestions', () => {
  const res = compile('## G\n- Ra RAG\n- Ra Rate limits\n- Re ReAct\n');
  const w = res.diagnostics.find((d) => d.code === 'symbol');
  assert.ok(w && w.level === 'warn' && /Give one of them another symbol/.test(w.message), w && w.message);
});

test('the periodic shape fits every element, with the iconic gap', () => {
  for (const n of [8, 12, 30, 47, 60, 90, 118]) {
    const src = '## A\n' + Array.from({ length: n }, (_, i) => `- [E${i}] Element ${i}`).join('\n');
    const res = compile(src);
    assert.equal(res.scene.tiles.length, n);
    const cells = new Set(res.scene.tiles.map((t) => `${t.c},${t.r}`));
    assert.equal(cells.size, n, 'no two elements share a cell');
    if (n >= 30) assert.ok(res.scene.shape.m >= 4, `n=${n} has a middle block`);
  }
});

test('every outline keeps a right-hand block, and small tables look like the top of the real one', () => {
  const shapeOf = (n) => compile('## A\n' + Array.from({ length: n }, (_, i) => `- [E${i}] e${i}`).join('\n')).scene.shape;
  for (let n = 12; n <= 150; n++) assert.ok(shapeOf(n).p >= 2, `n=${n} has p=${shapeOf(n).p}`);
  assert.deepEqual((({ R, m, p }) => ({ R, m, p }))(shapeOf(18)), { R: 3, m: 0, p: 5 }, 'H to Ar: three rows, no middle block');
  const res = compile('## A\n' + Array.from({ length: 17 }, (_, i) => `- [E${i}] e${i}`).join('\n'));
  const last = res.scene.tiles.filter((t) => t.c === res.scene.shape.C - 1);
  assert.equal(last.length, 3, 'a leftover cell never leaves a hole in the last column');
});

test('mid-sized tables put the legend and key in the gap', () => {
  const res = compile('key: Year\n' + ['A', 'B', 'C', 'D'].map((g) => `## ${g}\n` + Array.from({ length: 6 }, (_, i) => `- [${g}${i}] ${g} ${i} | note | 2020`).join('\n')).join('\n'));
  assert.equal(res.scene.shape.R, 4);
  assert.ok(res.scene.legend.inside, 'legend inside the gap');
  assert.ok(res.scene.key, 'key tile shown');
});

test('groups become contiguous column bands in listing order', () => {
  const src = ['## A', ...Array.from({ length: 12 }, (_, i) => `- [A${i}] a${i}`), '## B', ...Array.from({ length: 12 }, (_, i) => `- [B${i}] b${i}`), '## C', ...Array.from({ length: 12 }, (_, i) => `- [C${i}] c${i}`)].join('\n');
  const res = compile(src);
  const maxCol = (g) => Math.max(...res.scene.tiles.filter((t) => t.el.group === g).map((t) => t.c));
  const minCol = (g) => Math.min(...res.scene.tiles.filter((t) => t.el.group === g).map((t) => t.c));
  assert.ok(maxCol(0) <= minCol(1) && maxCol(1) <= minCol(2));
});

test('long notes and names are reported, short ones are not', () => {
  const ok = compile('## G\n- Ab Alpha | short note\n');
  assert.ok(!ok.diagnostics.some((d) => d.code === 'note' || d.code === 'name'));
  const bad = compile('## G\n- Ab Alpha | this note is far too long for a tile\n- Supercalifragilisticexpialidocious\n');
  assert.ok(bad.diagnostics.some((d) => d.code === 'note' && d.level === 'warn'));
  assert.ok(bad.diagnostics.some((d) => d.code === 'name' && d.level === 'warn'));
  const val = compile('## G\n- Ab Abc | note | 12,345 GitHub stars\n- Bc Bcd | note | 2024\n');
  assert.deepEqual(val.diagnostics.filter((d) => d.code === 'value').map((d) => d.line), [2]);
  const zh = compile('## 组\n- 量 量子 | 很长的中文注释会被截断吗\n');
  assert.ok(zh.diagnostics.some((d) => d.code === 'note' && /Chinese characters/.test(d.message)));
});

test('Chinese names wrap between characters and long ones are reported as shrunk', () => {
  const res = compile('## 组\n- 盘丝洞七个蜘蛛精姐妹 | 七姐妹\n- 托塔李天王 | 降魔大元帅\n- 中华人民共和国国家发展和改革委员会\n- 《西游记》原著人物 | 书名号不拆开\n');
  const tile = (name) => res.scene.tiles.find((t) => t.el.name === name);
  assert.deepEqual(tile('盘丝洞七个蜘蛛精姐妹').name.lines, ['盘丝洞七个', '蜘蛛精姐妹']);
  assert.deepEqual(tile('托塔李天王').name.lines, ['托塔李天王']);
  for (const t of res.scene.tiles) for (const line of t.name.lines) {
    assert.ok(!/^[》」）·，。]/u.test(line) && !/[《「（]$/u.test(line), `bad break in ${t.name.lines.join('|')}`);
  }
  const named = res.diagnostics.filter((d) => d.code === 'name');
  assert.deepEqual(named.map((d) => [d.level, d.line]), [['info', 4]]);
  assert.match(named[0].message, /shrunk to \d+%/);
});

test('Chinese symbols: numerals come last, and a space inside a name is pointed out', () => {
  const res = compile('## 组\n- 唐 唐僧\n- 唐三藏\n- 太白 金星\n- 悟 孙悟空\n');
  assert.deepEqual(res.scene.tiles.map((t) => t.el.symbol), ['唐', '藏', '太白', '悟']);
  const notes = res.diagnostics.filter((d) => d.code === 'symbol');
  assert.deepEqual(notes.map((d) => d.line), [4]);
  assert.match(notes[0].message, /太白金星/);
});

test('check --map draws every group where it landed, with the column heights', () => {
  const make = (sizes) => sizes.map((n, g) => `## G${g}\n` + Array.from({ length: n }, (_, i) => `- [${String.fromCharCode(65 + (g % 26))}${g}x${i}] e${g} ${i}`).join('\n')).join('\n');
  const sizes = [5, 8, 4, 8, 12, 8, 12, 13];
  const res = compile(make(sizes));
  const lines = textMap(res.scene).split('\n');
  const grid = lines.slice(0, res.stats.rows).map((l) => l.split(' '));
  assert.equal(grid[0].length, res.stats.cols);
  assert.equal(res.stats.columns.reduce((a, b) => a + b, 0), 70);
  assert.equal(lines[res.stats.rows], `columns, left to right: ${res.stats.columns.join(' ')}`);
  sizes.forEach((n, g) => {
    const L = 'ABCDEFGH'[g];
    const cells = grid.flat();
    assert.equal(cells.filter((c) => c === L).length, 1, `one capital for group ${L}`);
    assert.equal(cells.filter((c) => c.toUpperCase() === L).length, n, `group ${L} has ${n} cells`);
  });
  assert.equal(grid[0][0], 'A', 'element 1 is top left');
  assert.match(lines.at(-1), /^A G0 \(5\) · B G1 \(8\)/);
});

test('the key tile shows the first element that has a value', () => {
  const src = 'key: Year\n' + ['A', 'B', 'C', 'D'].map((g) => `## ${g}\n` + Array.from({ length: 6 }, (_, i) => `- [${g}${i}] ${g} ${i} | note${g === 'A' ? '' : ' | 2020'}`).join('\n')).join('\n');
  const res = compile(src);
  assert.equal(res.scene.key.tile, 6);
  assert.match(res.svg, /Year ↴/);
});

test('legend rows are balanced instead of leaving one group alone', () => {
  // the 西游记 test table: greedy filling gave 6 + 2
  const groups = [['取经五众', '师徒四人与白龙马', 5], ['人间', '大唐君臣与沿途凡人', 8], ['地府', '掌管生死轮回', 4], ['龙宫', '四海龙王与江河龙族', 8],
    ['天庭', '玉帝群臣与各路神仙', 12], ['灵山', '如来与诸佛菩萨', 8], ['有后台的妖', '神佛门下，多被领回', 12], ['没后台的妖', '无人撑腰，多被打死', 13]];
  const src = '# 西游记人物元素周期表\n' + groups.map(([name, desc, n], g) => `## ${name} | ${desc}\n` + Array.from({ length: n }, (_, i) => `- [${g}${i}] 人物${g}${i} | 注释`).join('\n')).join('\n');
  const rows = compile(src).scene.legend.rows.map((r) => r.length);
  assert.ok(rows.length > 1, 'needs two rows to test anything');
  assert.ok(Math.max(...rows) - Math.min(...rows) <= 1, rows.join('+'));
});

test('an unknown colour lists the valid ones', () => {
  const res = compile('## G [gold]\n- Ab Abc\n');
  const d = res.diagnostics.find((x) => x.code === 'token');
  assert.match(d.message, /blue, orange.*grey/);
});

test('language follows the words and drives the credit and page', () => {
  const zh = compile('# 大模型\n## 模型\n- 大语言模型\n- 推理模型\n');
  assert.equal(zh.scene.lang, 'zh');
  assert.ok(zh.svg.includes('用 periodic-anything 绘制'));
  assert.ok(renderHTML(zh.scene, zh.svg).includes('lang="zh-CN"'));
  const en = compile('# Tools\n## G\n- Ab Alpha\n');
  assert.ok(en.svg.includes('made with periodic-anything'));
  assert.equal(docLang(parse('# 表\nlang: en\n## 组\n- 甲\n')), 'en');
});

test('themes and settings', () => {
  for (const id of Object.keys(THEMES)) assert.ok(compile(`theme: ${id}\n## G\n- Ab Alpha\n`).ok);
  const w = compile('theme: neon\nfoo: bar\n## G\n- Ab Alpha\n').diagnostics.map((d) => d.code);
  assert.ok(w.includes('theme') && w.includes('option'));
  const grid = compile('layout: grid\ncolumns: 5\n## G\n' + Array.from({ length: 12 }, (_, i) => `- [X${i}] x${i}`).join('\n'));
  assert.equal(grid.scene.shape.kind, 'grid');
  assert.equal(grid.scene.shape.C, 5);
});

test('errors stop rendering', () => {
  assert.equal(compile('- Ab Alpha\n').ok, false);
  assert.equal(compile('# Only a title\n').ok, false);
  const none = compile('## G\n');
  assert.ok(!none.ok && none.diagnostics.some((d) => d.level === 'error' && /No elements yet/.test(d.message)));
  assert.equal(compile('## G\n1. Ab Abc\n2) Bc Bcd\n* Cd Cde\n+ De Def\n').stats.elements, 4, 'any Markdown list marker');
});

test('the HTML page keeps its controls below the poster', () => {
  const res = compile('# T\nfootnote: Sources\n## G\n' + Array.from({ length: 30 }, (_, i) => `- [S${i}] e ${i}`).join('\n'));
  const html = renderHTML(res.scene, res.svg);
  assert.match(html, /#stage\{position:fixed;top:0;left:0;right:0;bottom:56px;/);
  assert.ok(!/#stage\{position:fixed;inset:0/.test(html));
});

test('the SVG embeds the source and escapes text', () => {
  const res = compile('# A <b> & c\n## G\n- Ab Alpha & "Beta" | x < y\n');
  assert.ok(res.svg.includes('A &lt;b&gt; &amp; c'));
  assert.ok(res.svg.includes('periodic-source'));
  assert.ok(!/<b>/.test(res.svg.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')));
});

test('every template passes check with no warnings', () => {
  for (const lang of ['en', 'zh']) {
    for (const [k, src] of Object.entries(TEMPLATES[lang])) {
      const res = compile(src);
      assert.ok(res.ok, `${lang}/${k}`);
      assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info' || d.code === 'symbol').map((d) => d.message), [], `${lang}/${k}`);
    }
  }
});

test('every example passes check with no warnings', () => {
  const dir = path.join(root, 'examples');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.ptable'))) {
    const res = compile(fs.readFileSync(path.join(dir, f), 'utf8'));
    assert.ok(res.ok, f);
    assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info').map((d) => d.message), [], f);
  }
});

test('the SKILL.md example is a valid table', () => {
  const md = fs.readFileSync(path.join(root, 'skills/periodic/SKILL.md'), 'utf8');
  const block = /```markdown\n([\s\S]*?)```/.exec(md)[1];
  const res = compile(block);
  assert.ok(res.ok);
  assert.deepEqual(res.diagnostics.filter((d) => d.level !== 'info'), []);
});
