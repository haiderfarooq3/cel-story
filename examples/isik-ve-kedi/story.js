// Işık ve Kedi (Işık and the Cat): a short Turkish example, fiction. One scene per line; the last line is cut on "Kedi".
const { scenes, split, THREE, core } = CEL;
const { mesh, geo, toon, flat } = core;
const GIRL = { outfit: 'kid', cute: true, skin: 'light', hair: 'brown', hairStyle: 'ponytail', top: '#e4473a', bottom: '#3c5fa8', sleeves: 'long' };
const kitten = (S, o = {}) => S.animal({ plan: 'kitten', coat: 'cat', scale: 1.25, gear: { collar: o.collar ? '#2f7fd0' : null }, ...o });

function pier(S) {
  S.ground('water', { y: -0.45 });
  const w = toon({ color: '#ffffff', map: core.plankTex('pier', '#b07b48', { n: 8, repeat: [1, 5] }) }), d = toon('#6b4a2e');
  S.add(mesh(geo.box(3.2, 0.16, 16), w, { at: [0, -0.08, -4] }));
  for (const x of [-1.6, 1.6]) for (let z = 3; z > -12; z -= 2.4) S.add(mesh(geo.cyl(0.11, 0.12, 1.3, 10), d, { at: [x, -0.1, z] }));
  // a rowing boat
  const b = new THREE.Group(); const hull = mesh(geo.sphere(1, 20, 12), toon('#2f7fd0'), { scale: [0.6, 0.42, 1.5] }); b.add(hull); b.add(mesh(geo.box(0.95, 0.06, 0.25), d, { at: [0, 0.4, 0] }));
  b.position.set(-3.3, -0.3, -3.2); b.rotation.y = 0.5; S.scene.add(b); S.every((t) => { b.position.y = -0.3 + Math.sin(t * 1.5) * 0.05; b.rotation.z = Math.sin(t * 1.2) * 0.05; });
  for (const [x, z, c] of [[-9, -24, '#d98b5a'], [-3.5, -26, '#e6d3a8'], [2.5, -25, '#8fb3a0'], [8.5, -27, '#c9705a']]) S.prop('house', { at: [x, -0.4, z], color: c, roof: '#a8442f' });
}
function bread(S, half) { const g = new THREE.Group(); const m = mesh(geo.capsule(0.05, half ? 0.07 : 0.16, 6, 14), toon('#d9983f')); m.rotation.z = Math.PI / 2; g.add(m); if (half) g.add(mesh(geo.cyl(0.044, 0.044, 0.012, 14), toon('#fbeccb'), { at: [0.07, 0, 0], rot: [0, 0, Math.PI / 2] })); S.scene.add(g); return g; }

