import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = process.env.LUASLICE_SRC || join(here, '..', 'LuaSlice Source Code');
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const need = (p) => {
  if (!existsSync(p)) throw new Error('Missing source file: ' + p);
  return read(p);
};

function split(text) {
  const out = { pre: [], sections: [] };
  let cur = null, fence = false;
  for (const line of text.split('\n')) {
    if (/^```/.test(line)) fence = !fence;
    const h = !fence && line.match(/^## (.+)$/);
    if (h) { cur = { title: h[1].trim(), lines: [] }; out.sections.push(cur); continue; }
    (cur ? cur.lines : out.pre).push(line);
  }
  out.pre = out.pre.join('\n');
  for (const s of out.sections) s.body = s.lines.join('\n').trim();
  return out;
}

function pick(doc, titles) {
  return titles.map((t) => {
    const s = doc.sections.find((x) => x.title === t);
    if (!s) throw new Error('Section not found in source: ' + t);
    return `## ${t}\n\n${s.body}\n`;
  }).join('\n');
}

function demote(text) {
  let fence = false;
  return text.split('\n').map((l) => {
    if (/^```/.test(l)) fence = !fence;
    return !fence && /^#{1,5} /.test(l) ? '#' + l : l;
  }).join('\n');
}

function swap(text, from, to) {
  if (!text.includes(from)) throw new Error('Expected text not found, source changed: ' + from.slice(0, 60));
  return text.split(from).join(to);
}

const api = split(need(join(SRC, 'changelogs', 'LuaSlice Lua API.md')));
const psych = split(need(join(SRC, 'changelogs', 'CHANGELOG - PSYCH API.MD')));
const engine = need(join(SRC, 'changelogs', 'CHANGELOG - ENGINE.md'));
const installing = need(join(SRC, 'docs', 'INSTALLING_MODS.md'));
const ios = need(join(SRC, 'docs', 'IOS.md'));
const hud = need(join(SRC, 'docs', 'HUD-JSON.md'));
const version = read(join(SRC, 'VersionUpdater.txt')).split('\n').map((l) => l.trim()).find((l) => /^v\d/.test(l)) || '';

const handCache = {};
const hand = (name) => handCache[name] ||= read(join(here, 'pages', name + '.md'));

const apiPage = (title, lead, titles) => `# ${title}\n\n${lead}\n\n${pick(api, titles)}`;
const psychPage = (title, lead, titles) => `# ${title}\n\n${lead}\n\n${pick(psych, titles)}`;

const psychVersions = psych.sections.filter((s) => /^\[\d/.test(s.title)).map((s) => s.title);

const pages = {
  home: ['Home', hand('home')],
  'preview-releases': ['Preview releases', hand('preview-releases')],
  install: ['Installing mods', `# Installing mods\n\n${demote(installing)}`],
  ios: ['iPhone and iPad', ios],
  'first-script': ['Your first script', hand('first-script')],
  tutorials: ['Tutorials', hand('tutorials')],
  'hud-files': ['HUD files', hud],

  'api-overview': ['Overview and folders', apiPage('LuaSlice Lua API: overview and folders',
    'The original LuaSlice API for `.lua` and `.luag` scripts. Where scripts live, how they load, and how reload works.',
    ['Current API Audit', 'Script Types', 'Main Script Folders', 'Script Folder Rules', 'Require Paths', 'Hot Reload'])],
  'api-hooks': ['Hooks and globals', apiPage('LuaSlice Lua API: hooks and globals',
    'Functions the game calls in your script, and the variables it sets for you.',
    ['Globals', 'Hooks'])],
  'api-helpers': ['Helper API', apiPage('LuaSlice Lua API: helper API',
    'The namespaced helpers (`sprite`, `tween`, `camera`, `shader` and friends).',
    ['New Helper API'])],
  'api-raw': ['Raw bridge API', apiPage('LuaSlice Lua API: raw bridge',
    'The flat functions registered by the native bridge, plus compatibility aliases.',
    ['Raw Bridge API'])],
  'api-examples': ['Examples', apiPage('LuaSlice Lua API: examples',
    'Copy these into a `.lua` or `.luag` file. Asset keys omit the file extension unless the example says otherwise.',
    ['Script Examples', 'Advanced Script Examples', 'Additional Lua Examples'])],
  'api-chart-events': ['Chart events', apiPage('LuaSlice chart events',
    'Events you can place in the Chart Editor without writing a script.',
    ['LuaSlice Chart Events'])],
  'api-whatsnew': ['What changed', apiPage('LuaSlice Lua API: recent changes',
    'Newest first.',
    api.sections.filter((s) => /^(Scripting events|Native scripting update)/.test(s.title)).map((s) => s.title))],
  'api-errors': ['Errors and limits', apiPage('LuaSlice Lua API: errors and limits',
    'Where errors go, and what the runtime does not support.',
    ['Error Reports And Logger', 'Current Limits'])],

  'psych-guide': ['Guide and folders', psychPage('Psych Lua API: guide and folders',
    'Run Psych Engine 1.0.4 Lua scripts as `.luap` and `.luapg` files.',
    ['API guide', 'Installation and script folders'])],
  'psych-examples': ['Examples', psychPage('Psych Lua API: examples',
    'Small scripts that use the Psych-style functions.',
    ['Script examples', 'Advanced script examples'])],
  'psych-callbacks': ['Callbacks and globals', psychPage('Psych Lua API: callbacks and globals', '', ['Callbacks and globals'])],
  'psych-diff': ['Differences from Psych', psychPage('Psych Lua API: differences from Psych Engine',
    'What behaves differently because LuaSlice runs on V-Slice.',
    ['Differences from Psych Engine', 'Credits'])],

  'changelog-engine': ['Engine changelog', engine.replace(/^# .*\n/, '# Engine changelog\n').replace(/^## Preview 4\n[\s\S]*?(?=^## )/m, '')],
  'changelog-psych': ['Psych API changelog', psychPage('Psych API changelog', 'Changes to the Psych Lua API in LuaSlice.', psychVersions)],
};


const groups = [
  ['Start here', ['home', 'preview-releases', 'install', 'ios', 'first-script', 'tutorials', 'hud-files']],
  ['LuaSlice Lua API', ['api-overview', 'api-hooks', 'api-helpers', 'api-raw', 'api-examples', 'api-chart-events', 'api-whatsnew', 'api-errors']],
  ['Psych Lua API', ['psych-guide', 'psych-examples', 'psych-callbacks', 'psych-diff']],
  ['Reference', ['changelog-engine', 'changelog-psych']],
];

const fixes = [
  ["LuaSlice.versionAtLeast('0.0.8')", "LuaSlice.versionAtLeast('0.1.0')"],
  ['This mod needs LuaSlice v0.0.8 or newer.', 'This mod needs LuaSlice v0.1.0 or newer.'],
  ['- This document is audited against the Lua API included with the LuaSlice v0.8.6 port.',
    '- This page is built from `changelogs/LuaSlice Lua API.md` in the LuaSlice source.'],
  ['- The current native bridge exposes 241 registered functions, plus the helper layer in `LuaApiPrelude.hx`.',
    '- `LuaScriptManager.hx` has 247 `Lua.register` calls (244 unique names, aliases included), plus the helper layer in `LuaApiPrelude.hx`.'],
];

const out = { version, groups: [], pages: {} };
for (const [id, [title, md]] of Object.entries(pages)) {
  let text = md;
  for (const [a, b] of fixes) if (text.includes(a)) text = swap(text, a, b);
  text = text.replace(/\]\(CHANGELOG%20-%20PSYCH[^)]*\)/g, '](#psych-guide)');
  const stray = [...text.matchAll(/\]\((?!https?:|#|mailto:)([^)]+)\)/g)].map((m) => m[1]);
  if (stray.length) console.warn(`[${id}] relative links left as-is:`, [...new Set(stray)].join(', '));
  out.pages[id] = { title, md: text };
}
for (const [name, ids] of groups) out.groups.push({ name, pages: ids });

writeFileSync(join(here, 'content.js'), 'window.WIKI = ' + JSON.stringify(out) + ';\n');
console.log(`content.js written: ${Object.keys(out.pages).length} pages, version ${version}`);
