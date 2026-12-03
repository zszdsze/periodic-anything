// periodic-anything · periodic-core.mjs
// Turn anything into a periodic table.
//
// A zero-dependency parser, layout engine, linter and SVG renderer for
// `.ptable` files. The same module runs in Node 18+ (see periodic.mjs) and in
// any modern browser (see the playground in /site).
//
// MIT License · https://github.com/zszdsze/periodic-anything

export const VERSION = '0.2.0';

/* ========================================================================== */
/* Themes                                                                     */
/* ========================================================================== */

export const COLOR_NAMES = ['blue', 'orange', 'green', 'red', 'purple', 'teal', 'pink', 'yellow', 'brown', 'navy', 'lime', 'grey'];

const SANS = '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';
const SERIF = 'Georgia, "Times New Roman", "Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", serif';

export const THEMES = {
  classic: {
    label: 'Classic', bg: '#FFFFFF', ink: '#1B1B1F', muted: '#6F7079', font: SANS, titleFont: SANS,
    tileMix: 0.84, borderMix: 0.5, symbolShade: 0.28, dark: false,
    palette: { blue: '#2F6FDB', orange: '#F08A00', green: '#14A05A', red: '#E2412E', purple: '#8A4FC8', teal: '#0E9F9A', pink: '#E0569B', yellow: '#E8B100', brown: '#9A6236', navy: '#2C3F8F', lime: '#78B52F', grey: '#7D808A' },
  },
  night: {
    label: 'Night', bg: '#0D1117', ink: '#E8ECF1', muted: '#8B95A1', font: SANS, titleFont: SANS,
    tileMix: 0.86, borderMix: 0.45, symbolShade: 0, dark: true,
    palette: { blue: '#5AA2FF', orange: '#FFA640', green: '#3BD186', red: '#FF6A5C', purple: '#BC86FF', teal: '#33D1C6', pink: '#FF7DB8', yellow: '#FFD84A', brown: '#D6A06C', navy: '#8C9BFF', lime: '#AEE356', grey: '#A6AFBA' },
  },
  paper: {
    label: 'Paper', bg: '#F4EEE1', ink: '#2A2520', muted: '#7C705F', font: SANS, titleFont: SERIF,
    tileMix: 0.74, borderMix: 0.42, symbolShade: 0.22, dark: false,
    palette: { blue: '#2E66B0', orange: '#D2761C', green: '#3B8A4E', red: '#C0382C', purple: '#8A4BAE', teal: '#21948B', pink: '#C2557F', yellow: '#C39A0E', brown: '#8E5A2E', navy: '#2B3F75', lime: '#6F9A2C', grey: '#8F867A' },
  },
};

const THEME_ALIAS = { light: 'classic', default: 'classic', white: 'classic', dark: 'night', black: 'night', vintage: 'paper', retro: 'paper', cream: 'paper', print: 'paper' };

export function resolveTheme(name) {
  const key = String(name || 'classic').trim().toLowerCase();
  const id = THEMES[key] ? key : THEME_ALIAS[key];
  return id ? { id, ...THEMES[id] } : null;
}

/* ========================================================================== */
/* Small helpers                                                              */
/* ========================================================================== */

function isWide(c) {
  return (c >= 0x1100 && c <= 0x115f) || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
    (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
    (c >= 0xffe0 && c <= 0xffe6) || (c >= 0x20000 && c <= 0x3fffd);
}

// Approximate advance width of a string in px (Helvetica-like metrics; CJK full width).
export function textWidth(str, size, bold = false) {
  let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (isWide(c)) w += 1.0;
    else if (c >= 0x1f300 && c <= 0x1faff) w += 1.2;
    else if (ch === ' ') w += 0.28;
    else if ("iIl.,:;|!'`·".includes(ch)) w += 0.27;
    else if ('fjrt()[]{}/\\-'.includes(ch)) w += 0.37;
    else if ('mwMW@%'.includes(ch)) w += 0.85;
    else if (ch >= 'A' && ch <= 'Z') w += 0.68;
    else if (ch >= '0' && ch <= '9') w += 0.56;
    else w += 0.54;
  }
  return w * size * (bold ? 1.07 : 1);
}

const r1 = (v) => (Math.round(v * 10) / 10).toString();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function expandHex(h) {
  const s = h.replace('#', '');
  return `#${(s.length === 3 ? s.split('').map((c) => c + c).join('') : s).toUpperCase()}`;
}
function hexRgb(h) { const s = expandHex(h).slice(1); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); }
function rgbHex(c) { return `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()}`; }
// mix(a, b, t): t = 0 gives a, t = 1 gives b
function mix(a, b, t) { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); }

/* ========================================================================== */
/* Parser                                                                     */
/* ========================================================================== */

const OPTION_KEYS = ['title', 'subtitle', 'theme', 'legend', 'credit', 'lang', 'footnote', 'layout', 'columns', 'tile', 'key'];
const HEX_RE = /(^|\s)(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})(?=\s|$)/;
// A symbol is a chemistry-style token (Xx, Xxx) or one or two CJK characters, followed by the name.
const SYMBOL_RE = /^([A-Z][a-z]{0,2}|[㐀-鿿]{1,2})\s+(.+)$/u;