scenes.bul = (S) => {
  S.sky({ palette: 'arctic', shadowSize: 6, fog: [14, 60] }); pier(S); S.clouds({ count: 6 });
  const k = S.human({ ...GIRL, at: [-0.55, 0, -2.6], mood: [[0, 'happy'], [S.at('aç'), 'surprised']] });
  k.act('walk', { speed: 1.2 }).move({ from: [-0.7, 0, -3.6], to: [-0.42, 0, 0], t0: 0, t1: S.at('iskelede') }).act('look', { look: 0.5, nod: 0.25, local: true }, 'iskelede');
  const c = kitten(S, { at: [0.5, 0, 0.35], face: -35 }); c.act('sit', { look: -0.2 });
  S.cam.move({ from: { pos: [1.5, 1.3, 4.4], look: [0, 0.6, -1] }, to: { pos: [0.5, 0.95, 2.75], look: [0.02, 0.5, 0.1] } });
  S.callout('IŞIK', { at: 'Işık', until: 'aç' });
};
scenes.ver = (S) => {
  S.sky({ palette: 'arctic', shadowSize: 5, fog: [14, 60] }); pier(S);
  const k = S.human({ ...GIRL, at: [-0.36, 0, -0.05], face: 52, mood: 'happy' }); k.act('kneel', { nod: 0.15 });
  const c = kitten(S, { at: [0.5, 0, 0.22], face: -62 }); c.act('stand', { wag: 0.5 }).act('sniff', {}, 'verdi');
  const e1 = bread(S, true), v = new THREE.Vector3();
  S.every((t) => { S.scene.updateMatrixWorld(); k.rig.J.wrR.getWorldPosition(v); const q = core.smooth((t - S.at('ona')) / 0.7); e1.position.set(core.lerp(v.x + 0.02, 0.13, q), core.lerp(v.y - 0.01, 0.05, q), core.lerp(v.z + 0.05, 0.42, q)); });
  S.cam.push({ look: [0.06, 0.42, 0.1], dir: [0.1, 0.24, 1], from: 3.1, to: 2.6 });
};
scenes.firtina = (S) => {
  S.sky({ palette: 'night', top: '#101a30', bottom: '#3a4d6e', shadowSize: 7, fog: [6, 34], fogColor: '#2c3c58' }); S.ground('grass', { tint: '#41684a' });
  S.scatter((R) => S.tree('pine', { scale: R.r(0.9, 1.6), seed: R.i(0, 99) }), { count: 26, area: [-14, 14, -20, -3] });
  const k = S.human({ ...GIRL, at: [0, 0, 0], mood: 'sad' }); k.act('walk', { speed: 0.9 }).move({ from: [-0.9, 0, -1.2], to: [0, 0, 0.3], t0: 0, t1: S.at('Işık') }).act('shiver', { look: 0.4 }, 'Işık');
  // rain: thin streaks
  const R = core.RNG('rain'), n = 420, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.34, 0.008), flat('#b9cdea', { opacity: 0.6 }), n), sd = Array.from({ length: n }, () => [R.r(-4, 4), R.r(0, 6), R.r(-6, 3), R.r(7, 10)]), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.18)), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  im.frustumCulled = false; S.scene.add(im);
  const fl = new THREE.DirectionalLight('#dfe9ff', 0); fl.position.set(-4, 8, 5); S.scene.add(fl);
  const tf = S.at('fırtına');
  S.every((t) => { sd.forEach((s, i) => { const y = (((s[1] - t * s[3]) % 6) + 6) % 6; M.compose(P.set(s[0] - y * -0.18, y, s[2]), Q, one); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; const a = t - tf; fl.intensity = a > 0 && a < 0.45 ? 3.2 * Math.exp(-a * 7) : 0; });
  S.cam.move({ from: { pos: [1.4, 1.5, 4.4], look: [0, 0.7, 0] }, to: { pos: [0.3, 0.95, 2.5], look: [0, 0.62, 0.3] } }).shake(0.015);
  S.callout('FIRTINA', { at: 'fırtına', until: 'Işık', color: '#cfe0ff' });
};
scenes.goz = (S) => {
  S.sky({ palette: 'night', top: '#0a1222', bottom: '#1c2c48', ambI: 0.6, sunI: 0.25, shadowSize: 5, fog: [4, 16] }); S.ground('grass', { tint: '#22382a' });
  S.scatter((R) => S.tree('pine', { scale: R.r(1, 1.6), seed: R.i(0, 99) }), { count: 16, area: [-7, 7, -10, -2.5] });
  const g = [-1, 1].map((s) => { const e = mesh(geo.sphere(0.062, 18, 14), flat('#d8ff5a'), { cast: false }); const p = mesh(geo.sphere(0.03, 12, 10), flat('#0b0f08'), { at: [0, 0, 0.05], scale: [0.5, 1.5, 0.5], cast: false }); e.add(p); e.position.set(s * 0.11, 0.5, 0); S.scene.add(e); return e; });
  const l = new THREE.PointLight('#c8ff60', 0, 3, 2); l.position.set(0, 0.5, 0.5); S.scene.add(l);
  const ti = S.at('iki');
  S.every((t) => { const k = core.smooth((t - ti) / 0.25), b = t - ti - 0.75, bl = b > 0 && b < 0.18 ? Math.max(0.06, Math.abs(b - 0.09) / 0.09) : 1; g.forEach((e) => { e.visible = k > 0.01; e.scale.set(1, Math.max(0.01, k * bl), 0.6); }); l.intensity = k * 0.8; });
  S.cam.push({ look: [0, 0.5, 0], dir: [0, 0.06, 1], from: 2.7, to: 1.5 });
};
split('goz', 'Kedi', 1, 'ev');
scenes.ev = (S) => {
  S.sky({ palette: 'night', shadowSize: 7, fog: [18, 70] }); S.night({ moonAt: [-32, 62, -150] }); S.ground('grass', { tint: '#4b7a4d' });
  S.prop('house', { at: [0.4, 0, -3.6], lit: true, color: '#c98a5a', roof: '#a8442f' });
  S.scatter((R) => S.tree('round', { scale: R.r(1, 1.6), seed: R.i(0, 99) }), { count: 12, area: [-12, 12, -14, -7] });
  const glow = new THREE.PointLight('#ffd08a', 3, 6, 1.6); glow.position.set(0.3, 1.4, 1.2); S.scene.add(glow);
  const t1 = Math.min(S.dur - 0.9, S.at('götürdü') + 0.1);
  const c = kitten(S, { at: [0.45, 0, 0.6], face: 10, collar: true }); c.act('trot').move({ from: [-1.7, 0, 0.75], to: [0.45, 0, 0.6], t0: 0, t1, face: true }).act('sit', { local: true }, t1);
  S.every((t) => { if (t >= t1) c.root.rotation.y = core.lerp(Math.PI / 2, 0.1, core.smooth((t - t1) / 0.25)); });
  const k = S.human({ ...GIRL, at: [-0.35, 0, 0.1], face: 0, mood: 'happy' }); k.act('run', { speed: 2 }).move({ from: [-2.7, 0, 0.1], to: [-0.35, 0, 0.1], t0: 0, t1 }).act('cheer', { local: true }, t1);
  S.every((t) => { if (t >= t1) k.root.rotation.y = core.lerp(Math.PI / 2, 0.1, core.smooth((t - t1) / 0.25)); });
  S.cam.move({ from: { pos: [0.6, 1.5, 5.4], look: [-0.3, 0.9, 0] }, to: { pos: [0.1, 1.05, 3.5], look: [0.05, 0.75, 0.2] } });
};
