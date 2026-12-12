<section class="hero glass prism organic"><div class="ooze"></div>
<div class="hero-row"><div>
<h1>Mod FNF <span class="shimmer">without the headache.</span></h1>
<p class="lead">LuaSlice is built on the official V-Slice code and made for people who are new to modding. Write your mod in <span class="swapword"><span class="on">Lua</span><span>Haxe</span><span>Psych scripts</span><span>JSON files</span></span>, test it right away, and share it.</p>
<div class="cta"><a class="btn" href="#preview-releases">Download a preview <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a class="btn ghost" href="#first-script">Write your first script</a></div>
</div><img class="hero-logo" src="logo.png" alt="LuaSlice Engine logo"></div>
</section>

<div class="stats">
<div class="stat glass prism"><b class="count" data-to="244">0</b><span>Lua functions</span></div>
<div class="stat glass prism"><b class="count" data-to="7">0</b><span>script types</span></div>
<div class="stat glass prism"><b class="count" data-to="4">0</b><span>platforms</span></div>
<div class="stat glass prism"><b class="count" data-to="21">0</b><span>wiki pages</span></div>
</div>

## What LuaSlice is trying to be

Psych Engine showed how many people want to make FNF mods when the tools are easy. LuaSlice takes that idea to V-Slice, the code the real game uses now. You get the new game features, and modding stays simple: small scripts, clear errors, and editors for the things you would otherwise type by hand.

<div class="cards">
<div class="card glass prism tilt fade-up"><div class="ico"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3>Start with Lua</h3><p>Lua is one of the easiest coding languages to learn. Put a <code>.lua</code> file in your mod and the game runs it. Haxe is there when you want more.</p><a class="more" href="#first-script">Learn more <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
<div class="card v glass prism tilt fade-up"><div class="ico"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h3>Bring your Psych scripts</h3><p>Scripts made for Psych Engine 1.0.4 run as <code>.luap</code> files. Rename them and try them. The Mod Menu can even import Psych mods.</p><a class="more" href="#psych-guide">Learn more <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
<div class="card glass prism tilt fade-up"><div class="ico"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="3" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M7 9h6M7 13h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></div><h3>Editors, not guesswork</h3><p>Move the health bar in the HUD Editor, write cutscenes in the Dialogue Editor, try effects in the Shader Editor. They save files your mod can use.</p><a class="more" href="#hud-files">Learn more <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
<div class="card v glass prism tilt fade-up"><div class="ico"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M11 18h2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></div><h3>Play it everywhere</h3><p>Windows, Android and Linux builds, plus an iPhone and iPad version you sign yourself. Phones get touch controls and their own layouts.</p><a class="more" href="#install">Learn more <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
</div>

## How it fits together

<div class="blueprint fade-up"><p class="bp-label">Blueprint / LuaSlice engine</p>
<svg viewBox="0 0 800 330" role="img" aria-label="Your mod's Lua, Psych and Haxe scripts go into the LuaSlice layer, which runs on top of V-Slice, which runs on Windows, Android, Linux and iOS.">
<g fill="none" stroke="#8ff3ff" stroke-width="1.6">
<rect class="bp-draw" x="30" y="24" width="220" height="56" rx="10"/>
<rect class="bp-draw" x="290" y="24" width="220" height="56" rx="10"/>
<rect class="bp-draw" x="550" y="24" width="220" height="56" rx="10"/>
<rect class="bp-draw" x="110" y="132" width="580" height="62" rx="14" stroke-width="2.2"/>
<rect class="bp-draw" x="110" y="232" width="580" height="62" rx="14"/>
<path class="bp-line" d="M140 80v52M400 80v52M660 80v52M400 194v38"/>
</g>
<g fill="#eaf8ff" font-family="SF Mono, Consolas, monospace" font-size="15" text-anchor="middle">
<text x="140" y="49">.lua  .luag</text><text x="140" y="68" fill="#8ff3ff" font-size="12">LuaSlice Lua</text>
<text x="400" y="49">.luap  .luapg</text><text x="400" y="68" fill="#8ff3ff" font-size="12">Psych Engine 1.0.4 Lua</text>
<text x="660" y="49">.hxc  .ss  .nx</text><text x="660" y="68" fill="#8ff3ff" font-size="12">Haxe-style scripts</text>
<text x="400" y="160" font-size="18" font-weight="700">LuaSlice layer</text><text x="400" y="181" fill="#8ff3ff" font-size="12">Lua API, Psych converter, editors, HUD files, online 1v1</text>
<text x="400" y="260" font-size="18" font-weight="700">V-Slice</text><text x="400" y="281" fill="#8ff3ff" font-size="12">the official Friday Night Funkin' code</text>
</g>
<g fill="#8ff3ff" font-family="SF Mono, Consolas, monospace" font-size="11"><text x="30" y="16">YOUR MOD</text><text x="700" y="318" text-anchor="end">WINDOWS / ANDROID / LINUX / iOS</text></g>
</svg></div>