export function parse(src) {
  const doc = { title: '', subtitle: '', options: {}, groups: [], elements: [], diagnostics: [], source: String(src ?? '') };
  const diag = (level, code, message, line) => doc.diagnostics.push({ level, code, message, line });
  let group = null;
  let inComment = false;
  String(src ?? '').replace(/\r\n?/g, '\n').split('\n').forEach((raw, i) => {
    const ln = i + 1;
    const s = raw.trim();
    if (inComment) { if (s.includes('-->')) inComment = false; return; }
    if (s.startsWith('<!--')) { if (!s.includes('-->')) inComment = true; return; }
    if (!s || s.startsWith('//') || s.startsWith('```') || s.startsWith('---')) return;
    let m;
    if ((m = /^#\s+(.+)$/.exec(s))) {
      if (!doc.title) doc.title = m[1].trim();
      else diag('warn', 'title', 'Only one "# Title" per table; extra one ignored.', ln);
      return;
    }
    if ((m = /^>\s?(.*)$/.exec(s))) { doc.subtitle = doc.subtitle ? `${doc.subtitle}\n${m[1].trim()}` : m[1].trim(); return; }
    if ((m = /^##\s+(.+)$/.exec(s))) {
      group = parseGroup(m[1], ln, diag);
      doc.groups.push(group);
      return;
    }
    if ((m = /^(?:[-*•+]|\d{1,3}[.)])\s+(.*)$/.exec(s))) { // bullets, or a numbered list
      if (!group) { diag('error', 'orphan', 'Elements must come after a "## Group name" heading.', ln); return; }
      const el = parseElement(m[1], ln, diag);
      if (el) { el.group = doc.groups.length - 1; group.elements.push(el); doc.elements.push(el); }
      return;
    }
    if ((m = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(s))) {
      const key = m[1].toLowerCase();
      const val = m[2].trim();
      if (!OPTION_KEYS.includes(key)) { diag('warn', 'option', `Unknown setting "${m[1]}". Known: ${OPTION_KEYS.join(', ')}.`, ln); return; }
      if (key === 'title') doc.title = val;
      else if (key === 'subtitle') doc.subtitle = val;
      else doc.options[key] = val;
      return;
    }
    diag('warn', 'syntax', `Skipped a line I could not read: "${s.length > 60 ? `${s.slice(0, 57)}…` : s}". Groups are "## Name [colour] | description", elements are "- Sy Name | note | value", settings are "key: value".`, ln);
  });
  if (!doc.groups.length) diag('error', 'empty', 'No groups yet. Start one with "## Group name [color]" followed by "- Sy Element name | note" items.', 1);
  else if (!doc.elements.length) diag('error', 'empty', 'No elements yet. Add "- Sy Element name | note" items under a group.', doc.groups[0].ln);
  doc.groups.forEach((g, i) => { if (!g.name) { g.name = `Group ${i + 1}`; diag('warn', 'group-name', `This group has no name, so the legend calls it "${g.name}". Write "## Name [colour]".`, g.ln); } });
  for (const g of doc.groups) if (!g.elements.length) diag('warn', 'empty-group', `Group "${g.name}" has no elements. Add "- Sy Name" items under it or remove it.`, g.ln);
  return doc;
}

function parseGroup(text, ln, diag) {
  let desc = '';
  const bar = text.indexOf('|');
  if (bar >= 0) { desc = text.slice(bar + 1).trim(); text = text.slice(0, bar); }
  let color = null;
  text = text.replace(/\[([^\]]*)\]/g, (_, inner) => {
    for (const t of inner.split(/[\s,]+/).filter(Boolean)) {
      const k = t.toLowerCase();
      if (COLOR_NAMES.includes(k) || k === 'gray') color = k === 'gray' ? 'grey' : k;
      else if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(t)) color = t;
      else diag('warn', 'token', `Unknown group option "${t}". Use a colour (${COLOR_NAMES.join(', ')}) or a hex code like #2F6FDB.`, ln);
    }
    return ' ';
  });
  text = text.replace(HEX_RE, (_, a, c) => { color = c; return ' '; });
  return { name: text.replace(/\s+/g, ' ').trim(), color, desc, elements: [], ln };
}

// "Tf Transformer" starts with a symbol; "Red teaming" and "Web search" start with a word. A Latin
// symbol counts when its letters appear in order in the name (T…f in Transformer), or when the name is
// written in Chinese. Anything else can still be forced with brackets: "[Xy] Name".
function looksLikeSymbol(sym, rest) {
  if (/[\u3400-\u9fff]/u.test(sym)) return true;
  if (/[\u3400-\u9fff]/u.test(rest)) return true;
  const letters = rest.toLowerCase().replace(/[^a-z0-9]/g, '');
  let i = 0;
  for (const ch of sym.toLowerCase()) { i = letters.indexOf(ch, i); if (i < 0) return false; i++; }
  return true;
}

function parseElement(text, ln, diag) {
  const parts = text.split('|').map((p) => p.trim());
  let head = parts[0];
  const note = (parts[1] || '').replace(/\\n/g, ' ');
  const value = parts.slice(2).join(' | ').trim();
  let symbol = null;
  let explicitSymbol = false;
  let maybeSymbol = null;
  let m;
  if ((m = /^\[([^\]]{1,4})\]\s+(.+)$/u.exec(head))) { symbol = m[1].trim(); head = m[2]; explicitSymbol = true; } // [Sy] Name
  else if ((m = SYMBOL_RE.exec(head))) {
    if (looksLikeSymbol(m[1], m[2])) {
      symbol = m[1]; head = m[2]; explicitSymbol = true;
      const cjk = /[\u3400-\u9fff]/u;
      if (cjk.test(symbol) && [...symbol].length === 2 && cjk.test(head) && ![...symbol].some((c) => head.includes(c))) {
        diag('info', 'symbol', `Read "${symbol}" as the symbol of "${head.split('|')[0].trim()}". If "${symbol} ${head.split('|')[0].trim()}" is one name, remove the space or give it a symbol first: "- ${[...symbol][0]} ${symbol}${head.split('|')[0].trim()}".`, ln);
      }
    }
    else maybeSymbol = { symbol: m[1], rest: m[2] };
  }
  const name = head.replace(/\\n/g, '\n').trim();
  if (!name) { diag('error', 'empty', 'An element needs a name: "- Sy Name | note".', ln); return null; }
  return { name, symbol, explicitSymbol, maybeSymbol, note, value, ln };
}

/* ========================================================================== */
/* Symbols                                                                    */
/* ========================================================================== */

