# cel-story

Narrated 3D cartoon story videos, drawn entirely in code. Toon shading, thick ink outlines, big captions that follow the voice, and a number that pops up the moment the narrator says it. One shot per spoken line, with the camera always moving.

It's a free Claude Code skill. No paid APIs, no API keys, no stock footage. Everything runs on your own computer: three.js builds each shot, headless Chromium renders it, Phonon (a small voice model) speaks the script, whisper.cpp times every word, and ffmpeg makes the MP4.

![21 shots from the example story](docs/strip.jpg)

Demo (55 s, made with this skill): "Togo: the sled dog history almost forgot", https://youtube.com/shorts/bIISC_WYMkg

Write-up: [cel-story: a free Claude Code skill that makes 3D cartoon story videos in code](https://haiderfarooq.dev/blog/cel-story-3d-story-videos-in-code). How it was built, what broke on the way, and what it still can't do.

A 12 second clip is in [docs/demo.mp4](docs/demo.mp4).

## What you get

- Vertical (1080x1920) and wide (1920x1080) video from the same piece
- People with 16 outfits and 15 actions, dogs, wolves, horses and cats with gaits and gear
- Snow, storms, night skies with aurora, towns, trains, sleds, rooms, maps that draw themselves
- Word-timed captions burned in, plus an SRT file for YouTube
- A soft music bed synthesized at render time (no samples), mixed under the voice at about -14 LUFS
- A check step that catches text in the Shorts safe zone and frames that don't render the same twice

## Install

```
git clone https://github.com/haiderfarooq3/cel-story ~/.claude/skills/cel-story
cd ~/.claude/skills/cel-story
npm install
npx playwright install chromium
node bin/cel-story.mjs voice --setup
```

The last line installs the narrator, Phonon, once (free, about 100 MB with its model; it needs Python 3.9 or newer). Then get:

- whisper.cpp: `whisper-cli` on your PATH (or `WHISPER_CLI`) and `ggml-base.en.bin` in `~/.cache/whisper/` (or `WHISPER_MODEL`)
- ffmpeg on your PATH
- Optional, for the older Kokoro voices and lines that aren't in English: `pip install kokoro-onnx soundfile`, and `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the [kokoro-onnx releases](https://github.com/thewh1teagle/kokoro-onnx/releases) into `~/.cache/kokoro/models/` and `~/.cache/kokoro/voices/` (or set `KOKORO_DIR`)

Check it all with:

```
node ~/.claude/skills/cel-story/bin/cel-story.mjs doctor
```

## Use

In Claude Code, ask for it: "make a cel-story short about the first dog in space". Or by hand:

```
CS="node ~/.claude/skills/cel-story/bin/cel-story.mjs"
$CS new pieces/laika                     # copies a 3-shot starter (or --from serum-run for the full example)
# edit pieces/laika/voice/script.json, then:
$CS voice pieces/laika                   # Phonon voice + whisper.cpp word times
# write pieces/laika/story.js (one scene per line), then:
$CS still pieces/laika shots sheet.png --scale 0.2 --cols 7
$CS check pieces/laika
$CS export pieces/laika laika.mp4                  # 9:16
$CS export pieces/laika laika-wide.mp4 --format 16:9
```

A scene is a few lines of JavaScript:

```js
scenes.storm = (S) => { // "Your team races out into a storm to meet it."
  S.sky({ palette: 'storm', fog: [6, 42] });
  S.ground('snow');
  S.snow({ count: 3200, wind: [4.5, 0, 2.5] });
  const dog = S.dog({ coat: 'husky', gear: { harness: true } });
  dog.act('run').move({ from: [0, 0, -16], to: [0, 0, 2] });
  S.cam.track(dog, { offset: [0.9, 0.6, 4], fov: 50 }).shake(0.03);
  S.callout('-85°F', { at: '85' });
};
```

See [SKILL.md](SKILL.md) for the full kit and [examples/serum-run/story.js](examples/serum-run/story.js) for a complete 21-shot story.

## The voice

The narrator is [Phonon](https://huggingface.co/gradium/phonon-31m-en), a small open voice model that runs on your own CPU. It reads English only. The model and its voices are Apache 2.0, so you can use them in paid work too.

- `Miles` (the default here): drops low and comes back up. For stories, twists, how things work
- `Preston`: low, steady, clear. For facts, numbers, news, documentary
- `Juniper`: a warm woman's voice. For gentle and personal stories
- `Sterling`: a showman. For old newsreels, ads
- `Micah`: bright and quick. For light, funny videos

Pick one with `--voice Preston`, or put `"voice": "Preston"` at the top of `voice/script.json`. The older Kokoro voices still work: name one (`--voice am_michael`) or add `--engine kokoro`. A script that already names a Kokoro voice keeps it. A line that isn't in English goes to Kokoro too, which reads it with English sounds.

## Turkish

Put `"lang": "tr"` in `piece.json` and at the top of `voice/script.json`, and the `voice` command reads the script in Turkish and times the Turkish words. Captions keep the dotted and dotless i apart (IŞIK, KEDİ). It needs its own Python packages, once:

```
python -m venv ~/.cache/cel-story-tr/venv
~/.cache/cel-story-tr/venv/bin/pip install supertonic faster-whisper soundfile     # Windows: Scripts\pip
```

(or point `TURKISH_PY` at a Python that has them). It works with Python 3.12 (`py -3.12 -m venv ...` on Windows). Python 3.15 can't install it yet, because onnxruntime has no build for it. whisper.cpp isn't needed for Turkish. Voices are `F1`-`F5` and `M1`-`M5`. The Supertonic 3 model has an OpenRAIL-M licence: read its use restrictions, one of which is saying that the voice is machine generated. See [examples/isik-ve-kedi](examples/isik-ve-kedi/story.js).

Turkish, the cute people and the kitten were added by [Myasarkar](https://github.com/Myasarkar).

## Tested on

- Windows 11, Intel Iris Xe, Node 24/26: about 25 ms a frame on the GPU (ANGLE/D3D11). A 55 s Short exports in about 70 seconds.
- Turkish: Linux, and Windows 11 with Python 3.12.
- macOS: Chromium uses Metal. Headless WebGL may fall back to software rendering, which is correct but slower. `doctor` tells you which one you got.
- For the Kokoro voices on Windows: if `python` doesn't have kokoro-onnx, point `KOKORO_PY` at one that does.

## License

MIT. See [NOTICE.md](NOTICE.md) for the open source pieces it uses.

Want one made for your product or channel instead? [Pick a style and say what it's for](https://haiderfarooq.dev/content?style=cel-story#start). Or ask for [a style of your own](https://haiderfarooq.dev/content?style=own#start), as finished videos or as a skill like this one.
