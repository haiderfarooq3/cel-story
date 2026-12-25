---
name: "cel-story"
description: "Make a narrated 3D cartoon story video in a cel-shaded look (toon shading, thick black outlines, painterly ground, big bold word-by-word captions, number callouts that pop on the spoken word, one shot per voice line) for history stories, 'life of a...' POV stories and explainers. Free and local: three.js scenes rendered in headless Chromium, Phonon or Kokoro voice, whisper.cpp word timing, ffmpeg. 9:16 and 16:9 from the same piece. Use when the user asks for a 3D animated story video, a 'life of a ...' short, a history short with cartoon 3D characters, or this cel-shaded style."
argument-hint: "[topic or story] [9:16 | 16:9]"
---

# cel-story

You make 30-90 s story videos where every frame is a small 3D set built in code: low-poly people and animals with toon shading and ink outlines, a painterly ground, a soft sky, big white captions that change with the voice, and a number or date that pops up when the narrator says it. The voice is the clock. Each spoken line is one shot (more if you split it on a word), and the camera moves inside every shot.

Everything runs through `bin/cel-story.mjs` in this skill folder. Call it `CS="node <this skill dir>/bin/cel-story.mjs"`. Pieces live in the user's project, e.g. `<project>/pieces/<name>/`.

## 0. Setup check
`$CS doctor` checks Node, ffmpeg, Playwright + Chromium, three.js, whisper-cli + model, the narrator and whether WebGL runs on the GPU. It prints the fix for anything missing. No Phonon yet? `$CS voice --setup` installs it once (free, Python 3.9 or newer). The older Kokoro voices are optional: set `KOKORO_PY` to a Python that has `kokoro-onnx` and `soundfile` if `python` on PATH doesn't.

## 1. Script (facts first)
- 10-14 lines for a 45-60 s Short (about 3 words a second), 30-45 lines for a 3-4 minute long-form.
- Second person works well for "life of a ..." stories ("You're Togo, a twelve-year-old lead dog."). A hook with a date or a number in line one.
- Check every claim against two reliable sources (an encyclopedia plus a museum, park service, university or major publication). Keep the source list for the description. When sources disagree, cut the claim or use the safer number.
- Numbers: write digits in `text` (they show in the captions) and the spoken form in `say` when the narrator would misread them: `{ "id": "hook", "text": "... 674 miles away.", "say": "... six hundred seventy-four miles away." }`.
- A line id can't be `voice`. Put the script in `voice/script.json`: `{ "lead": 0.25, "tail": 1.2, "lines": [{ "id": "hook", "text": "...", "after": 0.25 }] }`.

