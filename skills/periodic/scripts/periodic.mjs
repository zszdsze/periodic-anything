#!/usr/bin/env node
// periodic-anything CLI: render, check and export `.ptable` periodic tables.
// Zero dependencies. Node 18+. MIT License.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compile, renderHTML, THEMES, VERSION, textMap } from './periodic-core.mjs';
import { TEMPLATES } from './templates.mjs';
import { svgToPng } from './png.mjs';

const HELP = `periodic-anything ${VERSION}: turn anything into a periodic table

Usage
  periodic render <table.ptable> [-o out.svg|out.html|out.png] [--theme NAME] [--png] [--scale N] [--open]
  periodic check  <table.ptable> [--map] [--json] [--strict]
  periodic png    <table.ptable> [-o out.png] [--scale N] [--theme NAME]
  periodic new    <${Object.keys(TEMPLATES.en).join('|')}> [--lang zh] [-o table.ptable]
  periodic themes

Options
  -o, --out FILE   Output file. The extension picks the format (.svg, .html, .png).
                   Without -o, render writes <name>.svg and <name>.html next to the input.
  --theme NAME     ${Object.keys(THEMES).join(', ')} (overrides "theme:" in the file)
  --png            Also write <name>.png (needs a local Chrome, Edge, Brave or Chromium)
  --scale N        PNG pixel ratio, default 2
  --open           Open the HTML in your browser when done
  --map            check also prints the table as text: one letter per group,
                   a capital where each group starts
  --json           Machine-readable output for check
  --strict         check exits with code 1 on warnings too

Use "-" as the file name to read from stdin. Set PERIODIC_CHROME to choose the browser for PNG export.
Docs: https://github.com/zszdsze/periodic-anything`;

function parseArgs(argv) {
  const a = { _: [], scale: 2 };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    const next = () => { if (i + 1 >= argv.length) fail(`${t} needs a value`); return argv[++i]; };
    if (t === '-o' || t === '--out') a.out = next();
    else if (t === '--theme') a.theme = next();
    else if (t === '--scale') a.scale = Number(next());
    else if (t === '--lang') a.lang = next();
    else if (t === '--png') a.png = true;
    else if (t === '--open') a.open = true;
    else if (t === '--json') a.json = true;
    else if (t === '--strict') a.strict = true;
    else if (t === '--map') a.map = true;
    else if (t === '--no-credit') a.credit = false;
    else if (t === '-h' || t === '--help') a.help = true;
    else if (t === '-v' || t === '--version') a.version = true;
    else if (t.startsWith('--') && t.includes('=')) { const [k, v] = t.slice(2).split(/=(.*)/s); a[k] = k === 'scale' ? Number(v) : v; }
    else a._.push(t);
  }
  if (!Number.isFinite(a.scale) || a.scale <= 0 || a.scale > 6) a.scale = 2;
  return a;
}

function fail(msg, code = 2) {
  process.stderr.write(`periodic: ${msg}\n`);
  process.exit(code);
}

function readSource(file) {
  if (!file) fail('missing input file. Try: periodic render table.ptable');
  if (file === '-') return fs.readFileSync(0, 'utf8');
  if (!fs.existsSync(file)) fail(`no such file: ${file}`);
  return fs.readFileSync(file, 'utf8');
}

const TAG = { error: 'error', warn: 'warn ', info: 'note ' };

function printDiagnostics(file, diagnostics, stream = process.stderr) {
  for (const d of diagnostics) {
    const where = d.line ? `${file === '-' ? 'stdin' : path.basename(file)}:${d.line} ` : '';
    stream.write(`${TAG[d.level]} ${where}${d.message} [${d.code}]\n`);
  }
}

function summary(diagnostics) {
  const n = (lvl) => diagnostics.filter((d) => d.level === lvl).length;
  return `${n('error')} error(s), ${n('warn')} warning(s), ${n('info')} note(s)`;
}

function openFile(file) {
  const cmd = process.platform === 'darwin' ? ['open', [file]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]] : ['xdg-open', [file]];
  spawnSync(cmd[0], cmd[1], { stdio: 'ignore', detached: true });
}

function describe(stats) {
  const n = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;
  const size = stats.rows ? `, ${stats.rows} × ${stats.cols}` : '';
  return `${n(stats.elements, 'element')} in ${n(stats.groups, 'group')}, ${stats.layout} layout${size}`;
}

