// the 3D backdrop: a waving silk cloth, embroidered sprays at different depths and real pearls,
// seen by a camera that travels down the page with scroll and leans with the pointer / phone tilt
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function world3d(canvas, reduce) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9a6d4');
  scene.fog = new THREE.Fog('#b9a6d4', 16, 34);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = .3;
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 60);
  const load = (u) => { const t = new THREE.TextureLoader().load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // silk: a long cloth the camera slides down, waving in real depth
  const SW = 22, SH = 72, NX = 60, NY = 190;
  const geo = new THREE.PlaneGeometry(SW, SH, NX, NY); geo.translate(0, -SH / 2 + 8, 0);
  const tex = load('r/silk.jpg'); tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping; tex.repeat.set(1.4, 2.6);
  const silk = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: .42, metalness: .05, sheen: .45, sheenRoughness: .4, sheenColor: new THREE.Color('#e9d6ff'), side: THREE.DoubleSide }));
  silk.position.z = -2.2; scene.add(silk);
  const base = geo.attributes.position.array.slice();
  function wave(t) {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], y = base[i + 1];
      p[i + 2] = Math.sin(x * .45 + y * .18 + t * .55) * .38 + Math.sin(y * .32 - t * .42) * .55 + Math.sin(x * 1.1 - y * .5 + t * .9) * .09;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }

  // embroidered sprays: cut-out planes hung at different depths all the way down
  const corner = load('r/corner.webp'), border = load('r/border.webp');
  const mat = (m) => new THREE.MeshStandardMaterial({ map: m, transparent: true, alphaTest: .04, roughness: .8, side: THREE.DoubleSide, depthWrite: false });
  const sprays = [];
  const spray = (x, y, z, s, flip, r) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 1313 / 900), mat(corner));
    m.position.set(x, y, z); m.scale.x = flip ? -1 : 1; m.rotation.z = r; scene.add(m);
    sprays.push({ m, y, ph: x * 3 + y, z });
  };
  spray(-3.6, 2.6, .6, 3.4, false, 0); spray(3.6, 2.6, .6, 3.4, true, 0);
  for (let i = 1; i < 11; i++) {
    const side = i % 2 ? 1 : -1, y = -i * 4.6;
    spray(side * (3.9 + (i % 3) * .3), y, -.4 + (i % 3) * .9, 2.6 + (i % 2) * .6, side > 0, side * .25);
  }
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5 * 603 / 1800), mat(border));
  bd.position.set(0, -2.9, 1.2); scene.add(bd);

  // pearls: real spheres with a nacre sheen, floating at many depths
  const N = 70, pearls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20),
    new THREE.MeshPhysicalMaterial({ color: '#f7efe9', roughness: .18, clearcoat: 1, clearcoatRoughness: .1, iridescence: .7, iridescenceIOR: 1.3, sheen: .4, sheenColor: new THREE.Color('#ffd9ec') }), N);
  const pd = [], rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < N; i++) {
    const side = rnd() < .5 ? -1 : 1;
    pd.push({ x: side * (1.6 + rnd() * 3.6), y: 3 - rnd() * 52, z: -1.4 + rnd() * 3.6, r: .07 + rnd() * .11, ph: rnd() * 6.28 });
  }
  scene.add(pearls);
  const o = new THREE.Object3D();

  scene.add(new THREE.HemisphereLight('#fff6fb', '#6c5488', .55));
  const sun = new THREE.DirectionalLight('#fff1e6', 1.8); sun.position.set(-4, 6, 8); scene.add(sun);
  const glint = new THREE.PointLight('#ffe9f4', 14, 12, 1.6); scene.add(glint);

  let fall = 0, open = false;
  const api = {
    open() { open = true; },
    resize() {
      const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
      cam.fov = w / h < .8 ? 52 : 40; cam.updateProjectionMatrix();
    },
    frame(t, dt, sy, px, py) {
      const m = reduce ? 0 : 1, H = innerHeight;
      if (m || !api.done) { wave(t * m); api.done = true; }
      const cy = -sy / H * 4.2;
      cam.position.set(px * .9 * m, cy + 1 - py * .5 * m, 10 - Math.min(sy / H, 1) * 1.2);
      cam.lookAt(px * .25 * m, cy + .6, 0);
      cam.rotation.z += px * .02 * m;
      glint.position.set(px * 5, cy + 1.5 - py * 3, 3.5);
      for (const s of sprays) {
        s.m.position.y = s.y + Math.sin(t * .7 + s.ph) * .06 * m;
        s.m.rotation.y = Math.sin(t * .5 + s.ph) * .12 * m + px * .1 * m;
      }
      if (open) fall = Math.min(1, fall + dt * .8);
      bd.position.y = -2.9 - fall * fall * 4; bd.rotation.x = -fall * .9; bd.material.opacity = 1 - fall;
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
