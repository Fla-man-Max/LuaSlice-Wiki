# Preview releases

Early builds of the next LuaSlice update. They're rough, so expect bugs. The main menu says "LuaSlice Playtest Build (v1.1 Feature Preview #1)" when you're on this one.

## Preview #1

- **Windows** (823 MB): [Download](https://github.com/Fla-man-Max/LuaSlice-Wiki/releases/download/preview-1/LuaSlice-Preview-1-Windows.zip). Unzip it and run `LuaSlice.exe`.
- **Android** (850 MB): [Download](https://github.com/Fla-man-Max/LuaSlice-Wiki/releases/download/preview-1/LuaSlice-Preview-1-Android.zip). Unzip it and install `LuaSlice-release.apk`.

### New

- Editors in the Debug Menu: Char Select, Dialogue, Shader and Modchart (WIP). The Shader Editor has 11 ready-made effects you can watch on a real stage, and it exports a ZIP for mods.
- Psych Engine mod support. Drop a Psych mod into `mods/` and the game makes a `<Mod> (Psych)` copy of it. Your original is never touched. It's about 70% done and has only been tried with a small test mod.
- RGB notes, with a Note Colors page in Options.
- HUD files for note styles (`funkin-hud.json`, `pixel-hud.json`) to set the health bar and score text.
- Ghost Tapping setting: Off, Smart or On.
- Scroll setting: Upscroll, Downscroll or Middlescroll. It replaces the two old switches. Phones don't have Middlescroll.
- Note Splashes and Hold Covers can be turned off.
- A new Main Menu look.
- A Memory Cleanup option, on by default.
- A lock icon on locked story weeks.
- Shaders get `iBeat`, `iStep` and `iBPM` from the song (`uBeat`, `u_beat` and so on work too).

### Changed

- Options is split into Gameplay, Visuals, Note Colors, Controls, Lag Adjustment, Performance and Misc. Your saved settings carry over.
- The Quick Panel now has Exit Mod, Mods, Online and Editors.

### Fixed

- Dialogue boxes, like the one in Roses, were drawn too far left.
- The phone kept vibrating after a hit.
- The strum flashed again when two keys were bound to the same direction.
- The loading screen got stuck at 93% when a mod added a scripted character or stage with the same name as a built-in one. It also moves on now if parsing makes no progress for 10 seconds.

The full lists are in the [Engine changelog](#changelog-engine) and the [Psych API changelog](#changelog-psych).