## Start in three steps

<div class="steps">
<div class="step glass fade-up"><div><b>Get the game</b><p>Download the newest preview for your device.</p><a class="more" href="#preview-releases">Preview releases <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div>
<div class="step glass fade-up"><div><b>Find the mods folder</b><p>Every mod goes in its own folder inside <code>mods</code>.</p><a class="more" href="#install">Installing mods <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div>
<div class="step glass fade-up"><div><b>Write a tiny script</b><p>Ten lines of Lua that change the Tutorial song.</p><a class="more" href="#first-script">Your first script <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div>
</div>

## Script types

| Extension | Language | Loads |
| --- | --- | --- |
| `.lua` | LuaSlice Lua | Isolated: each file has its own environment |
| `.luag` | LuaSlice Lua | Global: shared environment, good for helper modules |
| `.luap` | Psych Lua | One Psych-style script, with the Psych Engine 1.0.4 API |
| `.luapg` | Psych Lua | Same, but discovered globally for every song |
| `.ss` / `.ssg` | SScript (Haxe-style) | Isolated / global |
| `.nx` / `.nxg` | NxScript | Isolated / global |
| `.hxc` | HScript | FNF's own module system |

`.lua` and `.luap` are separate runtimes and don't read each other's files. Moving a Psych Engine script over means renaming it to `.luap`. Writing something new for LuaSlice means `.lua`.

## FAQ

<div class="faq">
<details class="glass"><summary>Is this like Psych Engine or P-Slice's Lua API?<i class="chev" aria-hidden="true"></i></summary><div class="ans"><p>Kind of. LuaSlice has its own Lua API, built from the game's Haxe code, and it also includes the Psych Engine 1.0.4 Lua API as a separate loader.</p></div></details>
<details class="glass"><summary>Can I use Psych Engine or P-Slice scripts and mods?<i class="chev" aria-hidden="true"></i></summary><div class="ans"><p>Scripts, yes, if they were made for Psych Engine 1.0.4. Rename them from .lua to .luap. Whole mods need more: songs, characters, stages and events still have to work with V-Slice. See Differences from Psych in the menu.</p></div></details>
<details class="glass"><summary>Does LuaSlice still use Haxe?<i class="chev" aria-hidden="true"></i></summary><div class="ans"><p>Yes. You can code in Haxe and Lua. HScript modules, SScript and NxScript are all supported.</p></div></details>
<details class="glass"><summary>How do I check the API in the build I'm running?<i class="chev" aria-hidden="true"></i></summary><div class="ans"><p>In-game, call LuaSlice.api.list() to list the API in your build, or LuaSlice.api.find('functionName') to look up one function.</p></div></details>
<details class="glass"><summary>Can I play it on iPhone?<i class="chev" aria-hidden="true"></i></summary><div class="ans"><p>Yes, but you sign the app yourself with a free Apple account, and you have to sign it again every 7 days. The iPhone and iPad page explains every step.</p></div></details>
</div>
