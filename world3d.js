// the invite as one 3D world: a long waving silk wall with a station for every part of the page
// (couple photo, flower clusters, hanging fans, a string of photos, the palace, the bow).
// app.js ties camera poses to scroll positions, like a film; this file only builds and draws.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const S = { gate: 0, hero: 12, letter: 24, date: 34, fans: 46, line: 76, palace: 100, rsvp: 114, maker: 124, end: 136 };

export function world3d(canvas, reduce, { fans, shots }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9a6d4');
  scene.fog = new THREE.Fog('#b9a6d4', 18, 42);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = .3;
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 80);
  const loader = new THREE.TextureLoader();
  const load = (u, cb) => { const t = loader.load(u, cb); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const cut = (m) => new THREE.MeshStandardMaterial({ map: m, transparent: true, alphaTest: .04, roughness: .75, side: THREE.DoubleSide, depthWrite: false });
  const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a46a', metalness: .7, roughness: .35 });

  // silk wall, waving in real depth, the full length of the story
  const X0 = -16, X1 = S.end + 16, SW = X1 - X0, SH = 30, NX = 300, NY = 46;
  const geo = new THREE.PlaneGeometry(SW, SH, NX, NY); geo.translate((X0 + X1) / 2, 0, 0);
  const tex = load('r/silk.jpg'); tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping; tex.repeat.set(SW / 13, 1.6);
  const silk = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: .42, metalness: .05, sheen: .45, sheenRoughness: .4, sheenColor: new THREE.Color('#e9d6ff'), side: THREE.DoubleSide }));
  silk.position.z = -3.2; scene.add(silk);
  const base = geo.attributes.position.array.slice();
  let waveX = -99;
  function wave(t, cx) {           // only the stretch near the camera moves, the rest keeps its last shape
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1];
      if (Math.abs(x - cx) > 26 && Math.abs(x - waveX) > 26) continue;
      p[i + 2] = Math.sin(x * .45 + y * .18 + t * .55) * .38 + Math.sin(y * .32 - x * .12 - t * .42) * .55 + Math.sin(x * 1.1 - y * .5 + t * .9) * .09;
    }
    waveX = cx; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }

  // embroidered sprays in front of and behind every station, for depth as the camera passes
  const corner = load('r/corner.webp'), cornerM = cut(corner), sprays = [];
  const spray = (x, y, z, s, flip, r) => {
    const m = plane(s, s * 1313 / 900, cornerM); m.position.set(x, y, z); m.scale.x = flip ? -1 : 1; m.rotation.z = r; scene.add(m);
    sprays.push({ m, y, ph: x * 1.7 + y });
  };
  spray(-3.6, 2.6, .6, 3.4, false, 0); spray(3.6, 2.6, .6, 3.4, true, 0);
  for (let x = 6, i = 0; x < S.end + 8; x += 5.5, i++) {
    const up = i % 2 === 0, side = i % 3 === 0 ? 1 : -1;
    spray(x, up ? 4.6 : -5.2, i % 2 ? 2.2 : -1.6, 2.8 + (i % 3) * .5, side > 0, up ? .15 * side : Math.PI - .2 * side);
  }
  // flower clusters that are the subject of the letter, date, rsvp and maker stations
  for (const [cx, n] of [[S.letter, 5], [S.date, 4], [S.rsvp, 5], [S.maker, 4]])
    for (let k = 0; k < n; k++) spray(cx - 3 + k * 1.6, 2.8 - (k % 2) * 1.2, -1.8 + (k % 3) * 1.1, 2.6 + (k % 2) * .9, k % 2 === 1, (k - n / 2) * .12);
  const bd = plane(10.5, 10.5 * 603 / 1800, cut(load('r/border.webp'))); bd.position.set(0, -2.9, 1.2); scene.add(bd);

  // the couple, a tall photo hung in a soft frame
  const hero = new THREE.Group(); hero.position.set(S.hero, .2, 0); scene.add(hero);
  const ph = plane(6, 9, new THREE.MeshStandardMaterial({ map: load('r/couple.jpg'), roughness: .6 })); ph.position.z = .075; hero.add(ph);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(6.5, 9.5, .12), new THREE.MeshPhysicalMaterial({ color: '#fbf3f6', roughness: .5, sheen: .6, sheenColor: new THREE.Color('#f6d5df') })); hero.add(fr);
  hero.rotation.y = -.12;

  // the rasmein: one fan per event, each on its own thread, swinging and turning in 3D
  const fanObjs = fans.map((f, i) => {
    const g = new THREE.Group(), h = 4.2, w = h * f.w / f.h, top = 5.2;
    const x = S.fans + i * 5.5, z = i % 2 ? -.6 : .6, y = 1.3 - (i % 2) * .6;
    g.position.set(x, top, z); scene.add(g);
    const thr = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, top - y - h / 2 + .2), gold); thr.position.y = -(top - y - h / 2 + .2) / 2; g.add(thr);
    const fan = plane(w, h, cut(load(f.img))); fan.position.y = -(top - y); g.add(fan);
    return { g, x, y, z, a: 0, v: 0, ph: i * 1.9, fan: true };
  });
  S.fanAt = fanObjs.map((f) => [f.x, f.y, f.z]);

  // a string of photos, pegged and swaying
  const L0 = S.line, L1 = S.line + Math.max(2, shots.length - 1) * 4.2, sag = 1;
  const yAt = (x) => 2.6 - sag * (1 - ((x - L0) / (L1 - L0) * 2 - 1) ** 2);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, k) => { const x = L0 - 2 + (L1 - L0 + 4) * k / 23; return new THREE.Vector3(x, yAt(x), 0); }));
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, .018, 6), gold));
  const polaroid = (src, cap) => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 700; const x = c.getContext('2d');
    x.fillStyle = '#fdf8f4'; x.fillRect(0, 0, 600, 700);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const img = new Image(); img.onload = () => {
      const s = Math.max(560 / img.width, 520 / img.height), w = img.width * s, h = img.height * s;
      x.save(); x.beginPath(); x.rect(20, 20, 560, 520); x.clip(); x.drawImage(img, 20 + (560 - w) / 2, 20 + (520 - h) / 2, w, h); x.restore();
      x.fillStyle = '#4b2c5e'; x.font = '62px Pinyon, cursive'; x.textAlign = 'center'; x.fillText(cap, 300, 630); t.needsUpdate = true;
    };
    document.fonts.load('62px Pinyon').finally(() => { img.src = src; });
    return t;
  };
  const frames = shots.map((s, i) => {
    const x = L0 + i * (L1 - L0) / Math.max(1, shots.length - 1), g = new THREE.Group(); g.position.set(x, yAt(x), 0); scene.add(g);
    const card = plane(2.4, 2.8, new THREE.MeshStandardMaterial({ map: polaroid(s.img, s.cap), roughness: .7, side: THREE.DoubleSide })); card.position.y = -1.5; g.add(card);
    const peg = new THREE.Mesh(new THREE.BoxGeometry(.16, .5, .1), new THREE.MeshStandardMaterial({ color: '#d8b483', roughness: .6 })); peg.position.set(0, -.12, .04); g.add(peg);
    return { g, a: 0, v: 0, ph: i * 2.3 };
  });
  S.lineEnds = [L0, L1];

  // the palace
  const pal = plane(11, 6.2, new THREE.MeshStandardMaterial({ map: load('p/hero.jpg'), roughness: .6 }));
  pal.position.set(S.palace, .3, -.6); pal.rotation.y = .1; scene.add(pal);
  const palF = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.7, .12), fr.material); palF.position.set(S.palace, .3, -.68); palF.rotation.y = .1; scene.add(palF);

  // the bow that closes the invite
  const endBow = plane(4.4, 4.4 * 1346 / 1100, cut(load('r/bow.webp'))); endBow.position.set(S.end, .9, .4); scene.add(endBow);

  // pearls everywhere
  const N = 150, pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20),
    new THREE.MeshPhysicalMaterial({ color: '#f7efe9', roughness: .18, clearcoat: 1, clearcoatRoughness: .1, iridescence: .7, iridescenceIOR: 1.3, sheen: .4, sheenColor: new THREE.Color('#ffd9ec') }), N);
  const pd = [], rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < N; i++) pd.push({ x: -8 + rnd() * (S.end + 16), y: (rnd() < .5 ? -1 : 1) * (2.2 + rnd() * 3.4), z: -2 + rnd() * 4.5, r: .07 + rnd() * .12, ph: rnd() * 6.28 });
  scene.add(pearls);
  const o = new THREE.Object3D();

  scene.add(new THREE.HemisphereLight('#fff6fb', '#6c5488', .55));
  const sun = new THREE.DirectionalLight('#fff1e6', 1.8); sun.position.set(-4, 6, 8); scene.add(sun); scene.add(sun.target);
  const glint = new THREE.PointLight('#ffe9f4', 14, 12, 1.6); scene.add(glint);

  let fall = 0, open = false, W = 1, H = 1;
  const api = {
    S,
    open() { open = true; },
    resize() {
      W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H;
      cam.fov = W / H < .8 ? 55 : 40; cam.updateProjectionMatrix();
    },
    // pose = {p:[x,y,z], l:[x,y,z], sx, sy}; kick = scroll speed, makes the hanging things swing
    frame(t, dt, pose, px, py, kick) {
      const m = reduce ? 0 : 1;
      wave(t * m, pose.p[0]);
      cam.position.set(pose.p[0] + px * .9 * m, pose.p[1] - py * .5 * m, pose.p[2]);
      cam.lookAt(pose.l[0] + px * .2 * m, pose.l[1], pose.l[2]);
      if (pose.sx || pose.sy) cam.setViewOffset(W, H, (pose.sx || 0) * W, (pose.sy || 0) * H, W, H); else cam.clearViewOffset();
      glint.position.set(pose.p[0] + px * 5, pose.p[1] + 1.5 - py * 3, 3.5);
      sun.position.set(pose.p[0] - 4, 6, 8); sun.target.position.set(pose.p[0], 0, 0);
      for (const s of sprays) {
        if (Math.abs(s.m.position.x - pose.p[0]) > 30) continue;
        s.m.position.y = s.y + Math.sin(t * .7 + s.ph) * .06 * m;
        s.m.rotation.y = Math.sin(t * .5 + s.ph) * .14 * m + px * .1 * m;
      }
      for (const f of [...fanObjs, ...frames]) {
        f.v += (-f.a * 9 - f.v * 1.2 + kick * 3 + Math.sin(t * 1.1 + f.ph) * .5 * m) * dt; f.a += f.v * dt;
        f.g.rotation.z = f.a * .25; f.g.rotation.y = (Math.sin(t * .6 + f.ph) * .45 + f.a * .5) * m * (f.fan ? 1 : .4);
      }
      endBow.rotation.y = Math.sin(t * .8) * .25 * m; endBow.position.y = .9 + Math.sin(t * 1.3) * .08 * m;
      hero.rotation.y = -.12 + px * .08 * m;
      if (open) fall = Math.min(1, fall + dt * .8);
      bd.position.y = -2.9 - fall * fall * 4; bd.rotation.x = -fall * .9; bd.material.opacity = 1 - fall; bd.visible = fall < 1;
      for (let i = 0; i < N; i++) {
        const p = pd[i];
        o.position.set(p.x + Math.sin(t * .4 + p.ph) * .15 * m, p.y + Math.sin(t * .8 + p.ph) * .12 * m, p.z);
        o.scale.setScalar(p.r); o.updateMatrix(); pearls.setMatrixAt(i, o.matrix);
      }
      pearls.instanceMatrix.needsUpdate = true;
      renderer.render(scene, cam);
    },
  };
  api.resize(); addEventListener('resize', api.resize);
  return api;
}
