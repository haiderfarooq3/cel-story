// "Life of a sled dog: Togo and the 1925 serum run" — cel-story demo piece.
// Facts: Wikipedia (1925 serum run to Nome; Togo), NPS (Togo), Smithsonian Magazine (Togo, 2025),
// Britannica (Balto), NYC Parks (Balto monument), History.com (the relay that inspired the Iditarod).
const { scenes, split, THREE, core, PROPS } = CEL;
const { mesh, geo, toon, flat, RNG, EASE, clamp, lerp, textTex, canvasTex } = core;

split('hook', 'Kids', 1, 'hook_kids');
split('hook', 'and', 1, 'hook_train');
split('relay', 'at', 1, 'relay_cold');
split('wind', 'If', 1, 'wind_crack');
split('holds', 'Hours', 1, 'holds_drift');
split('fame', 'Balto', 1, 'fame_balto');
split('fame', 'He', 1, 'fame_statue');
split('museum', 'Today', 1, 'museum_case');
split('museum', 'Remember', 1, 'museum_face');

// ---------- cast ----------
const TOGO = { back: '#4f4842', belly: '#d8ccba', mask: '#d8ccba', ears: '#3d3733', tail: '#4f4842', tailTip: '#d8ccba', nose: '#1b1b1d', eye: '#5aa0d8' };
const TEAM_COATS = ['husky', 'husky-red', 'husky-black', 'husky', 'wolf', 'husky-red'];
const togo = (S, o = {}) => S.dog({ coat: 'husky', coatOverride: TOGO, scale: 0.92, gear: { harness: '#c0392b' }, ...o });