function symbolCandidates(name) {
  const clean = name.replace(/\n/g, ' ').trim();
  const out = [];
  const add = (s) => { if (s && !out.includes(s)) out.push(s); };
  if (/^[㐀-鿿]/u.test(clean)) {
    const chars = [...clean].filter((c) => /[㐀-鿿]/u.test(c));
    const numeral = (c) => '一二三四五六七八九十百千万亿零两'.includes(c);
    for (const c of chars) if (!numeral(c)) add(c);
    for (let i = 1; i < chars.length; i++) add(chars[0] + chars[i]);
    for (const c of chars) add(c); // numerals last: 唐三藏 should not become 三
    return out;
  }
  const letters = clean.replace(/[^A-Za-z0-9 ]/g, ' ').trim();
  const words = letters.split(/\s+/).filter(Boolean);
  if (!words.length) return [clean.slice(0, 2)];
  const first = words[0][0].toUpperCase();
  const cap = (s) => s[0].toUpperCase() + s.slice(1).toLowerCase();
  if (words.length > 1) add(first + words[1][0].toLowerCase());
  const rest = words.join('').slice(1).toLowerCase();
  if (rest.length) add(first + rest[0]);
  for (const c of rest.replace(/[aeiou0-9]/g, '')) add(first + c);
  for (const c of rest) add(first + c);
  if (words.length > 2) add(first + words[1][0].toLowerCase() + words[2][0].toLowerCase());
  for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) add(first + rest[i] + rest[j]);
  if (!out.length) add(cap(words[0].slice(0, 2)));
  return out;
}

function assignSymbols(doc, diag) {
  const used = new Map();
  for (const el of doc.elements) {
    if (!el.explicitSymbol) continue;
    const k = el.symbol.toLowerCase();
    if (used.has(k)) {
      const other = used.get(k);
      diag('warn', 'symbol', `"${el.name}" and "${other.name}" both use the symbol ${el.symbol}. Give one of them another symbol, for example ${symbolCandidates(el.name).filter((s) => !used.has(s.toLowerCase())).slice(0, 3).join(', ')}.`, el.ln);
    } else used.set(k, el);
  }
  for (const el of doc.elements) {
    if (el.explicitSymbol) continue;
    const pick = symbolCandidates(el.name).find((s) => !used.has(s.toLowerCase()));
    el.symbol = pick || `${el.name.slice(0, 1)}${doc.elements.indexOf(el)}`;
    used.set(el.symbol.toLowerCase(), el);
    // "Au Gold": a short capitalised first word that was read as part of the name. Say so, in case it was meant as the symbol.
    const ms = el.maybeSymbol;
    if (ms && ms.symbol.length <= 2 && ms.rest.split(/\s+/).length === 1) {
      diag('info', 'symbol', `Read "${el.name}" as the name, with the symbol ${el.symbol}. If ${ms.symbol} was meant as the symbol, write "[${ms.symbol}] ${ms.rest}" (a symbol without brackets must use letters from the name, in order).`, el.ln);
    }
  }
}

/* ========================================================================== */
/* Layout                                                                     */
/* ========================================================================== */

// The periodic silhouette for R rows: a tall left pair of columns, a lower middle block (with the
// iconic gap above it), a block of right columns one row shorter than the edges, and a full last column.
function silhouette(R, m, p) {
  const cols = [];
  const col = (top) => { const c = []; for (let r = top; r < R; r++) c.push(r); return c; };
  cols.push(col(0));
  if (R > 1) cols.push(col(1));
  for (let i = 0; i < m; i++) cols.push(col(Math.min(3, R - 1)));
  for (let i = 0; i < p; i++) cols.push(col(Math.min(1, R - 1)));
  cols.push(col(0));
  return cols;
}

function chooseSilhouette(n) {
  let best = null;
  for (let R = 3; R <= 9; R++) {
    for (let m = 0; m <= 16; m++) {
      if (R <= 3 && m > 0) continue;
      for (let p = 0; p <= 8; p++) {
        const cols = silhouette(R, m, p);
        const cap = cols.reduce((s, c) => s + c.length, 0);
        if (cap < n) continue;
        const waste = cap - n;
        const nc = cols.length;
        if (waste > Math.max(1, m)) continue; // holes only go at the top of the middle block
        let score = waste * 3 + Math.abs(nc / R - 2.5) * 10;
        if (n > 24 && m < 4) score += 15;
        score += Math.abs(p - Math.max(2, Math.round(m / 2))) * 1.5;
        // without a right-hand block of at least two columns the outline stops reading as a periodic table
        if (n >= 12) score += p === 0 ? 6 : p === 1 ? 3 : 0;
        if (!best || score < best.score) best = { R, m, p, cols, waste, score };
      }
    }
  }
  return best;
}

