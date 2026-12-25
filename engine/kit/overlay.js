// cel-story overlay: word-timed caption chunks, big number callouts, paper grain + vignette.
// Drawn on the 2D output canvas after the 3D frame, so text stays razor sharp.
import { clamp, RNG, EASE } from './core.js';

const norm = (w) => w.replace(/[Iıİ]/g, 'i').toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
// group the voice's words into 1-3 word chunks that break after punctuation
export function buildChunks(voice, opts = {}) {
  const maxW = opts.maxWords ?? 3, maxC = opts.maxChars ?? 18, out = [];
  if (!voice) return out;
  for (const L of voice.lines) {
    let cur = [];
    const flush = () => { if (cur.length) out.push({ text: cur.map((w) => w.w).join(' '), t0: cur[0].t0, t1: cur[cur.length - 1].t1, line: L.id }); cur = []; };
    for (const w of L.words) {
      const next = [...cur, w], chars = next.map((x) => x.w).join(' ').length;
      if (cur.length && (next.length > maxW || chars > maxC)) flush();
      cur.push(w);
      if (/[.,!?;:]$/.test(w.w)) flush();
    }
    flush();
  }
  // each chunk stays up until the next one starts (or 0.35 s after it ends at a pause)
  for (let i = 0; i < out.length; i++) { const nx = out[i + 1]; out[i].hide = nx ? Math.min(nx.t0, Math.max(out[i].t1 + 0.35, nx.t0 - 0.02)) : out[i].t1 + 0.6; }
  return out;
}

export function makeOverlay(W, H, PIECE) {
  const C = { size: 0.056, y: 0.715, stroke: 0.2, color: '#ffffff', strokeColor: '#111111', uppercase: true, ...(PIECE.captions || {}) };
  const wide = W > H;
  if (wide && !PIECE.captions?.y) C.y = 0.83;
  if (wide && !PIECE.captions?.size) C.size = 0.04;
  // grain tile (seeded), drawn with low alpha every frame at a frame-dependent offset
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const g = grain.getContext('2d'), id = g.createImageData(256, 256), R = RNG('grain'); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R.f() - 0.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
  const vignette = (x) => { const gr = x.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,12,6,0.32)'); x.fillStyle = gr; x.fillRect(0, 0, W, H); };

  function textBlock(x, str, cx, cy, size, { color = '#fff', stroke = '#111', sw = 0.2, font = 'CelHead', weight = 800, shadow = 0.0, scale = 1, alpha = 1, track = 0.02 } = {}) {
    x.save(); x.globalAlpha = alpha; x.translate(cx, cy); x.scale(scale, scale);
    x.font = `${weight} ${size}px ${font}, "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if ('letterSpacing' in x) x.letterSpacing = `${Math.round(size * track)}px`;
    if (shadow) { x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = size * shadow; x.shadowOffsetY = size * 0.06; }
    if (sw > 0) { x.lineJoin = 'round'; x.miterLimit = 2; x.lineWidth = size * sw; x.strokeStyle = stroke; x.strokeText(str, 0, 0); x.shadowColor = 'transparent'; }
    x.fillStyle = color; x.fillText(str, 0, 0);
    x.restore();
  }
  function fit(x, str, size, maxW, font = 'CelHead', weight = 800) { let s = size; x.font = `${weight} ${s}px ${font}`; while (x.measureText(str).width > maxW && s > 10) { s -= 2; x.font = `${weight} ${s}px ${font}`; } return s; }

  return {
    C,
    captions(x, t, chunks) {
      if (PIECE.captions === false) return;
      const ch = chunks.find((c) => t >= c.t0 - 0.03 && t < c.hide);
      if (!ch) return;
      const str = C.uppercase ? ch.text.toLocaleUpperCase(PIECE.lang || 'en') : ch.text, size0 = Math.round(Math.min(W, H) * C.size * (wide ? 1.45 : 1));
      const size = fit(x, str, size0, W * (wide ? 0.7 : 0.86));
      const k = EASE.out(clamp((t - ch.t0 + 0.03) / 0.1));
      textBlock(x, str, W / 2, H * C.y, size, { color: C.color, stroke: C.strokeColor, sw: C.stroke, scale: 0.92 + 0.08 * k, alpha: 1, shadow: 0.08 });
    },
    // callouts: [{ text, t0, t1, pos, size, color }] in global seconds
    callouts(x, t, list) {
      for (const c of list) {
        if (t < c.t0 || t >= c.t1) continue;
        const k = clamp((t - c.t0) / 0.28), out = clamp((c.t1 - t) / 0.15);
        const pos = c.pos || 'upper', cy = c.y != null ? H * c.y : pos === 'center' ? H * 0.47 : pos === 'lower' ? H * 0.6 : H * (wide ? 0.24 : 0.33);
        const size0 = Math.round(Math.min(W, H) * (c.size ?? 0.13) * (wide ? 1.2 : 1));
        const size = fit(x, c.text, size0, W * 0.86, 'CelRound', 800);
        textBlock(x, c.text, c.x != null ? W * c.x : W / 2, cy, size, { font: 'CelRound', color: c.color || '#ffffff', stroke: c.stroke || 'rgba(25,20,16,0.85)', sw: c.sw ?? 0.1, shadow: 0.35, scale: EASE.back(k) * (0.98 + 0.02 * Math.sin(t * 3)), alpha: Math.min(1, k * 3) * out, track: 0.0 });
      }
    },
    finish(x, frame) {
      if (PIECE.grain !== false) {
        x.save(); x.globalAlpha = PIECE.grainAmount ?? 0.07; x.globalCompositeOperation = 'overlay';
        const R = RNG('gr', Math.floor(frame / 2)); const ox = -R.i(0, 255), oy = -R.i(0, 255);
        for (let yy = oy; yy < H; yy += 256) for (let xx = ox; xx < W; xx += 256) x.drawImage(grain, xx, yy);
        x.restore();
      }
      if (PIECE.vignette !== false) vignette(x);
    },
    textBlock, fit,
  };
}

// SRT cues from the voice words: phrases up to ~42 characters / 7 words, broken at punctuation
export function srtFromVoice(voice) {
  const cues = []; if (!voice) return '';
  for (const L of voice.lines) {
    let cur = [];
    const flush = () => { if (cur.length) cues.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, text: cur.map((w) => w.w).join(' ') }); cur = []; };
    for (const w of L.words) { const next = [...cur, w].map((q) => q.w).join(' '); if (cur.length && (next.length > 42 || cur.length >= 7)) flush(); cur.push(w); if (/[.!?;:]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 4)) flush(); }
    flush();
  }
  const ts = (s) => { const ms = Math.max(0, Math.round(s * 1000)), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  for (let i = 0; i < cues.length; i++) { const nx = cues[i + 1]; cues[i].end = Math.max(cues[i].t1 + 0.15, cues[i].t0 + 0.6); if (nx) cues[i].end = Math.min(cues[i].end, nx.t0 - 0.02); }
  return cues.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(c.end)}\n${c.text}\n`).join('\n');
}
export { norm };
