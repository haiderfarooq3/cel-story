# Notices

cel-story is MIT licensed (see LICENSE). It uses, but does not include, these open source projects:

- three.js (MIT), installed by `npm install`. The renderer uses its `OutlineEffect` and `RoundedBoxGeometry` add-ons.
- Playwright (Apache-2.0), installed by `npm install`, drives headless Chromium.
- Phonon, installed separately, for the voice: the `phonon-31m-en` model and its voices by Gradium (Apache-2.0, https://huggingface.co/gradium/phonon-31m-en and https://huggingface.co/gradium/phonon-voices) and the `ptts` package that runs them (MIT or Apache-2.0, https://github.com/gradium-ai/xn-ptts). Only this English 31m model: Gradium's other sizes are CC BY-NC.
- Kokoro (kokoro-onnx, MIT; Kokoro-82M weights, Apache-2.0), installed separately, optional, for the older voices and lines that aren't in English.
- Supertonic (code MIT; the Supertonic 3 model OpenRAIL-M with use restrictions, https://huggingface.co/Supertone/supertonic-3) and faster-whisper (MIT), installed separately, optional, for Turkish scripts.
- whisper.cpp (MIT), installed separately, for word timing.
- ffmpeg (LGPL/GPL builds), installed separately, for encoding.

Bundled:

- `engine/fonts/Montserrat-ExtraBold.ttf`: Montserrat by Julieta Ulanovsky and contributors, SIL Open Font License 1.1 (https://openfontlicense.org).
- `tools/voice.mjs` and `tools/kokoro_lines.py` come from paper-reel (MIT, Haider Farooq). `tools/voice.mjs` was itself adapted from the MIT-licensed animate skill by cth9191 (https://github.com/cth9191/animate), Copyright (c) 2026 cth9191.

The example story's facts come from the sources listed in `examples/serum-run/story.js`. No footage, images or music from anyone else are used: every frame is built in code and the music is synthesized at render time.
