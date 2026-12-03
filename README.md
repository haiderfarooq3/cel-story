# cel-story

Narrated 3D cartoon story videos, drawn entirely in code. Toon shading, thick ink outlines, big captions that follow the voice, and a number that pops up the moment the narrator says it. One shot per spoken line, with the camera always moving.

It's a free Claude Code skill. No paid APIs, no API keys, no stock footage. Everything runs on your own computer: three.js builds each shot, headless Chromium renders it, Kokoro speaks the script, whisper.cpp times every word, and ffmpeg makes the MP4.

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
pip install kokoro-onnx soundfile
```

Then get the model files:

- Kokoro: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the [kokoro-onnx releases](https://github.com/thewh1teagle/kokoro-onnx/releases) into `~/.cache/kokoro/models/` and `~/.cache/kokoro/voices/` (or set `KOKORO_DIR`)
- whisper.cpp: `whisper-cli` on your PATH (or `WHISPER_CLI`) and `ggml-base.en.bin` in `~/.cache/whisper/` (or `WHISPER_MODEL`)
- ffmpeg on your PATH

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
$CS voice pieces/laika                   # Kokoro voice + whisper.cpp word times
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

## Tested on

- Windows 11, Intel Iris Xe, Node 24/26: about 25 ms a frame on the GPU (ANGLE/D3D11). A 55 s Short exports in about 70 seconds.
- macOS: Chromium uses Metal. Headless WebGL may fall back to software rendering, which is correct but slower. `doctor` tells you which one you got.
- On Windows, if `python` doesn't have kokoro-onnx, point `KOKORO_PY` at one that does.

## License

MIT. See [NOTICE.md](NOTICE.md) for the open source pieces it uses.