// ---------- places ----------
function alaska(S, o = {}) {
  S.sky({ palette: o.palette || 'arctic', fog: o.fog || [22, 110], shadowSize: o.shadow || 8, sunDir: o.sunDir || [0.6, 0.8, 0.35] });
  S.ground(o.ground || 'snow');
  if (o.mountains !== false) S.mountains({ count: 10, color: o.mtn || '#9db0c8', near: 60, far: 110 });
  if (o.trees !== false) S.scatter((R) => S.tree('pine', { snow: true, scale: R.r(0.9, 1.7), seed: R.i(0, 99) }), { count: o.treeCount ?? 40, area: o.treeArea || [-40, 40, -60, 30], clear: o.clear || [0, 0, 6, 200] });
  if (o.clouds !== false && (o.palette || 'arctic') !== 'night') S.clouds({ count: 6 });
  if (o.snow !== false) S.snow({ count: o.snowCount ?? 1500, size: o.flake ?? 0.07, fall: o.fall ?? 1.1, wind: o.wind || [1.4, 0, 0.4], follow: () => S.camera.position.clone().add(new THREE.Vector3(0, 0, -6)) });
}
function nomeStreet(S, o = {}) {
  const lit = o.night !== false;
  const R = RNG('nome', o.seed ?? 1);
  const cols = ['#a5643a', '#7d5a3c', '#8c3b2e', '#5f6f7d', '#b08a52', '#6d4a33'];
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
    const x = side * R.r(5.5, 6.5), z = -i * 6.5 + R.r(-0.5, 0.5) + 8;
    S.prop('house', { at: [x, 0, z], face: side > 0 ? -90 : 90, lit, snow: true, color: R.pick(cols), w: R.r(3.6, 4.6), h: R.r(2.4, 3.2) });
  }
  S.prop('church', { at: [-7, 0, -40], face: 90, lit, snow: true });
  S.prop('sign', { at: [3.2, 0, 4], face: -25, text: 'NOME', bg: '#efe6d2', w: 1.6, h: 0.6, y: 1.7 });
  for (let i = 0; i < 5; i++) S.prop('lamp', { at: [3.6, 0, 2 - i * 9], lit });
}
function rails(S, z0 = -60, z1 = 60, x = 0) {
  const g = new THREE.Group(), steel = toon('#6b6f78'), wood = toon('#5a4030'), len = z1 - z0;
  for (const s of [-0.72, 0.72]) g.add(mesh(geo.box(0.09, 0.12, len), steel, { at: [s, 0.18, (z0 + z1) / 2] }));
  for (let z = z0; z < z1; z += 0.8) g.add(mesh(geo.box(2.1, 0.1, 0.24), wood, { at: [0, 0.06, z] }));
  g.position.x = x; S.scene.add(g); return g;
}
// a dog team: sled + musher + pairs of dogs + a lead dog, all inside one group that moves along +z
function team(S, o = {}) {
  const g = new THREE.Group(); S.scene.add(g);
  const pairs = o.pairs ?? 3, sp = 1.12, R = RNG('team', o.seed ?? 3);
  const sled = PROPS.sled({ cargo: '#d8cdb4' }); g.add(sled);
  const musher = S.human({ outfit: o.outfit || 'parka', at: [0, 0.05, -1.28], beard: o.beard });
  musher.act(o.musherAct || 'mush', { phase: 0.3, shout: o.shout }); g.add(musher.root);
  const dogs = [];
  for (let i = 0; i < pairs; i++) for (const s of [-1, 1]) {
    const d = S.dog({ coat: TEAM_COATS[(i * 2 + (s > 0 ? 1 : 0)) % TEAM_COATS.length], at: [s * 0.32, 0, 2.15 + i * sp], gear: { harness: '#2f5fa8' } });
    d.act(o.dogAct || 'pull', { phase: R.r(0, 6), cadence: o.cadence ?? 2.5 }); g.add(d.root); dogs.push(d);
  }
  const lead = o.lead === 'balto' ? S.dog({ coat: 'husky-black', at: [0, 0, 2.25 + pairs * sp], gear: { harness: '#c0392b' } }) : togo(S, { at: [0, 0, 2.25 + pairs * sp] });
  lead.act(o.dogAct || 'pull', { phase: 1.1, cadence: o.cadence ?? 2.5 }); g.add(lead.root); dogs.push(lead);
  const lineLen = 2.25 + pairs * sp - 1.2;
  g.add(mesh(geo.cyl(0.014, 0.014, lineLen, 6), toon('#3a2a1e'), { at: [0, 0.36, 1.2 + lineLen / 2], rot: [Math.PI / 2, 0, 0] }));
  const T = { group: g, dogs, lead, musher, sled, pos: () => g.position.clone(), root: g };
  if (o.from) {
    const a = new THREE.Vector3(...o.from), b = new THREE.Vector3(...o.to);
    const yaw = Math.atan2(b.x - a.x, b.z - a.z); g.rotation.y = yaw; g.position.copy(a);
    S.every((t) => { g.position.copy(a).lerp(b, clamp(t / (o.over ?? S.dur))); S.focus(g.position); });
  }
  return T;
}
// follow a group with the camera: offset/look in the group's local axes
function follow(S, T, off, look, o = {}) {
  S.cam.fn((t) => {
    const q = T.group.quaternion, p = T.group.position;
    const k = o.to ? EASE.inOut(t / S.dur) : 0;
    const of = new THREE.Vector3(...off); if (o.to) of.lerp(new THREE.Vector3(...o.to), k);
    return { pos: p.clone().add(of.applyQuaternion(q)), look: p.clone().add(new THREE.Vector3(...look).applyQuaternion(q)), fov: o.fov ?? 45 };
  });
  if (o.shake) S.cam.shake(o.shake);
}