## 2. Voice + timing
`$CS new <project>/pieces/<name>` copies the starter (`--from serum-run` copies the full worked example). Edit the script, then `$CS voice <piece> [--voice Miles] [--speed 1.15]`.
- The narrator writes one take per line, `voice.mjs` joins them, `align.mjs` times every word with whisper.cpp, one line at a time.
- Read the `align: N/M words heard` line (aim for 90%+) and the heard text. Reword anything misheard and redo just those lines with `--only id1,id2`.
- **The narrator** is Phonon, a small voice model that runs on the CPU and reads English only. The default here is `Miles` at speed 1.15: he drops low and comes back up, which suits a story. Others: `Preston` (low, steady, clear: facts, numbers, news, documentary), `Juniper` (a warm woman's voice: gentle and personal stories), `Sterling` (a showman: old newsreels, ads), `Micah` (bright and quick: light, funny videos). Pick one with `--voice`, or put `"voice": "Juniper"` at the top of script.json; a line can have its own `"voice"` and `"speed"`. Phonon reads a year the way people say it (1849 is "eighteen forty-nine"); for a count, write 1,849 with the comma.
- **One line again:** `--only id1` keeps the voice of the lines around it, and `--seed 2` gives another reading. Put `"seed": 2` on that line in script.json to keep that reading when the whole script is read again.
- **Turkish:** `"lang": "tr"` in piece.json and at the top of script.json. Voices `F1`-`F5`, `M1`-`M5`; setup is in README.md under Turkish. Numbers: write the spoken form in `say`.
- **Kokoro** still reads when a script or `--voice` names a Kokoro voice (`am_michael`, `af_heart`, `bm_george` ...), with `--engine kokoro`, when a line isn't in English (Kokoro then reads it with English sounds), and when Phonon isn't installed.

## 3. Scenes
Write `story.js` in the piece folder. One `scenes.<line id> = (S) => { ... }` per line. Cut again inside a line with `split(lineId, word, n, newKey)` and add `scenes[newKey]`. Look at `examples/serum-run/story.js` before writing your own: it has a 21-shot story with crowds, a dog team, a train, a map table, a museum and a statue.

Every shot needs:
1. **A world:** `S.sky({ palette })` + `S.ground(kind)` + 2-3 kinds of set dressing (trees, mountains, houses, props, weather). Palettes: day, dusk, night, storm, arctic, desert, indoor. Grounds: grass, field, snow, ice, sand, dirt, road, water, tarmac.
2. **A subject that acts:** a person `S.human({ outfit, skin, hair, at, face })` or an animal `S.dog({ coat })` / `S.horse()` / `S.animal({ plan, coat })`, given an action with `.act(name, opts, from)` and a path with `.move({ from, to, t0, t1 })`.
3. **A moving camera:** `S.cam.push`, `.move`, `.orbit`, `.track(actor)` or `.fn(t => ...)`. Never a locked frame for more than a second. Add `.shake(0.02)` for storms and action.
4. **A callout when a number or name is spoken:** `S.callout('674 MILES', { at: '674' })`. Keep it 1-3 words. Captions are automatic.
5. **Fit both formats:** test 9:16 and 16:9 stills. Use `S.wide` to change a layout (the example's map runs up the board in 9:16 and across it in 16:9).

## 4. Check, then export
- `$CS still <piece> shots sheet.png --scale 0.2 --cols 7` renders the middle of every shot on one sheet. Look at it. Add `--format 16:9` for the wide cut.
- `$CS check <piece>` must say `text: PASS` and `deterministic: true`. It flags captions or callouts outside the Shorts safe zone and overlaps. Fix a callout with `{ y: 0.2 }`.
- `$CS export <piece> out.mp4 [--format 16:9]` renders 1080x1920 (or 1920x1080) at 30 fps, H.264 + AAC at about -14 LUFS, writes `out.srt` captions from the word times, and deletes the frame cache. About 25 ms a frame on an Intel laptop GPU: a 55 s Short takes just over a minute.
- You can't hear the mix. Say so and ask the user to listen once.

## 5. Deliver
Give the MP4 and SRT paths, the shot sheet, the check numbers, the weakest shot, and the source list. Never post anywhere without the user's go-ahead.

## Kit reference
- **People** (`engine/kit/human.js`): outfits `casual, tee, labcoat, doctor1925, soldier, parka, parka-blue, worker, suit, pilot, farmer, sailor, kid, medieval, knight, robe`; any field can be overridden (`top, bottom, shoes, coat, hat, hatColor, vest, beard, glasses, backpack`). Skin `light, fair, tan, brown, dark`; hair `black, brown, blond, red, gray, white`, `hairStyle: short | buzz | long | bun | ponytail | bald`. Actions: `idle, walk, run, sit, kneel, crouch, point, wave, cheer, hold, carry, mush, salute, look, shiver, talk`.
- **Cute people:** `S.human({ outfit: 'kid', cute: true, mood: 'happy' })` gives a bigger head, shorter legs and big eyes that blink. `mood` is `happy | sad | surprised`, or `[[0, 'happy'], [1.2, 'surprised']]` to change it inside a shot. `hairStyle: 'ponytail'` becomes two pigtails.
- **Animals** (`engine/kit/animal.js`): plans `dog, shepherd, puppy, wolf, horse, cat, kitten` (`kitten` has a big head and eyes that blink); coats `husky, husky-black, husky-red, malinois, golden, black, wolf, bronze, horse, horse-white, cat` (or `coatOverride`). Gear `{ harness, vest, collar, boots, pack }`. Actions: `stand, walk, trot, run, pull, sit, lie, sleep, howl, sniff, jump, bark`. `still: true` freezes the pose (statues, museum pieces).
- **Props** (`engine/kit/props.js`): `table, chair, crate, rock, fence, flag, sign, house, church, sled, train, smoke, campfire, lamp, bed, box, pedestal, board` via `S.prop(name, { at, face, ... })`. `board` takes a `draw(ctx, w, h, t)` for animated maps and charts.
- **World** (`engine/kit/world.js`): `S.clouds`, `S.mountains`, `S.tree(kind)` (pine, round, acacia, palm), `S.scatter(make, { count, area, clear })`, `S.snow`, `S.dust`, `S.night({ aurora, moon })`, `S.room({ floor, wall, window, lamp })`.
- **Time:** `S.at('word', n)` = local seconds of a spoken word; `S.dur`; `S.every((t, k) => ...)` runs each frame; `S.late(...)` runs after the camera is placed.
- **Look:** `core.toon(colour | { color, map, opacity, outline })`, `core.flat(colour)`, textures `blotchTex, camoTex, tileTex, plankTex, textTex`. Outlines come from three.js `OutlineEffect`.
- **Determinism:** use the seeded `core.RNG(...)` and the shot's `t`; never `Math.random()` or the clock. `check` verifies it.

## Gotchas
- WebGL needs the GPU for speed. `doctor` shows the renderer; SwiftShader means software rendering (correct, about 10x slower).
- three.js sorts draws by material, so `core.toon()` materials are created fresh per shot. Don't keep materials in module-level variables in your story.
- Things that follow the camera (snow, sky dome) belong in `S.late`, not `S.every`.
- Keep a shot's set small: under about 150 meshes it renders at 20-30 ms a frame.
- Don't clone a channel's signature characters, logos or fonts. The look here is generic: toon shading and outlines are a decades-old technique.
