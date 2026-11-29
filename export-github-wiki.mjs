import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2];
if (!out) throw new Error('Usage: node export-github-wiki.mjs <wiki-repo-folder>');

const win = {};
new Function('window', readFileSync(join(here, 'content.js'), 'utf8'))(win);
const W = win.WIKI;

const names = {
  home: 'Home',
  'preview-releases': 'Preview-releases',
  install: 'Installing-mods',
  'first-script': 'Your-first-script',
  tutorials: 'Tutorials',
  'api-overview': 'LuaSlice-Lua-API',
  'api-hooks': 'Lua-API-Hooks-and-globals',
  'api-helpers': 'Lua-API-Helper-API',
  'api-raw': 'Lua-API-Raw-bridge',
  'api-examples': 'Lua-API-Examples',
  'api-chart-events': 'Chart-events',
  'api-whatsnew': 'Lua-API-What-changed',
  'api-errors': 'Lua-API-Errors-and-limits',
  'psych-guide': 'Psych-Lua-API',
  'psych-examples': 'Psych-API-Examples',
  'psych-callbacks': 'Psych-API-Callbacks-and-globals',
  'psych-diff': 'Psych-API-Differences',
  'changelog-engine': 'Engine-changelog',
  'changelog-psych': 'Psych-API-changelog',
};

mkdirSync(out, { recursive: true });

for (const [id, page] of Object.entries(W.pages)) {
  let md = page.md.replace(/^# .*\n+/, '');
  md = md.replace(/\]\(#([a-z-]+)(?:\/([^)]+))?\)/g, (m, pid, sec) => (names[pid] ? `](${names[pid]}${sec ? '#' + sec : ''})` : m));
  if (id === 'home') {
    md = md
      .replace('<div class="home-top">\n<div>\n\n', '<img align="right" width="220" src="logo.png" alt="LuaSlice Engine logo">\n\n')
      .replace(/<\/div>\n<img class="home-logo"[^\n]*\n<\/div>\n/, '');
  }
  writeFileSync(join(out, names[id] + '.md'), md);
}

const side = W.groups.map((g) => `**${g.name}**\n\n` + g.pages.map((id) => `- [${W.pages[id].title}](${names[id]})`).join('\n')).join('\n\n');
writeFileSync(join(out, '_Sidebar.md'), side + '\n');
writeFileSync(join(out, '_Footer.md'), 'AI helped build this wiki.\n');
copyFileSync(join(here, 'logo.png'), join(out, 'logo.png'));
console.log(`Exported ${Object.keys(W.pages).length} pages to ${out}`);