function cmdRender(a, forcePng = false) {
  const file = a._[1];
  const res = compile(readSource(file), { theme: a.theme, credit: a.credit });
  printDiagnostics(file, res.diagnostics);
  if (!res.ok) {
    process.stderr.write(`periodic: not rendered, fix the error(s) above first (${summary(res.diagnostics)}).\n`);
    process.exit(1);
  }
  const base = file && file !== '-' ? file.replace(/\.(ptable|md|txt)$/i, '') : 'periodic-table';
  const want = [];
  if (a.out) want.push(a.out);
  else if (forcePng) want.push(`${base}.png`);
  else want.push(`${base}.svg`, `${base}.html`);
  if (a.png && !want.some((f) => /\.png$/i.test(f))) want.push(a.out ? `${a.out.replace(/\.(svg|html?)$/i, '')}.png` : `${base}.png`);
  const outputs = [];
  for (const out of want) {
    const ext = path.extname(out).toLowerCase();
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    if (ext === '.svg') fs.writeFileSync(out, res.svg);
    else if (ext === '.html' || ext === '.htm') fs.writeFileSync(out, renderHTML(res.scene, res.svg));
    else if (ext === '.png') {
      try { svgToPng(res.svg, res.scene.W, res.scene.H, out, a.scale); }
      catch (e) { process.stderr.write(`periodic: ${e.message}\n`); process.exitCode = 1; continue; }
    } else fail(`unknown output format "${ext}". Use .svg, .html or .png.`);
    outputs.push(out);
  }
  const { stats } = res;
  process.stdout.write(`${outputs.map((o) => `wrote ${o}`).join('\n')}\n`);
  const pngNote = outputs.some((o) => /\.png$/i.test(o)) ? ` (PNG at ${a.scale}×: ${Math.round(stats.size.width * a.scale)}×${Math.round(stats.size.height * a.scale)}px)` : '';
  process.stdout.write(`${describe(stats)}, table ${stats.size.width}×${stats.size.height}px${pngNote} · ${summary(res.diagnostics)}\n`);
  if (a.open) { const html = outputs.find((o) => /\.html?$/i.test(o)) || outputs[0]; if (html) openFile(path.resolve(html)); }
}

function cmdCheck(a) {
  const file = a._[1];
  const res = compile(readSource(file), { theme: a.theme });
  if (a.json) process.stdout.write(`${JSON.stringify({ ok: res.ok, diagnostics: res.diagnostics, stats: res.stats, ...(a.map && res.scene ? { map: textMap(res.scene) } : {}) }, null, 2)}\n`);
  else {
    printDiagnostics(file, res.diagnostics, process.stdout);
    if (a.map && res.scene) process.stdout.write(`${textMap(res.scene)}\n`);
    process.stdout.write(`${res.ok ? 'ok' : 'failed'} · ${summary(res.diagnostics)}${res.stats ? ` · ${describe(res.stats)}` : ''}\n`);
  }
  const warned = res.diagnostics.some((d) => d.level === 'warn');
  if (!res.ok || (a.strict && warned)) process.exit(1);
}

function cmdNew(a) {
  const kind = a._[1] || 'ai';
  const lang = (a.lang || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  const t = TEMPLATES[lang][kind];
  if (!t) fail(`unknown template "${kind}". Choose one of: ${Object.keys(TEMPLATES.en).join(', ')}`);
  if (a.out) { fs.writeFileSync(a.out, t); process.stdout.write(`wrote ${a.out}\n`); }
  else process.stdout.write(t);
}

function cmdThemes() {
  for (const [id, t] of Object.entries(THEMES)) process.stdout.write(`${id.padEnd(8)} ${t.label.padEnd(8)} background ${t.bg}, ink ${t.ink}\n`);
}

const a = parseArgs(process.argv.slice(2));
const cmd = a._[0];
if (a.version) process.stdout.write(`${VERSION}\n`);
else if (a.help || !cmd || cmd === 'help') process.stdout.write(`${HELP}\n`);
else if (cmd === 'render') cmdRender(a);
else if (cmd === 'png') cmdRender(a, true);
else if (cmd === 'check' || cmd === 'lint') cmdCheck(a);
else if (cmd === 'new' || cmd === 'init') cmdNew(a);
else if (cmd === 'themes') cmdThemes();
else if (fs.existsSync(cmd)) { a._.unshift('render'); cmdRender(a); }
else fail(`unknown command "${cmd}". Run "periodic --help".`);