export function layout(doc, opts = {}) {
  const diags = doc.diagnostics.slice();
  const warn = (code, message, line) => diags.push({ level: 'warn', code, message, line });
  const info = (code, message, line) => diags.push({ level: 'info', code, message, line });
  let theme = resolveTheme(opts.theme || doc.options.theme);
  if (!theme) { warn('theme', `Unknown theme "${opts.theme || doc.options.theme}". Use ${Object.keys(THEMES).join(', ')}.`); theme = resolveTheme('classic'); }
  const T = Math.max(72, Math.min(200, Number(doc.options.tile) || 108)); // tile size
  const GAP = Math.round(T * 0.06);
  const STEP = T + GAP;
  const M = Math.round(T * 0.52);
  const els = doc.elements;
  assignSymbols(doc, (lvl, code, msg, line) => diags.push({ level: lvl, code, message: msg, line }));
  els.forEach((el, i) => { el.number = i + 1; });

  /* ---------- colours ---------- */
  const chosen = doc.groups.map((g) => g.color);
  const auto = COLOR_NAMES.filter((c) => !chosen.includes(c));
  doc.groups.forEach((g, i) => {
    const c = chosen[i] || auto.shift() || COLOR_NAMES[i % COLOR_NAMES.length];
    const base = c.startsWith('#') ? expandHex(c) : theme.palette[c];
    g.hex = base;
    g.fill = mix(base, theme.bg, theme.tileMix);
    g.border = mix(base, theme.bg, theme.borderMix);
    g.symbol = theme.dark ? base : mix(base, '#000000', theme.symbolShade);
  });

  /* ---------- cells ---------- */
  const mode = String(doc.options.layout || 'periodic').toLowerCase();
  const cells = []; // [{c, r}] in fill order
  let shape = null;
  if (mode === 'grid' || els.length < 8) {
    const n = els.length;
    const C = Math.max(1, Math.min(n, Number(doc.options.columns) || Math.max(4, Math.ceil(Math.sqrt(n * 2.4)))));
    for (let i = 0; i < n; i++) cells.push({ c: i % C, r: Math.floor(i / C) });
    shape = { kind: 'grid', C, R: Math.ceil(n / C) };
  } else {
    const s = chooseSilhouette(els.length);
    const cols = s.cols.map((c) => c.slice());
    // drop the waste from the top of the middle block, right to left
    let waste = s.waste;
    for (let i = 2 + s.m - 1; i >= 2 && waste > 0; i--) { cols[i].shift(); waste--; }
    // no middle block: take it from the top of the right-hand block instead, left to right
    for (let i = 2 + s.m; i < 2 + s.m + s.p && waste > 0; i++) { cols[i].shift(); waste--; }
    cols.forEach((col, ci) => col.forEach((r) => cells.push({ c: ci, r })));
    shape = { kind: 'periodic', C: cols.length, R: s.R, m: s.m, p: s.p, heights: cols.map((col) => col.length) };
  }
  if (els.length > 150) warn('size', `${els.length} elements is a lot for one table (the real one has 118). Split it into two tables or merge minor elements.`);
  else if (els.length > 118) info('size', `${els.length} elements: more than the real periodic table's 118. Fine, but the tiles get small in previews.`);
  if (doc.groups.length > 12) warn('groups', `${doc.groups.length} groups, but only 12 colours are distinct. Merge some groups.`);
  else if (doc.groups.length === 1 && els.length > 12) info('groups', 'Only one group: colour-coding by group is what makes a periodic table readable. Split the elements into 3 to 10 groups.');

  /* ---------- header ---------- */
  const TFS = Math.round(T * 0.4), SFS = Math.round(T * 0.17), LFS = Math.round(T * 0.135), NFS = Math.round(T * 0.112);
  const titleLines = doc.title ? doc.title.split('\n') : [];
  const subLines = doc.subtitle ? doc.subtitle.split('\n') : [];
  const headH = (titleLines.length ? titleLines.length * TFS * 1.18 : 0) + (subLines.length ? subLines.length * SFS * 1.45 + SFS * 0.4 : 0) + (titleLines.length || subLines.length ? T * 0.34 : 0);
  const tableX = M, tableY = M + headH;

  /* ---------- tiles ---------- */
  const tiles = els.map((el, i) => {
    const cell = cells[i];
    return { el, g: doc.groups[el.group], x: tableX + cell.c * STEP, y: tableY + cell.r * STEP, c: cell.c, r: cell.r };
  });
  const tableW = shape.C * STEP - GAP, tableH = shape.R * STEP - GAP;

  /* ---------- tile text fitting ---------- */
  const NAME_FS = T * 0.112, NOTE_FS = T * (zhDoc(doc) ? 0.095 : 0.088), SYM_FS = T * 0.33;
  const inner = T - T * 0.1;
  for (const t of tiles) {
    const el = t.el;
    // name: one line, else two lines at the best space, else shrink, else ellipsis
    let fs = NAME_FS, lines = el.name.split('\n');
    const fits = (ls, f) => ls.every((s) => textWidth(s, f, true) <= inner);
    if (lines.length === 1 && !fits(lines, fs)) {
      const splits = [];
      const words = el.name.split(' ');
      for (let k = 1; k < words.length; k++) splits.push([words.slice(0, k).join(' '), words.slice(k).join(' ')]);
      // Chinese has no spaces: break between characters (never inside a Latin word)
      const chars = [...el.name];
      for (let i = 1; i < chars.length; i++) {
        if (chars[i - 1] === ' ' || chars[i] === ' ' || '·、，。：；！？）》」』'.includes(chars[i]) || '（《「『·'.includes(chars[i - 1])) continue;
        if (/[\u3400-\u9fff]/u.test(chars[i - 1]) || /[\u3400-\u9fff]/u.test(chars[i])) splits.push([chars.slice(0, i).join(''), chars.slice(i).join('')]);
      }
      let bestSplit = null;
      for (const [a, b] of splits) {
        const w = Math.max(textWidth(a, fs, true), textWidth(b, fs, true));
        if (!bestSplit || w < bestSplit.w) bestSplit = { w, ls: [a, b] };
      }
      if (bestSplit && bestSplit.w <= inner) lines = bestSplit.ls;
      else if (bestSplit) { lines = bestSplit.ls; while (fs > T * 0.085 && !fits(lines, fs)) fs -= 0.5; }
      else { while (fs > T * 0.085 && !fits(lines, fs)) fs -= 0.5; }
    }
    if (lines.length > 2) lines = [lines[0], lines.slice(1).join(' ')];
    let cut = false;
    lines = lines.map((s) => { if (textWidth(s, fs, true) <= inner) return s; cut = true; return ellipsize(s, fs, inner, true); });
    if (cut) warn('name', `The name "${el.name.replace(/\n/g, ' ')}" is too long for its tile and is cut off. Shorten it, or break it with \\n where it should wrap.`, el.ln);
    else if (fs < NAME_FS * 0.85) info('name', `The name "${el.name.replace(/\n/g, ' ')}" is shrunk to ${Math.round((fs / NAME_FS) * 100)}% to fit its tile. A shorter name reads better.`, el.ln);
    t.name = { lines, fs };
    // note: one line under the name (dropped when the name takes two lines and there is no room)
    t.note = null;
    if (el.note) {
      const room = true;
      const nf = NOTE_FS;
      let text = el.note;
      if (textWidth(text, nf) > inner) {
        text = ellipsize(text, nf, inner);
        const cjk = /[\u3400-\u9fff]/u.test(el.note);
        const limit = cjk ? `${Math.floor(inner / nf)} Chinese characters` : `${Math.floor(inner / (nf * 0.55))} characters`;
        warn('note', `The note of "${el.name.replace(/\n/g, ' ')}" is cut off at the tile edge ("${text}"). Keep notes under about ${limit}.`, el.ln);
      }
      if (room) t.note = { text, fs: nf };
    }
    // value: the top-right corner holds about 62% of the tile width (see drawTile)
    if (el.value && textWidth(el.value, T * 0.095) > T * 0.62) {
      warn('value', `The value of "${el.name.replace(/\n/g, ' ')}" ("${el.value}") is cut off in the corner. Keep values short (12k rather than 12,345 stars) and put the unit in "key:".`, el.ln);
    }
    // symbol: shrink long symbols
    let sfs = SYM_FS;
    while (sfs > T * 0.2 && textWidth(el.symbol, sfs, true) > inner) sfs -= 1;
    t.sym = { fs: sfs };
  }

  /* ---------- legend and key ---------- */
  const legendMode = String(doc.options.legend || 'auto').toLowerCase();
  const showLegend = legendMode !== 'none' && legendMode !== 'off' && doc.groups.length > 0;
  const items = doc.groups.map((g, gi) => {
    const nameW = textWidth(g.name, LFS, true);
    const descW = g.desc ? textWidth(g.desc, NFS) : 0;
    return { g, gi, w: LFS * 1.3 + 8 + Math.max(nameW, descW), h: g.desc ? LFS * 1.25 + NFS * 1.35 : LFS * 1.3 };
  });
  // the gap above the middle block (rows 0..2, middle columns) holds the legend when it fits
  let legendBox = null;
  let key = null;
  const keyMode = String(doc.options.key || 'auto').trim();
  const wantKey = !/^(none|off|no|false|hide)$/i.test(keyMode) && tiles.length > 0;
  const valueLabel = /^(auto|on|yes|true)$/i.test(keyMode) ? (zhDoc(doc) ? '数值' : 'Value') : keyMode;
  const keyLabels = [zhDoc(doc) ? '序号' : 'Number', zhDoc(doc) ? '符号' : 'Symbol', zhDoc(doc) ? '名称' : 'Name', zhDoc(doc) ? '注释' : 'Note'];
  const keyLabelW = Math.max(...keyLabels.map((t) => textWidth(t, NFS)), els.some((e) => e.value) ? textWidth(valueLabel, NFS) + NFS * 1.6 : 0);
  const keyW = T + T * 0.16 + keyLabelW;
  if (showLegend && shape.kind === 'periodic' && shape.m >= 4 && shape.R >= 4) {
    const gx = tableX + 2 * STEP + T * 0.15, gy = tableY + T * 0.05;
    const gw = shape.m * STEP - GAP - T * 0.3, gh = 3 * STEP - GAP - T * 0.2;
    // the key tile sits on a grid column, just above the middle block, as far right as its labels allow
    const keyCol = 2 + shape.m - Math.ceil((keyW + T * 0.15) / STEP);
    const keyBox = wantKey && keyCol >= 2 ? { x: tableX + keyCol * STEP, y: tableY + 3 * STEP - GAP - T - T * 0.12, w: keyW, h: T } : null;
    let placed = flowItems(items, gw, LFS * 0.9, T * 0.18);
    if (keyBox && placed.h > keyBox.y - gy - T * 0.15) placed = flowItems(items, gw - keyW - T * 0.3, LFS * 0.9, T * 0.18);
    if (placed.h <= gh - (keyBox && placed.h > keyBox.y - gy - T * 0.15 ? 0 : 0)) {
      legendBox = { x: gx, y: gy, w: gw, h: gh, rows: placed.rows, inside: true };
      const legendRight = Math.max(...placed.rows.flat().map((it) => it.dx + it.w)) + gx;
      const clash = keyBox && placed.h > keyBox.y - gy - T * 0.15 && legendRight > keyBox.x - T * 0.2;
      if (keyBox && !clash) key = { ...keyBox, labels: keyLabels, valueLabel, showValue: els.some((e) => e.value), tile: Math.max(0, els.findIndex((e) => e.value)) };
    }
  }
  let belowH = 0;
  if (showLegend && !legendBox) {
    const placed = flowItems(items, Math.max(tableW, 600), LFS * 1.2, T * 0.2);
    legendBox = { x: tableX, y: tableY + tableH + T * 0.42, w: tableW, h: placed.h, rows: placed.rows, inside: false };
    belowH = T * 0.42 + placed.h;
  }

  /* ---------- footer ---------- */
  const credit = flag(doc.options.credit, opts.credit ?? true);
  const footnote = doc.options.footnote || '';
  const footH = credit || footnote ? NFS * 2.6 : 0;
  const W = Math.round(Math.max(tableX + tableW + M, M * 2 + textWidth(titleLines[0] || '', TFS, true)));
  const H = Math.round(tableY + tableH + belowH + T * 0.3 + footH + M * 0.7);
  const lang = docLang(doc);

  return {
    doc, theme, T, GAP, STEP, M, W, H, TFS, SFS, LFS, NFS,
    head: { titleLines, subLines }, tableX, tableY, tableW, tableH, shape, tiles,
    legend: legendBox, legendItems: items, key,
    foot: { credit, footnote, y: H - M * 0.7 },
    lang, diagnostics: diags,
  };
}

