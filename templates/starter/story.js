// A starter cel-story piece: three shots, one per voice line. Replace the script, re-run voice, then build your scenes.
// Each SCENES.<line id> builds a fresh 3D set for that line. S.at('word') gives the local time of a spoken word.
const { scenes, split, THREE, core } = CEL;
const { mesh, geo, toon } = core;

// your own models are just primitives in a group: a sheep
function sheep(S, at) {
  const g = new THREE.Group();
  const wool = toon('#f4f1ea'), dark = toon('#2b2622');
  g.add(mesh(geo.ico(0.38, 1), wool, { at: [0, 0.55, 0], scale: [1, 0.85, 1.25] }));
  g.add(mesh(geo.sphere(0.15, 12, 10), dark, { at: [0, 0.65, 0.48], scale: [0.9, 1, 1.2] }));
  for (const [x, z] of [[0.17, 0.25], [-0.17, 0.25], [0.17, -0.25], [-0.17, -0.25]]) g.add(mesh(geo.cyl(0.04, 0.04, 0.36, 8), dark, { at: [x, 0.18, z] }));
  g.position.set(...at); S.scene.add(g); return g;
}

scenes.open = (S) => { // "Meet Juno, a farm dog in the hills."
  S.sky({ palette: 'day', shadowSize: 6 });
  S.ground('grass');
  S.clouds({ count: 7 });
  S.mountains({ count: 8, snow: false, color: '#7f9a6b' });
  S.scatter((R) => S.tree('round', { scale: R.r(1, 1.8), seed: R.i(0, 99) }), { count: 24, area: [-30, 30, -40, -6] });
  const dog = S.dog({ coat: 'golden', at: [0, 0, 0], face: 20 });
  dog.act('stand', { pant: true, wag: 0.5 });
  S.cam.push({ look: [0, 0.6, 0], from: 3.4, to: 2.2, dir: [0.3, 0.25, 1] });
  S.callout('JUNO', { at: 'Juno' });
};

scenes.work = (S) => { // "Every morning she runs the sheep down to the river."
  S.sky({ palette: 'day', shadowSize: 10 });
  S.ground('field');
  S.clouds({ count: 6 });
  S.prop('fence', { at: [0, 0, -4], posts: 10 });
  const flock = [[-5, 0, 0.6], [-4.2, 0, -0.5], [-3.4, 0, 0.3], [-4.6, 0, 1.2], [-3, 0, -1]].map((p) => sheep(S, p));
  S.every((t) => flock.forEach((s, i) => { s.position.x = -5 + (i % 3) * 0.8 + t * 2.4; s.rotation.y = Math.PI / 2; s.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.05; }));
  const dog = S.dog({ coat: 'golden' });
  dog.act('run').move({ from: [-8, 0, 0], to: [8, 0, 0] });
  S.cam.track(dog, { offset: [0, 1.4, 5.5], look: [0, 0.5, 0], fov: 42 });
};

scenes.home = (S) => { // "At night she sleeps by the fire."
  S.sky({ palette: 'night', fog: false, shadowSize: 5 });
  S.night({ moon: true });
  S.ground('dirt');
  S.prop('house', { at: [0, 0, -5], lit: true });
  S.prop('campfire', { at: [1.4, 0, -0.9], scale: 0.7 });
  const dog = S.dog({ coat: 'golden', at: [0, 0, 0], face: 70 });
  dog.act('sleep');
  S.cam.move({ from: { pos: [2.2, 1.5, 4.2], look: [0.5, 0.3, -0.3] }, to: { pos: [1.7, 1.1, 3.3], look: [0.5, 0.25, -0.3] } });
};
