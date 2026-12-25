"""Turkish narrator and word times (local, free): used when script.json says "lang": "tr".
  python turkish_lines.py speak <piece> [--voice F1] [--speed 1.05] [--only id1,id2]
  python turkish_lines.py align <piece>
speak: Supertonic 3 writes voice/<id>.wav for each line (voices M1-M5, F1-F5). "own": true on a line keeps your own recording.
align: faster-whisper listens to each line and its words are matched to the script; the times go into voice.json.
Needs: pip install supertonic faster-whisper soundfile"""
import sys, json, re, os, subprocess, difflib
import numpy as np
def arg(k, d=None):
    return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
def norm(s):
    return re.sub(r"[\W_]", "", s.replace("I", "ı").replace("İ", "i").lower())
def load(p):
    with open(p, encoding="utf-8-sig") as f: return json.load(f)
cmd, piece = sys.argv[1], os.path.abspath(sys.argv[2])
S = load(os.path.join(piece, "voice", "script.json"))
if cmd == "speak":
    import soundfile as sf
    from supertonic import TTS
    only = arg("--only"); only = only.split(",") if only else None
    voice, speed = arg("--voice", S.get("voice", "F1")), float(arg("--speed", S.get("speed", 1.05)))
    tts = TTS(auto_download=True)
    for L in S["lines"]:
        if L.get("own") or (only and L["id"] not in only): continue
        v = L.get("voice", voice)
        wav, _ = tts.synthesize(L.get("say", L["text"]), voice_style=tts.get_voice_style(voice_name=v), lang="tr", speed=float(L.get("speed", speed)))
        sf.write(os.path.join(piece, "voice", L["id"] + ".wav"), np.asarray(wav).reshape(-1), tts.sample_rate)
        print(f"voice: {L['id']} ({v})")
elif cmd == "align":
    from faster_whisper import WhisperModel
    vj = os.path.join(piece, "voice.json"); V = load(vj)
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(piece, "voice", "voice.wav"), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    au = np.frombuffer(pcm, np.float32)
    model = WhisperModel(os.environ.get("WHISPER_TR_MODEL", "small"), device="cpu", compute_type="int8")
    ok = tot = 0
    for L in V["lines"]:
        a, b = max(0, L["t0"] - .08), L["t1"] + .3
        segs, _ = model.transcribe(au[int(a * 16000):int(b * 16000)], language="tr", word_timestamps=True, condition_on_previous_text=False)
        H = [(norm(w.word), a + w.start, a + w.end) for s in segs for w in s.words if norm(w.word)]
        W = L["words"]; A = [norm(w["w"]) for w in W]; n, m = len(A), len(H); tot += n
        sim = lambda i, j: difflib.SequenceMatcher(None, A[i], H[j][0]).ratio()
        D = np.zeros((n + 1, m + 1)); D[:, 0] = range(n + 1); D[0, :] = range(m + 1)
        for i in range(1, n + 1):
            for j in range(1, m + 1): D[i, j] = min(D[i-1, j] + 1, D[i, j-1] + 1, D[i-1, j-1] + 1.6 * (1 - sim(i-1, j-1)))
        for w in W: w["est"] = True
        i, j = n, m
        while i and j:
            c = 1.6 * (1 - sim(i-1, j-1))
            if abs(D[i, j] - D[i-1, j-1] - c) < 1e-9:
                if sim(i-1, j-1) >= .6:
                    W[i-1].update(t0=round(H[j-1][1], 3), t1=round(H[j-1][2], 3)); W[i-1].pop("est", None); ok += 1
                i -= 1; j -= 1
            elif abs(D[i, j] - D[i-1, j] - 1) < 1e-9: i -= 1
            else: j -= 1
        i = 0
        while i < n:
            if not W[i].get("est"): i += 1; continue
            k = i
            while k < n and W[k].get("est"): k += 1
            s, e = (W[i-1]["t1"] if i else L["t0"]), (W[k]["t0"] if k < n else L["t1"]); q = (max(e, s) - s) / (k - i)
            for z in range(i, k): W[z].update(t0=round(s + (z - i) * q, 3), t1=round(s + (z - i + 1) * q, 3))
            i = k
        for i, w in enumerate(W):
            prev = W[i-1]["t0"] + .04 if i else L["t0"] - .1
            w["t0"] = round(max(w["t0"], prev), 3); w["t1"] = round(max(w["t1"], w["t0"] + .05), 3)
        print(f"  {L['id']}: heard: {' '.join(h[0] for h in H)}")
    with open(vj, "w", encoding="utf-8") as f: json.dump(V, f, ensure_ascii=False, indent=1)
    print(f"align: {ok}/{tot} words heard ({round(100 * ok / max(1, tot))}%)")