function zhDoc(doc) { return docLang(doc) === 'zh'; }

function ellipsize(s, fs, max, bold = false) {
  let out = s;
  while (out.length > 1 && textWidth(`${out}…`, fs, bold) > max) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function flowItems(items, width, colGap, rowGap) {
  let rows = [];
  let row = [], x = 0;
  for (const it of items) {
    if (row.length && x + it.w > width) { rows.push(row); row = []; x = 0; }
    row.push({ ...it, dx: x });
    x += it.w + colGap;
  }
  if (row.length) rows.push(row);
  // same number of rows, but spread evenly (7 + 1 becomes 4 + 4) when that still fits
  if (rows.length > 1) {
    const per = Math.ceil(items.length / rows.length);
    const even = [];
    for (let i = 0; i < items.length; i += per) {
      let dx = 0;
      even.push(items.slice(i, i + per).map((it) => { const o = { ...it, dx }; dx += it.w + colGap; return o; }));
    }
    const rowW = (r) => r.reduce((sum, it) => sum + it.w, 0) + colGap * (r.length - 1);
    if (even.length === rows.length && even.every((r) => rowW(r) <= width)) rows = even;
  }
  let y = 0;
  for (const r of rows) { const h = Math.max(...r.map((it) => it.h)); r.forEach((it) => { it.dy = y; }); r.h = h; y += h + rowGap; }
  return { rows, h: Math.max(0, y - rowGap) };
}

function flag(v, def) {
  if (v == null || v === '') return def;
  return !/^(off|no|false|0|none|hide)$/i.test(String(v).trim());
}

export function docLang(doc) {
  const set = String(doc.options.lang || '').trim().toLowerCase();
  if (/^zh/.test(set)) return 'zh';
  if (/^en/.test(set)) return 'en';
  const text = [doc.title || '', ...doc.groups.map((g) => g.name), ...doc.elements.map((e) => e.name)].join(' ');
  if (/[぀-ヿ가-힯]/.test(text)) return 'en';
  const han = (text.match(/[㐀-鿿]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return han * 2 > latin ? 'zh' : 'en';
}

/* ========================================================================== */
/* Lint                                                                       */
/* ========================================================================== */

export function lint(scene) {
  const out = [];
  const els = scene.doc.elements;
  if (els.length && els.length < 12) out.push({ level: 'info', code: 'small', message: `Only ${els.length} elements. A periodic table reads best with 30 to 90.` });
  const counts = scene.doc.groups.map((g) => g.elements.length).filter((n) => n > 0);
  if (counts.length > 1 && Math.max(...counts) > 6 * Math.min(...counts) && Math.min(...counts) < 3) {
    const small = scene.doc.groups.filter((g) => g.elements.length > 0 && g.elements.length < 3).map((g) => `"${g.name}"`);
    out.push({ level: 'info', code: 'balance', message: `Some groups are tiny next to others (${small.join(', ')}). Merge them or give them a few more elements so the colours read as regions.` });
  }
  return out;
}

/* ========================================================================== */
/* SVG                                                                        */
/* ========================================================================== */

export function renderSVG(scene, opts = {}) {
  const { theme: T, W, H, doc } = scene;
  const S = scene.T;
  const o = [];
  const src = opts.embedSource === false ? '' : `<metadata id="periodic-source" data-generator="periodic-anything ${VERSION}"><![CDATA[${String(doc.source).replace(/]]>/g, ']]]]><![CDATA[>')}]]></metadata>`;
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" class="ptable" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family='${T.font}'>`);
  if (src) o.push(src);
  o.push(`<style>
.ptable .tile rect{stroke-width:${r1(S * 0.014)}}
.ptable .num{font-size:${r1(S * 0.11)}px;fill:${T.ink};opacity:.72}
.ptable .val{font-size:${r1(S * 0.095)}px;fill:${T.muted}}
.ptable .sym{font-weight:700;letter-spacing:-.01em}
.ptable .nm{font-weight:600;fill:${T.ink}}
.ptable .nt{fill:${T.muted}}
.ptable .ttl{font-family:${T.titleFont};font-weight:700;fill:${T.ink}}
.ptable .sub{fill:${T.muted}}
.ptable .lgn{font-weight:700;fill:${T.ink}}
.ptable .lgd{fill:${T.muted}}
.ptable .ft{fill:${T.muted}}
.ptable .tile,.ptable .lgi{transition:opacity .18s ease}
.ptable.focus .tile:not(.on),.ptable.focus .lgi:not(.on){opacity:.16}
</style>`);
  o.push(`<rect width="${W}" height="${H}" fill="${T.bg}"/>`);

  // header
  let y = scene.M;
  for (const t of scene.head.titleLines) { y += scene.TFS; o.push(`<text class="ttl" x="${scene.M}" y="${r1(y)}" font-size="${scene.TFS}">${esc(t)}</text>`); y += scene.TFS * 0.18; }
  if (scene.head.subLines.length) y += scene.SFS * 0.4;
  for (const t of scene.head.subLines) { y += scene.SFS * 1.2; o.push(`<text class="sub" x="${scene.M}" y="${r1(y)}" font-size="${scene.SFS}">${esc(t)}</text>`); y += scene.SFS * 0.25; }

  // tiles
  o.push('<g class="tiles">');
  for (const t of scene.tiles) drawTile(o, scene, t, t.x, t.y, S);
  o.push('</g>');

  // key: the first element again, with what each field means
  if (scene.key) {
    const k = scene.key, t = scene.tiles[k.tile || 0];
    o.push('<g class="key">');
    drawTile(o, scene, t, k.x, k.y, S, true);
    const lx = k.x + S + S * 0.16;
    const ys = [k.y + S * 0.15, k.y + S * 0.485 - S * 0.1, k.y + S * (t.name.lines.length > 1 ? 0.655 : 0.695), k.y + S * 0.895];
    k.labels.forEach((label, i) => {
      if (i === 3 && !t.note) return;
      o.push(`<line x1="${r1(k.x + S + 3)}" y1="${r1(ys[i] - scene.NFS * 0.35)}" x2="${r1(lx - 5)}" y2="${r1(ys[i] - scene.NFS * 0.35)}" stroke="${T.muted}" stroke-width="1" opacity=".6"/>`);
      o.push(`<text class="ft" x="${r1(lx)}" y="${r1(ys[i])}" font-size="${scene.NFS}">${esc(label)}</text>`);
    });
    if (k.showValue && t.el.value) o.push(`<text class="ft" x="${r1(k.x + S)}" y="${r1(k.y - scene.NFS * 0.5)}" font-size="${scene.NFS}" text-anchor="end">${esc(k.valueLabel)} ↴</text>`);
    o.push('</g>');
  }

  // legend
  if (scene.legend) {
    const L = scene.legend;
    o.push('<g class="legend">');
    const sw = scene.LFS * 1.05;
    for (const row of L.rows) {
      for (const it of row) {
        const x = L.x + it.dx, yy = L.y + it.dy;
        o.push(`<g class="lgi" data-group="${it.gi}">`);
        o.push(`<rect x="${r1(x)}" y="${r1(yy + scene.LFS * 0.05)}" width="${r1(sw)}" height="${r1(sw)}" rx="${r1(sw * 0.22)}" fill="${it.g.fill}" stroke="${it.g.border}" stroke-width="1.5"/>`);
        o.push(`<text class="lgn" x="${r1(x + sw + 8)}" y="${r1(yy + scene.LFS * 0.95)}" font-size="${scene.LFS}">${esc(it.g.name)}</text>`);
        if (it.g.desc) o.push(`<text class="lgd" x="${r1(x + sw + 8)}" y="${r1(yy + scene.LFS * 1.25 + scene.NFS * 1.05)}" font-size="${scene.NFS}">${esc(it.g.desc)}</text>`);
        o.push('</g>');
      }
    }
    o.push('</g>');
  }

  // footer
  const { credit, footnote, y: fy } = scene.foot;
  if (footnote) o.push(`<text class="ft" x="${scene.M}" y="${r1(fy)}" font-size="${scene.NFS}">${esc(footnote)}</text>`);
  if (credit) o.push(`<text class="ft" x="${W - scene.M}" y="${r1(fy)}" font-size="${scene.NFS}" text-anchor="end" opacity="0.8">${scene.lang === 'zh' ? '用 periodic-anything 绘制' : 'made with periodic-anything'}</text>`);
  o.push('</svg>');
  return o.join('\n');
}

function ellipsize2(s, fs, max) { return textWidth(s, fs) <= max ? s : ellipsize(s, fs, max); }

function drawTile(o, scene, t, x, y, S, isKey = false) {
  const { el, g } = t;
  const cx = x + S / 2;
  const tip = [el.name.replace(/\n/g, ' '), el.note, el.value, g.name].filter(Boolean).join(' · ');
  o.push(`<g class="tile${isKey ? ' keytile' : ''}" data-group="${el.group}"><title>${esc(`${el.number} ${el.symbol} · ${tip}`)}</title>`);
  o.push(`<rect x="${r1(x)}" y="${r1(y)}" width="${S}" height="${S}" rx="${r1(S * 0.07)}" fill="${g.fill}" stroke="${g.border}"/>`);
  o.push(`<text class="num" x="${r1(x + S * 0.075)}" y="${r1(y + S * 0.15)}">${el.number}</text>`);
  if (el.value) o.push(`<text class="val" x="${r1(x + S * 0.925)}" y="${r1(y + S * 0.15)}" text-anchor="end">${esc(ellipsize2(el.value, S * 0.095, S * 0.62))}</text>`);
  const two = t.name.lines.length > 1;
  o.push(`<text class="sym" x="${r1(cx)}" y="${r1(y + S * 0.485)}" text-anchor="middle" font-size="${r1(t.sym.fs)}" fill="${g.symbol}">${esc(el.symbol)}</text>`);
  let ny = y + S * (two ? 0.655 : 0.695);
  for (const line of t.name.lines) { o.push(`<text class="nm" x="${r1(cx)}" y="${r1(ny)}" text-anchor="middle" font-size="${r1(t.name.fs)}">${esc(line)}</text>`); ny += t.name.fs * 1.12; }
  if (t.note) o.push(`<text class="nt" x="${r1(cx)}" y="${r1(y + S * 0.895)}" text-anchor="middle" font-size="${r1(t.note.fs)}">${esc(t.note.text)}</text>`);
  o.push('</g>');
}

/* ========================================================================== */
/* Interactive HTML                                                           */
/* ========================================================================== */

export function renderHTML(scene, svg) {
  const T = scene.theme;
  const title = scene.doc.title || 'Periodic table';
  const btnBg = T.dark ? '#1C232D' : '#FFFFFF';
  const zh = scene.lang === 'zh';
  const ui = zh
    ? { lang: 'zh-CN', hint: '滚轮缩放 · 拖动平移 · 点击图例高亮一组', fit: '适应', fitTitle: '重置视图 (0)' }
    : { lang: 'en', hint: 'Scroll to zoom · drag to pan · click a group in the legend to focus it', fit: 'Fit', fitTitle: 'Reset view (0)' };
  return `<!doctype html>
<html lang="${ui.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="generator" content="periodic-anything ${VERSION}">
<title>${esc(title)}</title>
<style>
  html,body{margin:0;height:100%;background:${T.bg};color:${T.ink};font-family:${T.font};}
  #stage{position:fixed;top:0;left:0;right:0;bottom:56px;overflow:hidden;cursor:grab;touch-action:none;}
  #stage.drag{cursor:grabbing;}
  #stage svg{width:100%;height:100%;display:block;}
  .ptable .lgi{cursor:pointer;}
  .ptable .tile:hover rect{stroke:${T.ink};}
  .bar{position:fixed;right:16px;bottom:16px;display:flex;gap:8px;z-index:2;}
  .bar button{font:600 12px/1 ${T.font};padding:9px 12px;border-radius:8px;border:1px solid ${T.muted}55;background:${btnBg};color:${T.ink};cursor:pointer;}
  .hint{position:fixed;left:16px;bottom:18px;font-size:12px;color:${T.muted};z-index:2;}
  @media (max-width:560px){.hint{display:none;}}
</style>
</head>
<body>
<div id="stage">${svg}</div>
<div class="hint">${ui.hint}</div>
<div class="bar"><button id="fit" title="${ui.fitTitle}">${ui.fit}</button><button id="dl-svg">SVG</button><button id="dl-png">PNG</button></div>
<script>
(() => {
  const stage = document.getElementById('stage');
  const svg = stage.querySelector('svg');
  svg.removeAttribute('width'); svg.removeAttribute('height');
  const base = svg.getAttribute('viewBox').split(/\\s+/).map(Number);
  let vb = base.slice();
  const apply = () => svg.setAttribute('viewBox', vb.join(' '));
  const fit = () => { vb = base.slice(); apply(); };
  const pt = (e) => { const r = svg.getBoundingClientRect(); const s = Math.max(vb[2] / r.width, vb[3] / r.height); const ox = (r.width * s - vb[2]) / 2, oy = (r.height * s - vb[3]) / 2; return [vb[0] - ox + (e.clientX - r.left) * s, vb[1] - oy + (e.clientY - r.top) * s, s]; };
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = pt(e); const k = Math.exp(e.deltaY * 0.0015); const w = Math.min(base[2] * 4, Math.max(base[2] / 12, vb[2] * k)); const h = w * vb[3] / vb[2]; vb = [x - (x - vb[0]) * w / vb[2], y - (y - vb[1]) * h / vb[3], w, h]; apply(); }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('.lgi')) return; drag = { x: e.clientX, y: e.clientY, vb: vb.slice(), s: pt(e)[2] }; stage.classList.add('drag'); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; vb = [drag.vb[0] - (e.clientX - drag.x) * drag.s, drag.vb[1] - (e.clientY - drag.y) * drag.s, drag.vb[2], drag.vb[3]]; apply(); });
  stage.addEventListener('pointerup', () => { drag = null; stage.classList.remove('drag'); });
  stage.addEventListener('dblclick', fit);
  document.addEventListener('keydown', (e) => { if (e.key === '0') fit(); });
  document.getElementById('fit').onclick = fit;
  let focused = null;
  svg.querySelectorAll('.lgi').forEach((el) => el.addEventListener('click', () => {
    const g = el.dataset.group;
    focused = focused === g ? null : g;
    svg.classList.toggle('focus', focused !== null);
    svg.querySelectorAll('[data-group]').forEach((n) => n.classList.toggle('on', n.dataset.group === focused));
  }));
  const name = (document.title || 'periodic-table').replace(/[^\\w\\u4e00-\\u9fff-]+/g, '-').replace(/^-|-$/g, '') || 'periodic-table';
  const save = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  const clean = () => { const c = svg.cloneNode(true); c.setAttribute('viewBox', base.join(' ')); c.setAttribute('width', base[2]); c.setAttribute('height', base[3]); c.classList.remove('focus'); return new XMLSerializer().serializeToString(c); };
  document.getElementById('dl-svg').onclick = () => save(new Blob([clean()], { type: 'image/svg+xml' }), 'svg');
  document.getElementById('dl-png').onclick = () => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = base[2] * 2; c.height = base[3] * 2; const g = c.getContext('2d'); g.scale(2, 2); g.drawImage(img, 0, 0); c.toBlob((b) => save(b, 'png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean());
  };
})();
</script>
</body>
</html>`;
}

/* ========================================================================== */
/* One call                                                                   */
/* ========================================================================== */

// The table as text, for agents that cannot look at the PNG: one letter per group,
// a capital where each group starts, "." for the gap.
export function textMap(scene) {
  const { tiles, shape } = scene;
  const C = Math.max(...tiles.map((t) => t.c)) + 1, R = Math.max(...tiles.map((t) => t.r)) + 1;
  const grid = Array.from({ length: R }, () => Array(C).fill('.'));
  const letter = (g) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[g] || '#';
  const seen = new Set();
  for (const t of tiles) {
    const g = t.el.group;
    grid[t.r][t.c] = seen.has(g) ? letter(g).toLowerCase() : letter(g);
    seen.add(g);
  }
  const groups = scene.doc.groups.map((g, i) => `${letter(i)} ${g.name} (${g.elements.length})`);
  const lines = grid.map((row) => row.join(' '));
  if (shape.heights) lines.push(`columns, left to right: ${shape.heights.join(' ')}`);
  lines.push(groups.join(' · '));
  return lines.join('\n');
}

export function compile(src, opts = {}) {
  const doc = parse(src);
  const errors = doc.diagnostics.filter((d) => d.level === 'error');
  if (errors.length || !doc.elements.length) {
    return { ok: false, diagnostics: doc.diagnostics, svg: '', scene: null, stats: null };
  }
  const scene = layout(doc, opts);
  const diagnostics = scene.diagnostics.concat(lint(scene));
  const svg = renderSVG(scene, opts);
  const rows = Math.max(...scene.tiles.map((t) => t.r)) + 1, cols = Math.max(...scene.tiles.map((t) => t.c)) + 1;
  const stats = { groups: doc.groups.length, elements: doc.elements.length, layout: scene.shape.kind, rows, cols, columns: scene.shape.heights || null, size: { width: scene.W, height: scene.H } };
  return { ok: true, diagnostics, svg, scene, stats };
}
