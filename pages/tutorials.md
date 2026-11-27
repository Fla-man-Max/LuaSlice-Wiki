# Tutorials

Add a character, a stage, and a song with its own week. Every file format and folder below comes from the LuaSlice source and the bundled base-game assets (`assets/gameplay/...`, `assets/ui/story-mode/levels`).

> These tutorials are written from the source, not play-tested in-game yet. If a step doesn't work, check the game's log first, and report it so the page can be corrected.

All three go inside a mod folder. If you don't have one yet, follow [Your first script](#first-script) steps 1 and 2 to make `mods/my-mod/` with its `_polymod_meta.json`, and enable it in the Mods menu.

The base game keeps its data under `assets/`, and a mod mirrors that layout. A file at `assets/gameplay/characters/dad/dad.json` is overridden or extended by `mods/my-mod/gameplay/characters/dad/dad.json`. Older mod layouts (`data/characters/<id>.json`, `images/characters/...`) still work. If one mod has both, the `gameplay/` path wins. See [Installing mods](#install).

## How to add a character

A character is a JSON file plus a spritesheet and a health icon, all in one folder named after the character's id.

```
mods/my-mod/gameplay/characters/my-char/
  my-char.json
  my-char-sheet.png
  my-char-sheet.xml
  icon-my-char.png
```

The folder name and the JSON file name must both be the id (`my-char`). The base game uses the same layout, for example `gameplay/characters/spooky/spooky.json`.

### 1. Write the character JSON

```json
{
  "version": "1.0.0",
  "name": "My Character",
  "assetPath": "gameplay/characters/my-char/my-char-sheet",
  "singTime": 8.0,
  "offsets": [0, 0],
  "cameraOffsets": [0, 0],
  "animations": [
    { "name": "idle", "prefix": "Idle" },
    { "name": "singLEFT", "prefix": "Left" },
    { "name": "singDOWN", "prefix": "Down" },
    { "name": "singUP", "prefix": "Up" },
    { "name": "singRIGHT", "prefix": "Right" }
  ]
}
```

- `assetPath` points at the spritesheet without an extension. By default the character is a Sparrow sprite, so the game reads `my-char-sheet.png` and `my-char-sheet.xml` from that path. Other render types exist (the base game's Daddy Dearest uses `"renderType": "animateatlas"`).
- `version` must match `1.0.x`, or the character fails to load. `assetPath` is required for the same reason. A missing `name` just falls back to "Untitled Character".
- Each animation's `prefix` is the start of the frame names inside your `.xml` file. `name` is what the game plays: `idle` and the four `sing` animations are the basics.

### 2. Tune the animations

Per animation you can set these, all optional:

| Field | What it does |
| --- | --- |
| `offsets` | `[x, y]` shift for that animation, to line up frames |
| `frameRate` | Defaults to 24 |
| `looped` | Defaults to false |
| `frameIndices` | Use only some frames of a prefix, such as `[0, 1, 2, 3]` |

For a character that alternates two idle poses (like Spooky Kids), use `danceLeft` and `danceRight` built from `frameIndices`, and set `"startingAnimation": "danceRight"` on the character. `danceEvery` sets how many beats pass between idles (default 1), and `singTime` how long a sing pose is held.

### 3. Add the health icon

Save the icon as `icon-<id>.png` in the same folder (`icon-my-char.png`). The game looks for `gameplay/characters/<id>/icon-<id>`. To reuse another character's icon, set `"healthIcon": { "id": "other-char" }`.

### 4. Put the character in a song

Set the id in the song's metadata (see [How to add a song and week](#tutorials/how-to-add-a-song-and-a-week)):

```json
"characters": { "player": "bf", "girlfriend": "gf", "opponent": "my-char" }
```

You can also swap a character mid-song with the **ChangeCharacter** chart event, or with `changeCharacter` from a Lua script. An optional script at `mods/my-mod/scripts/characters/my-char.lua` loads whenever that character becomes active ([script folders](#api-overview)).

### Using the in-game editor instead

The original wiki steps, kept as they were:

1. Open the game, go to Controls, scroll all the way down, and set a key for the debug menu.
2. On the main menu, press that key once.
3. Go to the Animation Editor and press Enter.

*The rest of the editor workflow isn't written up yet.*

## How to add a stage

A stage is a JSON file listing the background pieces ("props") and where the three characters stand, plus the images those props use. Put them all in a folder named after the stage id.

```
mods/my-mod/gameplay/stages/my-stage/
  my-stage.json
  backdrop.png
```

### 1. Write the stage JSON

This one is modeled on the base game's `mainStage`, with a single prop:

```json
{
  "version": "1.0.0",
  "name": "My Stage",
  "cameraZoom": 1.0,
  "props": [
    {
      "name": "backdrop",
      "assetPath": "gameplay/stages/my-stage/backdrop",
      "position": [-600, -200],
      "scale": [1, 1],
      "scroll": [0.9, 0.9],
      "zIndex": 10,
      "danceEvery": 0,
      "isPixel": false,
      "animType": "sparrow",
      "animations": []
    }
  ],
  "characters": {
    "bf":  { "zIndex": 300, "position": [989.5, 885], "cameraOffsets": [-100, -100] },
    "dad": { "zIndex": 200, "position": [335, 885],   "cameraOffsets": [150, -100] },
    "gf":  { "zIndex": 100, "position": [751.5, 787], "cameraOffsets": [0, 0] }
  }
}
```

- `version` must be `1.0.x`. `props` and `characters` are the two big sections.
- A prop's `assetPath` points at an image without its extension. Plain images work the same way as in `mainStage`: `animType` `sparrow` with an empty `animations` list.
- `zIndex` is draw order: higher draws in front. In the example, Boyfriend (300) is in front of Daddy Dearest (200), who is in front of Girlfriend (100), and the backdrop (10) is behind all of them. Give a foreground prop a number above 300.
- `scroll` is the parallax factor. Below 1 moves slower than the camera (far away), above 1 moves faster (a foreground curtain, like `stageCurtains` at 1.3).
- `position` is where the character stands, `cameraOffsets` nudges the camera when it focuses on them. Start with the numbers above and adjust while previewing.

### 2. Use the stage

Set it in a song's metadata: `"stage": "my-stage"`. Mid-song, use the **ChangeStage** chart event, or `stage.change('my-stage')` from Lua (check it exists first with `stage.exists('my-stage')`). You can also add `mods/my-mod/stages/my-stage.lua` for stage-only scripting ([script folders](#api-overview)).

*To preview a stage without playing a song, the Test Debug Editor in the Debug Menu can preview stages (see the [engine changelog](#changelog-engine)).*

## How to add a song and a week

Three things make a song playable: the audio and chart files, a levels file that includes it, and, if you want a Story Mode week, the week's title image.

```
mods/my-mod/
  gameplay/songs/my-song/
    Inst.ogg
    Voices-bf.ogg
    Voices-my-char.ogg
    my-song-metadata.json
    my-song-chart.json
  ui/story-mode/levels/
    my-week.json
    my-week.png
```

### 1. Audio

`Inst.ogg` is the instrumental. Vocals are named `Voices-<character id>.ogg`, and the ids are listed in the metadata. The base game's Bopeebo has `Voices-bf.ogg` and `Voices-dad.ogg` for exactly this reason.

### 2. Metadata

`my-song-metadata.json` (`<id>-metadata.json`). This is a trimmed copy of Bopeebo's:

```json
{
  "version": "2.2.4",
  "songName": "My Song",
  "artist": "Me",
  "charter": "Me",
  "playData": {
    "songVariations": [],
    "difficulties": ["normal"],
    "characters": {
      "player": "bf",
      "girlfriend": "gf",
      "opponent": "my-char",
      "playerVocals": ["bf"],
      "opponentVocals": ["my-char"]
    },
    "stage": "my-stage",
    "noteStyle": "funkin",
    "ratings": { "normal": 1 }
  },
  "generatedBy": "by hand",
  "timeChanges": [{ "t": 0, "b": 0, "bpm": 100, "bt": [4, 4, 4, 4] }]
}
```

The `version` needs to be `2.2.x`. Set `bpm` to your song's tempo. Use `"bopeebo"`-style ids in lowercase with dashes for the song id.

### 3. Chart

`my-song-chart.json` (`<id>-chart.json`):

```json
{
  "version": "2.0.0",
  "scrollSpeed": { "normal": 1.3 },
  "events": [],
  "notes": {
    "normal": [
      { "t": 0, "d": 4 },
      { "t": 600, "d": 5, "l": 400 },
      { "t": 1200, "d": 0 },
      { "t": 1800, "d": 1 }
    ]
  },
  "generatedBy": "by hand"
}
```

- `t` is the time in milliseconds, `l` is the hold length in milliseconds (omit it for a normal tap).
- `d` is the lane. `0` to `3` are the player's strumline, `4` to `7` are the opponent's. `d % 4` picks the arrow within a strumline.
- Each difficulty listed in the metadata needs its own entry under `notes` and `scrollSpeed`.

Writing a whole chart by hand isn't realistic. Use the Chart Editor, which is where the chart events listed on [Chart events](#api-chart-events) live too. This example is only to show the shape of the file.

### 4. Add it to a week

Create `ui/story-mode/levels/my-week.json`. The file name is the week's id:

```json
{
  "version": "1.0.0",
  "name": "MY WEEK",
  "titleAsset": "ui/story-mode/levels/my-week",
  "background": "#00FAFF",
  "songs": ["my-song"],
  "props": []
}
```

- `titleAsset` is the week title image without an extension: `ui/story-mode/levels/my-week.png`.
- `songs` is the list of song ids, played in order.
- `props` are the characters shown over the colored background in the Story menu. `[]` shows none. The base game's `week1.json` shows how to set them up with sprite sheets from `ui/story-mode/props/`.
- Set `"visible": false` to hide the week from the Story menu.

Freeplay builds its song list by going through the levels, so a song that isn't in any level's `songs` list will not show up, even in Freeplay.

### 5. Run it

Enable the mod, restart the game if it was already running, then pick your week in Story Mode or your song in Freeplay. To add Lua behavior only for this song, save a script at `mods/my-mod/gameplay/songs/my-song/script.lua` ([Your first script](#first-script)).
