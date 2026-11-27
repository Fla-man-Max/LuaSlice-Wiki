# Your first script

A `.lua` script that prints a message, sets the window title, and pulses the camera every four beats. It runs only on the Tutorial song.

> This page is assembled from the LuaSlice docs and source. The steps haven't been play-tested in-game yet, so treat it as a first draft.

## 1. Make the mod folder

Start the game once so it creates the `mods` folder (see [Installing mods](#install) for where that is on your platform). Then create a folder for your mod:

```
mods/
  my-first-mod/
    _polymod_meta.json
    data/songs/tutorial/script.lua
```

## 2. Add the metadata

`_polymod_meta.json` tells the game your mod exists. Disabled mods don't load scripts.

```json
{
  "title": "My First Mod",
  "description": "Testing LuaSlice scripts",
  "author": "You",
  "api_version": "0.8.6",
  "mod_version": "1.0.0",
  "license": "CC BY 4.0"
}
```

Set `api_version` to the FNF version your build targets, not LuaSlice's or Psych's version. The docs use `0.8.6` as the example.

## 3. Write the script

`data/songs/tutorial/script.lua` loads only on Tutorial. Use the song's chart id as the folder name.

```lua
function onCreate()
    debug.info('Loaded ' .. songName)
    window.setTitle('LuaSlice - ' .. songName)
end

function onBeatHit(beat)
    if beat % 4 == 0 then camera.setZoom('game', 1.03) end
end
```

`songName` is one of the [globals](#api-hooks) the game sets for you. `onCreate` and `onBeatHit` are [hooks](#api-hooks): the game calls them, you fill them in.

## 4. Run it

1. Open the Mods menu and enable **My First Mod**.
2. Play the Tutorial song.
3. Press **F5** after an edit to reload Lua in PlayState without restarting.

If something breaks, Lua errors are written to `logs/lua`. The error window shows the script path, the hook or API involved, and the line number when it has one.

## Where next

- Add a sprite, a tween or a timer: [Examples](#api-examples)
- Look up a function: [Helper API](#api-helpers) and [Raw bridge API](#api-raw)
- Run something at an exact beat or step with `song.atBeat` and `song.atStep`
- Guard your mod against old builds with `LuaSlice.versionAtLeast('0.1.0')`