// ---------- shots ----------
scenes.hook = (S) => { // January 1925.
  alaska(S, { palette: 'night', fog: [30, 160], trees: false, snowCount: 700, mountains: true, mtn: '#53637e', clouds: false });
  S.night({ aurora: true, moonAt: [50, 60, -160] });
  nomeStreet(S, { night: true });
  S.cam.move({ from: { pos: [0.5, 9, 26], look: [0, 4, -20] }, to: { pos: [0.3, 4.2, 15], look: [0, 3, -20] }, ease: 'out', fov: 50 });
  S.callout('1925', { at: '1925', size: 0.16 });
};
scenes.hook_kids = (S) => { // Kids in Nome, Alaska are catching diphtheria,
  alaska(S, { palette: 'night', fog: [18, 90], trees: false, snowCount: 1100, mtn: '#53637e', clouds: false });
  S.night({ aurora: false, moon: false });
  nomeStreet(S, { night: true });
  const doc = S.human({ outfit: 'doctor1925', skin: 'fair', hair: 'brown', at: [-1.2, 0, 6] });
  doc.act('walk', { speed: 1.3 }).move({ from: [-1.2, 0, 7], to: [0.4, 0, 2.2] });
  const bag = mesh(geo.rbox(0.32, 0.22, 0.14, 0.04), toon('#2a1d16'), { at: [0, -0.15, 0.02] }); doc.rig.J.wrR.add(bag);
  S.cam.fn((t) => { const p = doc.pos(); return { pos: p.clone().add(new THREE.Vector3(2.2, 1.5, 2.8)), look: p.clone().add(new THREE.Vector3(0, 1.2, 0)), fov: 42 }; });
};
scenes.hook_train = (S) => { // and the medicine is at a train station 674 miles away.
  alaska(S, { palette: 'dusk', fog: [25, 120], treeCount: 30, clear: [2, 0, 7, 200], snowCount: 500 });
  rails(S);
  const train = S.prop('train', { at: [0, 0, 0], speed: 0 });
  const puff = S.prop('smoke', { at: [0, 3.05, 2.2], rate: 0.45, rise: 3.5, drift: [0.3, 0, -0.6] });
  S.add(new THREE.Group());
  S.add(mesh(geo.box(3, 0.6, 14), toon('#7a6a5a'), { at: [3.2, 0.3, -2] }));
  S.prop('sign', { at: [3.4, 0.6, 1.8], face: -90, text: 'NENANA', bg: '#f2ead8', w: 2.2, h: 0.7, y: 1.6 });
  const crate = mesh(geo.cyl(0.18, 0.18, 0.5, 14), toon('#d8cdb4'), { at: [2.6, 0.85, 0.6], rot: [0, 0, Math.PI / 2] }); S.add(crate);
  S.cam.move({ from: { pos: [10.5, 2.6, 13], look: [0.8, 1.6, -0.5] }, to: { pos: [9.2, 2.2, 11], look: [1.0, 1.5, -0.5] }, ease: 'out', fov: 40 });
  S.callout('674 MILES', { at: '674', y: 0.2 });
};
scenes.sled = (S) => { // The only way to get it there is by dog sled.
  alaska(S, { palette: 'arctic', treeCount: 46, treeArea: [-35, 35, -70, 70], clear: [0, 0, 5, 500] });
  const T = team(S, { from: [0, 0, -14], to: [0, 0, 6] });
  follow(S, T, [-7.2, 1.9, 1.4], [0, 0.6, 1.8], { fov: 44 });
};
scenes.togo = (S) => { // That's where you come in. You're Togo, a twelve-year-old lead dog.
  alaska(S, { palette: 'arctic', snowCount: 1200, treeCount: 30, clear: [0, 0, 4, 6] });
  const d = togo(S, { at: [0, 0, 0], face: 0 }); d.act('stand', { look: 0.1, wag: 0.25 });
  for (const s of [-1, 1]) { const b = S.dog({ coat: s > 0 ? 'husky-red' : 'husky-black', at: [s * 0.35, 0, -1.25], gear: { harness: '#2f5fa8' } }); b.act('stand', { phase: s * 2 }); }
  S.add(mesh(geo.cyl(0.014, 0.014, 2.5, 6), toon('#3a2a1e'), { at: [0, 0.36, -1.6], rot: [Math.PI / 2, 0, 0] }));
  S.cam.push({ look: [0, 0.72, 0.15], from: 2.8, to: 1.6, dir: [0.35, 0.12, 1], fov: 40 });
  S.callout('AGE 12', { at: 'twelve-year-old', y: 0.2 });
};
scenes.relay = (S) => { // Twenty teams will pass the medicine along in a relay,
  alaska(S, { palette: 'dusk', snowCount: 600, treeCount: 30, clear: [0, 0, 7, 9] });
  S.prop('house', { at: [-1, 0, -6], color: '#6d4a33', lit: true, snow: true });
  const a = S.human({ outfit: 'parka', at: [-0.55, 0, 0], face: 90, beard: 'brown' }), b = S.human({ outfit: 'parka-blue', at: [0.55, 0, 0], face: -90, skin: 'brown', hair: 'black' });
  a.act('hold', { reach: 0.95, bend: 0.55 }); b.act('hold', { reach: 0.85, bend: 0.65 });
  const pkg = mesh(geo.cyl(0.13, 0.13, 0.48, 14), toon('#d8cdb4'), { rot: [0, 0, Math.PI / 2] }); S.add(pkg);
  S.every((t) => { const k = EASE.inOut(clamp((t - 0.6) / 1.4)); pkg.position.set(lerp(-0.12, 0.12, k), 1.12, 0.05); });
  for (const [x, f] of [[-3.2, 90], [3.2, -90]]) S.prop('sled', { at: [x, 0, 0.6], face: f });
  S.cam.move({ from: { pos: [0.9, 1.7, 5.4], look: [0, 1.25, 0] }, to: { pos: [0.6, 1.55, 4.4], look: [0, 1.2, 0] }, fov: 40 });
  S.callout('20 TEAMS', { at: 'Twenty', y: 0.18 });
};
scenes.relay_cold = (S) => { // at fifty below.
  alaska(S, { palette: 'storm', fog: [8, 45], snowCount: 2600, wind: [3.5, 0, 0.6], fall: 2, trees: true, treeCount: 20, mountains: false });
  const m = S.human({ outfit: 'parka', at: [0, 0, 0], face: 0, beard: 'brown' }); m.act('shiver');
  S.cam.set({ pos: [0.2, 1.62, 1.6], look: [0, 1.72, 0], fov: 38 }).shake(0.006);
  S.callout('-50°F', { at: 0.05, size: 0.16, y: 0.2 });
};
scenes.storm = (S) => { // Your team races out into a storm to meet it.
  alaska(S, { palette: 'storm', fog: [6, 42], snowCount: 3200, wind: [4.5, 0, 2.5], fall: 2.4, treeCount: 26, clear: [0, 0, 4, 500], mountains: false });
  const T = team(S, { from: [0, 0, -16], to: [0, 0, 2] });
  follow(S, T, [0.9, 0.55, 8.2], [0, 0.6, 4.5], { fov: 50, shake: 0.03 });
};
scenes.shortcut = (S) => { // Then, to save time, you cut straight across the frozen sea.
  alaska(S, { palette: 'arctic', ground: 'ice', fog: [50, 220], trees: false, snowCount: 400, mtn: '#8a9bb5', sunDir: [0.3, 0.6, 0.6] });
  const T = team(S, { from: [-18, 0, 0], to: [6, 0, 0] });
  S.cam.fn((t) => { const p = T.pos(); return { pos: new THREE.Vector3(p.x - 4, 11 - t * 0.9, 13), look: p.clone().add(new THREE.Vector3(2.5, 0, 0)), fov: 42 }; });
};
scenes.wind = (S) => { // The wind chill hits 85 below.
  alaska(S, { palette: 'storm', ground: 'ice', fog: [10, 60], snowCount: 3000, wind: [-6, 0, -1], fall: 1.2, trees: false, mountains: false });
  const T = team(S, { from: [0, 0, -10], to: [0, 0, 2] });
  follow(S, T, [0.85, 0.78, 7.6], [0, 0.62, 5.6], { fov: 34, shake: 0.02 });
  S.callout('-85°F', { at: '85', size: 0.16, y: 0.2 });
};
scenes.wind_crack = (S) => { // If the ice breaks, you're gone.
  alaska(S, { palette: 'storm', ground: 'ice', fog: [10, 70], snowCount: 2000, wind: [-5, 0, -1], trees: false, mountains: false });
  const water = mesh(geo.plane(1.6, 200), toon({ color: '#163a5c', outline: false }), { cast: false }); water.rotation.x = -Math.PI / 2; water.position.set(2.2, 0.02, 0); S.add(water);
  for (let i = 0; i < 26; i++) { const e = mesh(geo.box(0.25, 0.12, 1.3), toon('#e8f1f8'), { at: [1.35 + (i % 2) * 1.7, 0.03, -40 + i * 3.1] }); e.rotation.y = (i * 0.37) % 0.4; S.add(e); }
  const T = team(S, { from: [0, 0, -12], to: [0, 0, 4], pairs: 2 });
  S.cam.fn((t) => ({ pos: new THREE.Vector3(3.6, 0.45, 2 + t * 0.4), look: new THREE.Vector3(0.6, 0.4, -1.5 + t * 2.5), fov: 48 })).shake(0.025);
};
scenes.holds = (S) => { // It holds.
  alaska(S, { palette: 'arctic', ground: 'ice', fog: [25, 120], treeCount: 30, treeArea: [-30, 30, 8, 40], clear: [0, 0, 3, 9], snowCount: 500 });
  const shore = mesh(geo.box(80, 0.5, 30), toon({ color: '#eef3f8' }), { at: [0, 0.05, 23] }); S.add(shore);
  const T = team(S, { from: [0, 0, -6], to: [0, 0, 6] });
  follow(S, T, [-2.6, 1.8, -4.5], [0, 0.6, 5], { fov: 46 });
};
scenes.holds_drift = (S) => { // Hours later, that ice breaks apart and drifts out to sea.
  S.sky({ palette: 'night', fog: [40, 160], shadowSize: 20, sunDir: [0.3, 1, 0.2] });
  S.night({ aurora: true, moon: true, moonAt: [-40, 50, -150] });
  S.ground('water', { tint: '#1f3f66' });
  const R = RNG('floes'), floes = [];
  for (let i = 0; i < 26; i++) { const w = R.r(3, 7), d = R.r(3, 7), f = mesh(geo.box(w, 0.35, d), toon('#e7eff6'), { at: [R.r(-18, 18), 0.1, R.r(-18, 14)] }); f.rotation.y = R.r(0, 3); S.add(f); floes.push([f, f.position.clone(), R.r(0.3, 0.9), R.r(-0.08, 0.08), f.rotation.y]); }
  S.every((t) => { for (const [f, p0, sp, rot, r0] of floes) { const dir = p0.clone().setY(0).normalize(); f.position.copy(p0).addScaledVector(dir, sp * t * 1.2); f.rotation.y = r0 + rot * t; } });
  S.cam.move({ from: { pos: [0, 16, 18], look: [0, 0, -2] }, to: { pos: [0, 22, 20], look: [0, 0, -3] }, ease: 'inOut', fov: 46 });
};
scenes.miles = (S) => { // In total, you run 261 miles. Farther than any other team.
  S.sky({ palette: 'indoor', fog: false, sunDir: [0.5, 1, 0.6], shadowSize: 4 });
  S.room({ floor: 'wood', wall: '#c9a77c', wainscot: '#6d4a33', window: false, sides: false });
  S.prop('table', { at: [0, 0, 0], w: 2.6, d: 1.7, color: '#6d4a33', top: '#8a5f3a' });
  const tStart = S.at('261'), stops = 20, tall = !S.wide; // the route runs up the board in 9:16, across it in 16:9
  const board = S.prop('board', { at: [0, 0.8, 0], w: tall ? 1.4 : 2.2, d: tall ? 2.2 : 1.4, animated: true, draw: (x, W, H, t) => {
    x.fillStyle = '#eadcbc'; x.fillRect(0, 0, W, H);
    const R = RNG('paper'); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(150,110,60,${R.r(0.03, 0.08)})`; x.beginPath(); x.arc(R.f() * W, R.f() * H, R.r(10, 60), 0, 7); x.fill(); }
    const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60, a = 0.1 + 0.8 * k, b = 0.55 - 0.2 * Math.sin(k * 3.1) + 0.05 * Math.sin(k * 17); pts.push(tall ? [W * b, H * (1 - a)] : [W * a, H * b]); }
    x.setLineDash([14, 12]); x.lineWidth = 7; x.strokeStyle = '#6b5236'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.setLineDash([]);
    for (let i = 0; i <= stops; i++) { const [a, b] = pts[Math.round((i / stops) * 60)]; x.fillStyle = '#6b5236'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); }
    // Togo's stretch (the longest), drawn in red as the voice says it
    const k = clamp((t - tStart + 0.3) / 1.4), i0 = 34, i1 = 34 + Math.round(26 * k);
    x.lineWidth = 14; x.strokeStyle = '#c0392b'; x.lineCap = 'round'; x.beginPath(); for (let i = i0; i <= i1; i++) { const [a, b] = pts[i]; i === i0 ? x.moveTo(a, b) : x.lineTo(a, b); } x.stroke();
    x.fillStyle = '#2a2018'; x.font = '800 44px CelHead, Arial Black'; x.textAlign = 'center';
    x.fillText('NENANA', pts[0][0] + (tall ? 0 : 20), pts[0][1] + (tall ? 70 : 64)); x.fillText('NOME', pts[60][0] - (tall ? 0 : 10), pts[60][1] - 34);
  } });
  S.cam.move({ from: { pos: [0, 3.5, 1.5], look: [0, 0.8, -0.1] }, to: { pos: [0, 3.2, 1.3], look: [0, 0.8, -0.1] }, fov: 44 });
  S.callout('261 MILES', { at: '261', y: 0.16 });
};
scenes.arrive = (S) => { // Five and a half days after leaving the train, the medicine reaches Nome.
  alaska(S, { palette: 'dusk', fog: [20, 120], trees: false, snowCount: 400, sunDir: [-0.6, 0.5, 0.4] });
  nomeStreet(S, { night: false });
  const T = team(S, { from: [0, 0, -22], to: [0, 0, -3], lead: 'balto', outfit: 'parka-blue' });
  const doc = S.human({ outfit: 'doctor1925', skin: 'fair', at: [2.0, 0, 3.2], face: 200 }); doc.act('look', { look: 0.2 });
  for (let i = 0; i < 4; i++) { const h = S.human({ outfit: i % 2 ? 'parka' : 'parka-blue', skin: ['light', 'tan', 'brown', 'fair'][i], at: [-2.6 + (i % 2) * 0.7, 0, 1.5 - i * 1.4], face: 150 }); h.act(i % 2 ? 'wave' : 'idle', { at: 1 + i * 0.3 }); }
  S.cam.move({ from: { pos: [-2.4, 1.5, 7.8], look: [0.3, 0.9, -6] }, to: { pos: [-2.1, 1.4, 6.6], look: [0.3, 0.8, -3] }, fov: 46 });
  S.callout('5½ DAYS', { at: 'Five', y: 0.2 });
};
scenes.fame = (S) => { // But the dog on the last stretch gets the fame.
  alaska(S, { palette: 'arctic', trees: false, snowCount: 300 });
  nomeStreet(S, { night: false, seed: 2 });
  const T = team(S, { lead: 'balto', outfit: 'parka-blue', dogAct: 'stand', musherAct: 'cheer' });
  const R = RNG('crowd');
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 1.4 - 0.2, r = R.r(3.2, 4.2); const h = S.human({ outfit: R.pick(['parka', 'parka-blue', 'doctor1925', 'casual']), skin: R.pick(['light', 'tan', 'brown', 'fair']), hair: R.pick(['black', 'brown', 'blond']), at: [Math.cos(a) * r, 0, 3 + Math.sin(a) * r], face: 0 }); h.root.lookAt(0, 0, 5.6); h.yaw = h.root.rotation.y; h.act(R.f() < 0.6 ? 'cheer' : 'wave', { phase: R.r(0, 5), at: R.r(0, 0.6) }); }
  S.cam.orbit({ center: [0, 0, 5.6], radius: 4.6, height: 1.5, from: 28, to: 48, look: [0, 0.3, -1.6], fov: 46 });
};
scenes.fame_balto = (S) => { // Balto.
  alaska(S, { palette: 'arctic', snowCount: 400, treeCount: 25, clear: [0, 0, 4, 4] });
  const b = S.dog({ coat: 'husky-black', at: [0, 0, 0], face: 10, gear: { harness: '#c0392b' } }); b.act('stand', { pant: true, wag: 0.5 });
  S.cam.push({ look: [0, 0.62, 0.2], from: 1.8, to: 1.35, dir: [0.25, 0.12, 1], fov: 38 });
};
scenes.fame_statue = (S) => { // He gets a statue in New York.
  S.sky({ palette: 'day', fog: [30, 150], shadowSize: 5, sunDir: [0.7, 0.9, 0.5] });
  S.ground('grass'); S.clouds({ count: 8 });
  S.scatter((R) => S.tree('round', { scale: R.r(1.2, 2.0), seed: R.i(0, 99), color: R.pick(['#4f9a3a', '#5aa640', '#3f8a33']) }), { count: 26, area: [-30, 30, -40, 10], clear: [0, 0, 6, 6] });
  S.prop('pedestal', { at: [0, 0, 0], plaque: 'BALTO' });
  const st = S.dog({ coat: 'bronze', scale: 1.35, at: [0, 0.98, -0.05], face: 15, still: true }); st.act('stand', { wag: 0 });
  S.cam.orbit({ center: [0, 0, 0], radius: 3.7, height: 1.6, from: -25, to: 8, look: [0, 1.55, 0], fov: 42 });
};
scenes.museum = (S) => { // You get almost none.
  alaska(S, { palette: 'dusk', snowCount: 800, treeCount: 30, clear: [0, 0, 6, 6] });
  const d = togo(S, { at: [0, 0, 0], face: -30, gear: {} }); d.act('sit');
  S.cam.move({ from: { pos: [2.5, 1.6, 6.5], look: [0, 0.4, 0] }, to: { pos: [2.2, 1.4, 5.4], look: [0, 0.4, 0] }, fov: 40 });
};
scenes.museum_case = (S) => { // Today you stand in a museum in Alaska.
  S.sky({ palette: 'indoor', fog: false, sunDir: [0.3, 1, 0.9], shadowSize: 4 });
  S.room({ floor: 'wood', floorColor: '#9a6a42', wall: '#e3ddd0', wainscot: '#5b6b7a', window: false, lamp: [0, 0], width: 9, depth: 8 });
  S.add(mesh(geo.rbox(1.6, 0.7, 1.0, 0.03), toon('#5a3f2b'), { at: [0, 0.35, 0] }));
  const d = togo(S, { at: [0, 0.7, 0], face: 25, gear: {}, still: true }); d.act('stand', { wag: 0 });
  const glass = toon({ color: '#cfe6f5', opacity: 0.14, outline: false });
  for (const [x, z, w, dd] of [[0, 0.5, 1.6, 0.02], [0, -0.5, 1.6, 0.02], [0.8, 0, 0.02, 1.0], [-0.8, 0, 0.02, 1.0]]) S.add(mesh(geo.box(w, 1.2, dd), glass, { at: [x, 1.3, z], cast: false }));
  const frame = toon('#3a2a1e');
  for (const [x, z] of [[0.8, 0.5], [-0.8, 0.5], [0.8, -0.5], [-0.8, -0.5]]) S.add(mesh(geo.box(0.04, 1.22, 0.04), frame, { at: [x, 1.31, z] }));
  S.add(mesh(geo.box(1.66, 0.05, 1.06), frame, { at: [0, 1.92, 0] }));
  S.prop('sign', { at: [1.25, 0, 0.7], face: -20, text: 'TOGO', bg: '#f4efe2', w: 0.9, h: 0.35, y: 1.0 });
  for (let i = 0; i < 3; i++) S.add(mesh(geo.box(0.9, 0.6, 0.04), toon(['#7a8a6a', '#a06a4a', '#5a6a8a'][i]), { at: [-3 + i * 3, 2.0, -3.9] }));
  S.cam.move({ from: { pos: [2.4, 1.6, 3.8], look: [0, 1.0, 0] }, to: { pos: [1.7, 1.45, 2.6], look: [0, 1.0, 0] }, fov: 42 });
};
scenes.museum_face = (S) => { // Remember your name. Togo.
  alaska(S, { palette: 'night', fog: [25, 140], snowCount: 600, treeCount: 30, clear: [0, 0, 4, 4], mtn: '#53637e', clouds: false });
  S.night({ aurora: true, moonAt: [-30, 40, -140] });
  const d = togo(S, { at: [0, 0, 0], face: 15 }); d.act('stand', { look: 0.05, wag: 0.15 });
  S.cam.push({ look: [0, 0.62, 0.25], from: 1.6, to: 1.15, dir: [0.2, 0.1, 1], fov: 38 });
  S.callout('TOGO', { at: 'Togo', size: 0.17 });
};
