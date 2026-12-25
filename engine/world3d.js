// The 3D world behind a "3d" ad. One continuous flight: each scene is a place on the z axis,
// and the camera travels to the next: forward, sideways or upward. What floats there comes from the video's world (worlds3d.js). Everything is a pure function of time.
import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeWorld } from './worlds3d.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const out = k => 1 - Math.pow(1 - clamp(k), 4), io = k => (k = clamp(k), k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2);
const back = k => { k = clamp(k); const c = 1.4; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const GAP = 22, REST = 9;

window.WORLD = async (AD) => {
  const { scenes, brand, W, H, bpm } = AD, B = 60 / bpm, wide = W > H, C = brand.colors;
  const col = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new THREE.Color(v)]));
  const canvas = document.getElementById('world');
  const r = new THREE.WebGLRenderer({ canvas, antialias: !AD.draft, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(window.KF_SCALE || (AD.draft ? .75 : 1)); // drafts are rougher and much quicker
  r.setSize(W, H, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(wide ? 38 : 52, W / H, .1, 80);

  // studio light: soft strips reflected in the glossy surfaces
  const env = new THREE.Scene(); env.background = new THREE.Color(0x0b1212);
  const strip = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  strip('#ffffff', 7, 0, 9, 2, 12, 5); strip('#fff1dc', 6, -9, 2, 4, 2.2, 11); strip('#ffffff', 4, 9, 1, 5, 1.6, 10); strip('#e9ede6', 2.8, 3, -8, 3, 12, 4); strip('#ffffff', .5, 0, 3, 12, 14, 3);
  S.environment = new THREE.PMREMGenerator(r).fromScene(env, .03).texture; S.environmentIntensity = .95;
  const key = new THREE.DirectionalLight('#fff4e4', 1.7); key.position.set(-4, 7, 8); S.add(key);
  S.fog = new THREE.Fog(0, 14, 27);

  const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .24, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, side: 2, ...o });
  const M = { coin: mat(new THREE.Color(C.accent), { metalness: .5, roughness: .3 }), sand: mat(new THREE.Color(C.accent), { metalness: .25, roughness: .34 }),  brand: mat(C.brand), bright: mat(C.bright), dark: mat(C.dark, { roughness: .16 }), light: mat('#f2f5f1', { roughness: .4 }), gold: mat(new THREE.Color(C.accent), { metalness: 1, roughness: .24, clearcoat: .3 }) };

  // real refracting glass: it bends the solid objects behind it
  const glass = (tint = '#ffffff', o = {}) => new THREE.MeshPhysicalMaterial({ color: tint, transmission: 1, thickness: 1.1, ior: 1.34, roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, specularIntensity: 1, envMapIntensity: 1.5, iridescence: .7, iridescenceIOR: 1.25, iridescenceThicknessRange: [120, 420], attenuationColor: new THREE.Color(C.bright), attenuationDistance: 5, ...o });
  r.transmissionResolutionScale = .6;
  // text drawn on a flat card that sits on a 3D object
  function label(w, h, draw) { const px = 320, cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px); const x = cv.getContext('2d'); draw(x, cv.width, cv.height); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); }
  const fitFont = (x, text, fam, wt, size, max) => { do { x.font = `${wt} ${size}px "${fam}"`; size *= .97; } while (x.measureText(text).width > max); return size; };
  // Draw the logo onto a canvas first: an SVG without width and height has no size of its own, so WebGL would show nothing.
  const logoSrc = await fetch(AD.logo).then(r => r.blob()), svgBox = /svg/i.test(logoSrc.type + AD.logo) ? (new DOMParser().parseFromString(await logoSrc.text(), 'image/svg+xml').documentElement) : null;
  const logoImg = await new THREE.ImageLoader().loadAsync(AD.logo), vb0 = svgBox && (svgBox.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  const logoAR = vb0 && vb0.length === 4 && vb0[3] ? vb0[2] / vb0[3] : (logoImg.naturalWidth || 1) / (logoImg.naturalHeight || 1);
  const logoCv = document.createElement('canvas'); logoCv.width = Math.round(logoAR >= 1 ? 1024 : 1024 * logoAR); logoCv.height = Math.round(logoAR >= 1 ? 1024 / logoAR : 1024); logoCv.getContext('2d').drawImage(logoImg, 0, 0, logoCv.width, logoCv.height);
  const logoTex = new THREE.CanvasTexture(logoCv); logoTex.colorSpace = THREE.SRGBColorSpace;
  const logoMesh = (h, solid) => new THREE.Mesh(new THREE.PlaneGeometry(h * logoAR, h), new THREE.MeshBasicMaterial({ map: logoTex, toneMapped: false, ...(solid ? { alphaTest: .5 } : { transparent: true }) }));
  const font3d = scenes.some(q => q.type === 'big3d') ? new Font(new TTFLoader().parse(await (await fetch('fonts/display3d.woff')).arrayBuffer())) : null;
  // Solid 3D letters need outlines the 3D font has. Hindi, ₹ and other joined scripts are drawn by the browser instead and stacked into a solid shape.
  const layered = (text, side) => { const px = 300, cv = document.createElement('canvas'), x = cv.getContext('2d'), f = `${brand.weights?.display || 700} ${px}px "${brand.fonts.display}"`; x.font = f; const w = Math.ceil(x.measureText(text).width) + 40, h = Math.round(px * 1.5); cv.width = w; cv.height = h; x.font = f; x.textBaseline = 'middle'; const paint = c => { x.clearRect(0, 0, w, h); x.fillStyle = c; x.fillText(text, 20, h * .54); const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
    const clone = () => { const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(cv, 0, 0); return o; }, gr = x.createLinearGradient(0, h * .15, 0, h * .85); gr.addColorStop(0, '#' + new THREE.Color(C.accent).lerp(new THREE.Color('#fff'), .62).getHexString()); gr.addColorStop(.55, C.accent); gr.addColorStop(1, '#' + new THREE.Color(C.accent).lerp(new THREE.Color(C.brand), .45).getHexString()); const front = paint(gr); front.image = clone(); const tx = paint('#fff');
    const G = new THREE.Group(), geo = new THREE.PlaneGeometry(w / px, h / px), N = 26; for (let i = 0; i < N; i++) { const top = i === N - 1, m = top ? new THREE.MeshBasicMaterial({ map: front, toneMapped: false, fog: false }) : side.clone(); if (!top) m.map = tx; m.alphaTest = .5; const q = new THREE.Mesh(geo, m); q.position.z = -.17 + i / (N - 1) * .34; G.add(q); } G.userData.box = { min: { x: -w / px / 2, y: -.42 }, max: { x: w / px / 2, y: .42 } }; return G; };
  const disc = R => new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ color: C.light, toneMapped: false, side: 2, fog: false }));
  const orb = (R, m) => new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), m);

  if (brand.metal) { M.gold = mat(brand.metal, { metalness: 1, roughness: .16, clearcoat: .4 }); M.coin = mat(C.brand, { roughness: .2 }); }
  // a word logo made of strokes, rebuilt as rounded solids: circles become rings, lines become rods. Always the complete word.
  const word = async w => { const doc = new DOMParser().parseFromString(await (await fetch(AD.logo)).text(), 'image/svg+xml'), vb = doc.documentElement.getAttribute('viewBox').split(/\s+/).map(Number), k = w / vb[2], G = new THREE.Group(), parts = [], X = x => (x - vb[0] - vb[2] / 2) * k, Y = y => -(y - vb[1] - vb[3] / 2) * k, mats = {}, base = doc.querySelector('g')?.getAttribute('stroke');
    const at = (e, n) => e.getAttribute(n) ?? e.parentNode.getAttribute?.(n), M2 = c => mats[c] ??= mat(c, { roughness: .2, side: 0 });
    doc.querySelectorAll('circle,path').forEach(e => { const st = at(e, 'stroke'), sw = +at(e, 'stroke-width') * k / 2, g = new THREE.Group(); if (e.tagName === 'circle') { const cx = X(+at(e, 'cx')), cy = Y(+at(e, 'cy')), R = +at(e, 'r') * k; g.add(st === 'none' ? new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), M2(at(e, 'fill'))) : new THREE.Mesh(new THREE.TorusGeometry(R, sw, 28, 96), M2(st))); g.position.set(cx, cy, 0); }
      else { const pt = []; at(e, 'd').replace(/([MLVH])\s*([^MLVH]*)/g, (_, c, v) => { const n = v.trim().split(/[\s,]+/).map(Number), q = pt.at(-1); pt.push(c === 'V' ? [q[0], n[0]] : c === 'H' ? [n[0], q[1]] : n); }); const P = pt.map(p => new THREE.Vector3(X(p[0]), Y(p[1]), 0)), mid = P.reduce((a, b) => a.clone().add(b)).multiplyScalar(1 / P.length); for (let i = 1; i < P.length; i++) { const d = P[i].clone().sub(P[i - 1]), c = new THREE.Mesh(new THREE.CapsuleGeometry(sw, d.length(), 16, 32), M2(st)); c.position.copy(P[i]).add(P[i - 1]).multiplyScalar(.5).sub(mid); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); } g.position.copy(mid); }
      g.userData = { special: st !== base && st !== 'none', home: g.position.clone() }; G.add(g); parts.push(g); }); return { G, parts }; };

  // a ribbon: a curved, twisting strip whose width swells like a petal
  function ribbon(pts, width, twist, m, phase = 0) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), N = 200, K = 14, fr = curve.computeFrenetFrames(N), pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), a = phase + twist * u, n = fr.normals[i], b = fr.binormals[i], w = width * Math.pow(Math.sin(Math.PI * clamp(u * .96 + .02)), .75);
      const d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)), up = n.clone().multiplyScalar(-Math.sin(a)).addScaledVector(b, Math.cos(a));
      for (let j = 0; j <= K; j++) { const v = j / K * 2 - 1; const q = p.clone().addScaledVector(d, v * w).addScaledVector(up, (1 - v * v) * w * .32); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j; idx.push(a, a + K + 1, a + 1, a + 1, a + K + 1, a + K + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, m);
  }
  const ring = (R, t, m = M.gold) => new THREE.Mesh(new THREE.TorusGeometry(R, t, 28, 180), m);
  const band = (R, h, m = M.gold) => { const p = [], T = R * .045, n = 8; const corner = (x, y, a) => { for (let k = 0; k <= n; k++) { const q = a + k / n * Math.PI / 2; p.push(new THREE.Vector2(x + Math.cos(q) * .035, y + Math.sin(q) * .035)); } };
    corner(R, h / 2, 0); corner(R - T, h / 2, Math.PI / 2); corner(R - T, -h / 2, Math.PI); corner(R, -h / 2, Math.PI * 1.5); p.push(p[0].clone()); const g = new THREE.LatheGeometry(p, 220); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, m); };

  const D = makeWorld(AD.world || 'ribbons', { M, C: AD.theme === 'light' ? { ...C, lightTheme: true } : C, mat, ribbon, band, seed: AD.seed || 0, objects: AD.objects, finish: AD.finish, amount: AD.amount, arrange: AD.arrange, B });
  function tile(i, label, w, h) {
    const skins = [['dark', 'light', 'accent'], ['bright', 'dark', 'dark'], ['light', 'dark', 'brand'], ['sand', 'dark', 'dark'], ['brand', 'light', 'accent'], ['light', 'dark', 'brand']], [m, ink, num] = skins[i % 6];
    const g = new THREE.Group(); g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, .34, 6, .13), M[m]));
    const px = 300, cv = document.createElement('canvas'); cv.width = w * px; cv.height = h * px; const x = cv.getContext('2d'), f = brand.fonts.ui, words = label.split(' ');
    x.fillStyle = C[num]; x.font = `600 ${h * px * .16}px "${f}"`; x.fillText(String(i + 1).padStart(2, '0'), w * px * .1, h * px * .27);
    x.fillStyle = C[ink]; let fs = h * px * .225; do { fs *= .97; x.font = `600 ${fs}px "${brand.fonts.display}"`; } while (words.some(q => x.measureText(q).width > w * px * .8));
    const two = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words; two.forEach((q, k) => x.fillText(q, w * px * .1, h * px * (.83 - (two.length - 1 - k) * .245)));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); p.position.z = .176; g.add(p); return g;
  }

  // page pixels -> world units on the plane z = 0, seen from the resting camera
  const PX = H / (2 * REST * Math.tan(cam.fov * Math.PI / 360)), wx = x => (x - W / 2) / PX, wy = y => (H / 2 - y) / PX, short = H / W < 1.5, top = wy(0), bot = wy(H), rgt = wx(W);
  const AXIS = AD.travel || 'dive', DIR = { dive: new THREE.Vector3(0, 0, -1), slide: new THREE.Vector3(1, 0, 0), rise: new THREE.Vector3(0, 1, 0) }[AXIS], STEP = { dive: GAP, slide: 13, rise: 17 }[AXIS];
  const groups = [], anim = [];
  for (const [i, s] of scenes.entries()) {
    const g = new THREE.Group(); g.position.copy(DIR).multiplyScalar(i * STEP); S.add(g); groups.push(g); let f = () => {};
    D.tone(s.tone || 'dark', { t0: s.t0, d: s.d, k: scenes.length > 1 ? i / (scenes.length - 1) : 1 }); const bx = s.box || {}, gl = s.finish === 'glass', dark = (s.tone || 'dark') !== 'light', ink = dark ? C.light : C.dark;
    if (s.type === 'orbit') {
      const q0 = bx.slot, cx = wx(q0.x + q0.w / 2), cy = wy(q0.y + q0.h / 2) - (wide ? 0 : .32), core = new THREE.Group(), R = .8; core.position.set(cx, cy, 0); g.add(core);
      const ball = orb(R, gl ? glass('#ffffff', { thickness: 1.6, ior: 1.28 }) : M.light), lg = logoMesh(R * 1.05, !(gl && dark)); lg.position.z = R + .07; core.add(ball, lg); if (AD.noLogo) lg.visible = false; if (gl && dark) { const d = disc(R * .78); d.position.z = -.05; lg.add(d); lg.scale.setScalar(.8); }
      const t1 = ring(1.72, .035), t2 = ring(2.05, .022, M.bright); t1.rotation.x = 1.18; t2.rotation.x = 1.32; const tilt = new THREE.Group(); tilt.rotation.z = -.32; tilt.add(t1, t2); core.add(tilt);
      const blobs = [[-1.9, 1.5, -2.6, .8, 'bright'], [1.9, -1.5, -2.2, .8, 'gold'], [2.1, 1.5, -3.2, .6, 'brand'], [-2.1, -1.5, -3, .75, 'brand']].map(([x, y, z, q, m]) => { const b = orb(q, M[m]); b.position.set(x, y, z); core.add(b); return b; });
      const rb = D.along([[-7, -.8, -3], [-2.5, .7, -2.6], [2.2, -.8, -3], [7, .9, -2.8]], .8, 2.8, M.bright); rb.position.y = (wide ? bot + .2 : bot + 1.1); g.add(rb);
      const n = s.items.length, chips = s.items.map((tx, k) => { const w = 1.5, h = .5, c = new THREE.Group(), m = gl ? glass('#ffffff', { thickness: .5, roughness: .12 }) : M[['light', 'bright', 'sand'][k % 3]]; c.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, .22, 8, .11), m)); const l = label(w, h, (x, W, H) => { if (gl) { x.fillStyle = dark ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.62)'; x.beginPath(); x.roundRect(W * .035, H * .1, W * .93, H * .8, H * .24); x.fill(); } x.fillStyle = gl ? ink : C.dark; fitFont(x, tx, brand.fonts.ui, 600, H * .42, W * .84); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx, W / 2, H * .53); }); l.position.z = .125; c.add(l); g.add(c); return c; });
      f = (t) => { ball.scale.setScalar(back(t / .8)); lg.scale.setScalar(back((t - .1) / .8) * (gl && dark ? .86 : 1)); lg.rotation.y = Math.sin(t * .9) * .3; t1.rotation.z = t * .5; tilt.scale.setScalar(out((t - .15) / .9)); blobs.forEach((b, k) => { b.position.y += Math.sin(t * .8 + k * 2) * .0; b.scale.setScalar(out((t - .1 * k) / 1)); }); rb.position.x = -t * .15;
        chips.forEach((c, k) => { const e = out((t - B * (1 + k * .5) + .25) / .8), a = Math.PI / 2 - k / n * Math.PI * 2 - .18 + t * .09, x = Math.cos(a) * (wide ? 1.7 : 1.06), y = Math.sin(a) * 1.3, z = .35 + Math.sin(t * .9 + k * 2.1) * .28; c.visible = e > .01; c.position.set(cx + x * e, cy + y * e, z * e + .1); c.scale.setScalar(e * lerp(.86, 1.04, (z + .1) / .9)); c.rotation.set(0, x * .16, (1 - e) * 2); }); };
    } else if (s.type === 'steps' && s.style === 'carousel') {
      const q0 = bx.slot, n = s.items.length, h = Math.min(q0.h / PX * .8, 2.7), w = Math.min(h * .84, q0.w / PX * .74), cx = wx(q0.x + q0.w / 2), cy = wy(q0.y + q0.h * .5), RR = Math.max(1.9, w * n / 5.4), hub = new THREE.Group(); hub.position.set(cx, cy, -RR); g.add(hub);
      const skins = AD.theme === 'light' ? [['brand', 'light', 'bright'], ['bright', 'dark', 'dark'], ['dark', 'light', 'bright'], ['light', 'dark', 'brand']] : AD.theme === 'dark' ? [['brand', 'light', 'accent'], ['bright', 'dark', 'dark']] : [['dark', 'light', 'accent'], ['bright', 'dark', 'dark'], ['light', 'dark', 'brand'], ['sand', 'dark', 'dark'], ['brand', 'light', 'accent'], ['light', 'dark', 'brand']], cards = s.items.map((tx, k) => { const [m, a, b] = skins[k % skins.length], c = new THREE.Group(), pv = new THREE.Group(), wd = tx.split(' '); c.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, .26, 6, .12), gl ? glass() : M[m]));
        const l = label(w, h, (x, W, H) => { x.fillStyle = C[gl ? 'accent' : b]; x.font = `600 ${H * .3}px "${brand.fonts.display}"`; x.fillText(String(k + 1).padStart(2, '0'), W * .09, H * .35); x.fillStyle = gl ? ink : C[a]; const two = wd.length > 1 ? [wd[0], wd.slice(1).join(' ')] : wd, big = s.items.flatMap(z => { const q = z.split(' '); return q.length > 1 ? [q[0], q.slice(1).join(' ')] : q; }).sort((p, q) => q.length - p.length)[0]; fitFont(x, big, brand.fonts.display, 600, H * .15, W * .82); two.forEach((q, i) => x.fillText(q, W * .09, H * (.91 - (two.length - 1 - i) * .15))); }); l.position.z = .135; c.add(l); c.position.z = RR; pv.add(c); pv.rotation.y = k / n * Math.PI * 2; hub.add(pv); return { c, l }; });
      const k1 = D.stand(RR + w * .62, .1), rb = D.along([[-7, -.5, -1.4], [-2.6, .8, -2.2], [2, -.7, -1.6], [7, .8, -2]], .85, -2.8, M.bright); k1.rotation.x = 1.42; k1.position.y = -h * .66; hub.add(k1); rb.position.y = wide ? bot - .1 : bot + .75; g.add(rb);
      const gap = window.STEPGAP(s, { d: s.d, B });
      f = (t) => { let a = 0; for (let k = 1; k < n; k++) a += io((t - B * (1 + k * gap) + .3) / .6); const inn = out(t / 1.1); hub.rotation.y = -a / n * Math.PI * 2 + (1 - inn) * 2.6; hub.rotation.x = .07; hub.scale.setScalar(lerp(.5, 1, inn)); k1.rotation.z = t * .5; rb.position.x = Math.sin(t * .3) * .6; rb.rotation.x = t * .08;
        cards.forEach(({ c, l }, k) => { let d = ((k - a) % n + n) % n; d = Math.min(d, n - d); c.scale.setScalar(lerp(1, .82, clamp(d))); l.visible = d < 1.4; }); };
    } else if (s.type === 'chart') {
      const q0 = bx.slot, n = s.bars.length, SW = q0.w / PX, SH = q0.h / PX, base = wy(q0.y + q0.h) + .74, gx = SW / n, w = gx * .64, maxH = SH - 1.22, topv = Math.max(...s.bars.map(b => b[1])), G = new THREE.Group(); G.position.set(wx(q0.x + q0.w / 2), base, 0); g.add(G);
      const floor = new THREE.Mesh(new RoundedBoxGeometry(SW + .1, .12, 1.5, 4, .05), M[dark ? 'dark' : 'light']); floor.position.y = -.07; G.add(floor);
      const bars = s.bars.map(([nm, v], k) => { const hh = Math.max(.18, v / topv * maxH), m = v === topv ? M.coin : gl ? glass() : (AD.theme ? M.bright : M[['bright', 'light', 'brand'][k % 3]]), b = new THREE.Mesh(new RoundedBoxGeometry(w, hh, w, 6, Math.min(.12, hh * .3)), m), pv = new THREE.Group(); b.position.y = hh / 2; pv.add(b); pv.position.x = (k - (n - 1) / 2) * gx; G.add(pv);
        const val = label(gx * 1.12, .42, (x, W, H) => { const tx = (s.prefix || '') + (s.bars.every(b => Number.isInteger(b[1])) ? v : v.toFixed(2)) + (s.suffix || ''); x.fillStyle = ink; x.font = `600 ${H * .56}px "${brand.fonts.display}"`; x.textAlign = 'center'; x.fillText(tx, W / 2, H * .76); }), nam = label(gx, .62, (x, W, H) => { const wd = nm.split(' '), two = wd.length > 1 ? [wd[0], wd.slice(1).join(' ')] : wd, big = [...two].sort((p, q) => q.length - p.length)[0]; x.fillStyle = ink; x.font = `600 ${Math.min(H * .3, W * .15)}px "${brand.fonts.ui}"`; x.textAlign = 'center'; two.forEach((q, i) => x.fillText(q, W / 2, H * (.36 + i * .4))); });
        val.position.set(pv.position.x, 0, w / 2); nam.position.set(pv.position.x, -.52, .8); G.add(val, nam); return { pv, hh, val, nam }; });
      const k1 = D.round(1.5, .24), rb = D.along([[-7, 1, -4], [-2.5, -.6, -4.4], [2.4, 1, -4], [7, -.6, -4.4]], 1, 2.8, M[dark ? 'brand' : 'bright']); k1.position.set(wide ? 5.4 : 2, bot + (wide ? .8 : 1.1), -2.4); rb.position.y = wide ? bot + .1 : bot - .45; g.add(k1, rb);
      f = (t) => { G.rotation.set(.13, lerp(-.75, -.13, out(t / 1.6)) + Math.sin(t * .5) * .05, 0); k1.rotation.set(.8 + t * .3, .5 + t * .4, 0); rb.rotation.x = t * .1; bars.forEach(({ pv, hh, val, nam }, k) => { const e = back((t - B * (2 + k * .5) + .1) / .75), o = clamp((t - B * (2 + k * .5)) / .3); pv.scale.set(1, Math.max(.001, e), 1); pv.visible = e > .002; val.position.y = hh * e + .3; val.material.opacity = nam.material.opacity = o; }); };
    } else if (s.type === 'big3d') {
      const q0 = bx.slot, solid = [...String(s.text)].every(ch => ch === ' ' || font3d.data.glyphs[ch]), tg = !solid ? null : new TextGeometry(String(s.text), { font: font3d, size: 1, depth: .34, curveSegments: 20, bevelEnabled: true, bevelThickness: .07, bevelSize: .035, bevelSegments: 8 }), flat = solid ? null : layered(String(s.text), M.brand); if (tg) tg.computeBoundingBox(); const bb = tg ? tg.boundingBox : flat.userData.box, sc = Math.min(q0.h / PX * .72 / (bb.max.y - bb.min.y), q0.w / PX * .92 / (bb.max.x - bb.min.x)); if (tg) tg.translate(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -.17);
      const cx = wx(q0.x + q0.w / 2), cy = wy(q0.y + q0.h * .52), T = flat || new THREE.Mesh(tg, gl ? glass() : M.coin), P = new THREE.Group(); P.position.set(cx, cy, 0); P.add(T); g.add(P);
      const o1 = D.round(1.7, .13, M.bright), dots = Array.from({ length: 18 }, (_, k) => { const b = D.bit(.07 + rnd(k) * .16, M[['bright', 'gold', 'brand', 'light'][k % 4]], k); g.add(b); return b; }), rb = D.along([[-7, .2, -2.4], [-2.4, -1, -2], [2, .8, -2.6], [7, -.7, -2.2]], .95, 3, M.brand); rb.position.y = wide ? bot + .1 : bot + ((s.sub || '').length > 40 ? 0 : .9); g.add(o1, rb); o1.position.set(cx, cy + .3, -3.4);
      f = (t) => { const e = back((t - .05) / .85), b0 = out((t - B * .5) / 1.4); P.scale.setScalar(Math.max(.001, sc * e)); T.rotation.set(lerp(-1.2, .06, out(t / 1.1)), lerp(-2.6, -.22, out(t / 1.3)) + Math.sin(t * .8) * .16, 0); o1.rotation.set(1.2 + Math.sin(t * .6) * .2, .35 + t * .35, 0); o1.scale.setScalar(out(t / 1)); rb.rotation.x = t * .12;
        dots.forEach((d, k) => { const a = rnd(k + 40) * 6.28 + t * .16, R = lerp(.2, 1.9 + rnd(k + 9) * 1.1, b0); d.position.set(cx + Math.cos(a) * R * .82, cy + .25 + Math.sin(a) * R * .56, -1.2 + rnd(k + 70) * 1.2 - 1); d.visible = t > B * .4; }); };
    } else if (s.type === 'model') {
      const q0 = bx.slot, gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setDRACOLoader(new DRACOLoader().setDecoderConfig({ type: 'js' }).setDecoderPath('lib/')).loadAsync(s.src), P = new THREE.Group(), spin = new THREE.Group(), obj = gltf.scene, bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3()), z = bb.getSize(new THREE.Vector3()), flat = Math.max(z.x, z.z), sc = Math.min(q0.h / PX * .72 / Math.max(z.y, 1e-6), q0.w / PX * .84 / Math.max(flat, 1e-6)) * (s.size || 1);
      obj.position.sub(c); obj.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { if (m.map) m.map.anisotropy = 8; if (m.metalness > .9 && m.roughness > .9 && !m.metalnessMap) m.metalness = .2; } }); spin.add(obj); P.add(spin); P.position.set(wx(q0.x + q0.w / 2), wy(q0.y + q0.h / 2), 0); g.add(P);
      const mix = gltf.animations.length ? new THREE.AnimationMixer(obj) : null; if (mix) gltf.animations.forEach(a => mix.clipAction(a).play());
      const k1 = D.stand(Math.max(flat * sc * .62, .55), .07), rb = D.along([[-7, .4, -3.4], [-2.4, -.9, -3], [2, .8, -3.6], [7, -.6, -3.2]], .9, 3, M[dark ? 'bright' : 'brand']); const low = 1 - clamp(z.y / Math.max(flat, 1e-6) / .3), lean = .14 + low * .62; k1.position.set(P.position.x, P.position.y - z.y * sc * .5 - .42 - low * flat * sc * .34, 0); // flat things lean towards the viewer, so there is something to see
      rb.position.y = wide ? bot + .2 : bot + .75; g.add(k1, rb); const turns = s.turns ?? .6, base = (s.angle || 0) * Math.PI / 180;
      f = (t) => { const e = back(t / .9); P.scale.setScalar(Math.max(.001, sc * e)); spin.rotation.y = base - .5 + (1 - out(t / 1.2)) * -2.4 + t / s.d * turns * Math.PI * 2 * .5; P.rotation.x = lean + Math.sin(t * .8) * .03; k1.rotation.set(Math.PI / 2 - .16, 0, t * .3); k1.scale.setScalar(out((t - .2) / 1)); rb.rotation.x = t * .1; if (mix) mix.setTime(Math.max(0, t)); };
    } else if (s.type === 'media' && s.fit !== 'card') { // the picture covers everything, so nothing is built behind it
    } else if (s.type === 'layers') {
      const q0 = bx.slot, n = s.items.length, cx = wx(q0.x + q0.w / 2), cy = wy(q0.y + q0.h / 2), w = Math.min(q0.w / PX * .68, 2.5), h = w * .74, G = new THREE.Group(); G.position.set(cx, cy - .42, 0); g.add(G);
      const tint = ['#ffffff', C.bright, C.accent], slabs = s.items.map((tx, k) => { const c = new THREE.Group(); c.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, .15, 6, .07), gl ? glass(new THREE.Color(tint[k % 3]).lerp(new THREE.Color('#fff'), .3), { thickness: .7, iridescence: .15, envMapIntensity: .7, clearcoat: .4 }) : M[['light', 'bright', 'sand'][k % 3]])); const l = label(w, h, (x, W, H) => { if (gl && !dark) { x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.roundRect(W * .025, H * .035, W * .95, H * .93, H * .06); x.fill(); } x.fillStyle = gl ? ink : C.dark; fitFont(x, tx, brand.fonts.display, 600, H * .2, W * .84); x.fillText(tx, W * .08, H * .92); x.globalAlpha = .5; for (let i = 0; i < 6; i++) { const v = .16 + rnd(k * 9 + i) * .36; x.fillRect(W * (.08 + i * .145), H * .66 - H * v, W * .1, H * v); } }); l.position.z = .085; c.add(l); G.add(c); return c; });
      const core = orb(.62, M.gold), k1 = D.round(2.3, .2, M.bright), rb = D.along([[-7, 1.2, -2.6], [-2.4, -.5, -2.2], [2.2, 1, -2.8], [7, -.4, -2.4]], .9, 3, M.brand); core.position.set(cx + .9, cy + .4, -1.9); k1.position.set(cx, cy, -2.6); rb.position.y = wide ? bot + .2 : bot + (dark ? 1 : .25); g.add(core, k1, rb);
      f = (t) => { const sp = out((t - B * .8) / 1.1) * (1 - io((t - (s.d - B * 2)) / .8)), tl = lerp(0, 1, out(t / 1.4)); G.rotation.set(-.62 * tl, .34 * tl + Math.sin(t * .5) * .05, .16 * tl); k1.rotation.set(1 + t * .2, .4 + t * .3, 0); core.position.y = cy + .4 + Math.sin(t) * .15; rb.rotation.x = t * .1; slabs.forEach((c, k) => { const e = out((t - B * (.4 + k * .5)) / .8), off = k - (n - 1) / 2; c.visible = e > .01; c.position.set(off * .1 * sp + (1 - e) * 5, -off * .92 * sp, lerp(0, off * -.16, 1) + off * -.35 * sp); c.rotation.z = (1 - e) * 1.2; }); };
    } else if (s.type === 'app') {
      const a = D.along([[-5.4, 2.6, -3.6], [-2.2, 1.2, -3], [1.4, 2.2, -3.8], [3.4, -.6, -3.2], [.6, -2.4, -2.8], [-5.6, -3.4, -3.4]], .85, 4, M.bright), b = D.along([[5.4, 3.4, -4.4], [1.8, 1.8, -3.8], [-1.6, 3, -4.6], [-3.2, -.2, -4], [-.2, -3.4, -3.4], [5.4, -4.2, -3.8]], .7, -4.4, M.dark, 1), k = D.round(1.6, .28), k2 = D.round(.8, .18, M.bright), o = orb(.34, M.gold); if (wide) { a.position.x = 4.4; b.position.x = 4.8; } a.position.y = b.position.y = wide ? 0 : -1.4; k.position.set(wide ? 5 : 1.5, wide ? -2 : -3.1, -1.6); k2.position.set(wide ? -5.6 : -.2, wide ? 2.2 : -3.9, -2.2); o.position.set(-1.5, wide ? -2.6 : -3.2, -.8); g.add(a, b, k, k2, o);
      f = (t) => { a.rotation.y = -.18 + t * .09; b.rotation.y = .16 - t * .07; k.rotation.set(.75 + t * .3, .55 + t * .42, 0); k2.rotation.set(.4 - t * .5, t * .6, 0); o.position.x = -1.5 + Math.sin(t * .7) * .4; };
    } else if (s.type === 'steps') {
      const q0 = bx.slot, n = s.items.length, cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), pad = .16, SW = q0.w / PX, SH = q0.h / PX, w = (SW - pad * (cols - 1)) / cols, h = Math.min((SH - pad * (rows - 1)) / rows, w * .68), gx = w + pad, gy = h + pad, cx = wx(q0.x + q0.w / 2), cy = wy(q0.y) - (rows * gy - pad) / 2;
      const ts = s.items.map((t, k) => { const q = tile(k, t, w, h); g.add(q); return q; }), rb = D.along([[-7, -1.6, -3], [-3, .5, -3.4], [1.5, -1.1, -3], [7, 1.2, -3.4]], .85, 2.6, M.bright), kr = D.round(1.9, .3); rb.position.y = wide ? -3.6 : lerp(bot, wy(q0.y + q0.h), .4); kr.position.set(wide ? -5.4 : 2.1, rb.position.y - .5, -2.6); g.add(rb, kr);
      f = (t) => { rb.position.x = -t * .22; kr.rotation.set(.8 + t * .3, .5 + t * .45, 0); ts.forEach((q, k) => {
        const a = B * (1 + k * window.STEPGAP(s, { d: s.d, B })) - .28, e = out((t - a) / .75), c = k % cols, rw = Math.floor(k / cols), side = c ? 1 : -1, tx = cx + (c - (cols - 1) / 2) * gx, ty = cy + ((rows - 1) / 2 - rw) * gy, land = clamp((t - a - .3) / .5);
        q.visible = t > a; q.position.set(lerp(tx + side * 5, tx, e), lerp(ty - 3, ty, e), lerp(6, 0, e) + Math.sin(land * Math.PI) * .12);
        q.rotation.set(lerp(1.5, 0, e) + .025 * Math.sin(t * 1.1 + k), lerp(side * 2.6, side * -.07, e) + .03 * Math.sin(t * .9 + k), lerp(side * 1.2, 0, e)); }); };
    } else if (s.type === 'counter') {
      const c = bx.count, R = Math.hypot(c.w, c.h) / PX * .5 * 1.24, dial = new THREE.Group(); dial.position.set(wx(c.x + c.w / 2), wy(c.y + c.h * .53), 0); g.add(dial);
      const o = ring(R, .085, M.dark), bead = new THREE.Mesh(new THREE.SphereGeometry(.21, 48, 32), M.gold); dial.add(o, bead);
      const arcs = {}; let cur = null; const b1 = D.round(R * (wide ? 1.5 : 1.75), .24), b2 = D.round(R * (wide ? 1.66 : 1.98), .15, M.bright), rb = D.along([[-6, -1, -3], [-2, .9, -4], [2.4, -.7, -3.2], [6, 1.3, -3.6]], .8, 3, M.bright); b1.position.set(0, .5, -3.6); b2.position.set(0, .75, -4.2); rb.position.y = bot - (wide ? 1.5 : short ? 2 : .25); dial.add(b1, b2); if (!short || wide) g.add(rb);
      f = (t) => { const k = 1 - Math.pow(1 - clamp(t / (B * 2)), 2), a = Math.max(1, Math.round(k * 180)); if (a !== cur) { if (cur) arcs[cur].visible = false; cur = a; const ang = a / 180 * Math.PI * 2; if (!arcs[a]) { arcs[a] = new THREE.Mesh(new THREE.TorusGeometry(R, .12, 24, Math.max(8, a), ang), M.gold); arcs[a].rotation.z = Math.PI / 2 - ang; dial.add(arcs[a]); } arcs[a].visible = true; }
        const q = k * Math.PI * 2; bead.position.set(Math.sin(q) * R, Math.cos(q) * R, 0); b1.rotation.set(.38 + Math.sin(t * .6) * .12, .3 + t * .1, 0); b2.rotation.set(-.3 - t * .08, .42 + Math.sin(t * .5) * .1, 0); rb.rotation.x = t * .15; };
    } else if (s.type === 'approve') {
      // a big switch: it flips on the approve click
      const z = bx.slot && bx.slot.h ? 1 : 0, sw = new THREE.Group(), R = wide ? .8 : .86, LEN = 1.75, body = new THREE.Mesh(new THREE.CapsuleGeometry(R, LEN, 24, 64), mat(C.dark)), knob = new THREE.Mesh(new THREE.SphereGeometry(R * .84, 64, 40), M.gold); if (gl) { body.material = glass('#ffffff', { thickness: 1.4 }); knob.scale.setScalar(.82); } body.rotation.z = Math.PI / 2; body.scale.set(1, 1, .5); knob.position.z = gl ? -.02 : .34; sw.add(body, knob); g.add(sw);
      const cb = wy((bx.note || bx.card).y + (bx.note || bx.card).h); sw.position.set(wide ? wx(W * .27) : .1, wide ? wy(H * .8) : cb - 1.75, .2);
      const rb = D.along([[-6, .4, -2.6], [-2.4, -1.1, -2], [1.6, .9, -2.6], [6, -.8, -2.2]], .95, -2.8, M.brand); rb.position.y = sw.position.y - .7; g.add(rb);
      const c0 = new THREE.Color(C.dark), c1 = new THREE.Color(C.bright);
      f = (t) => { const p = clamp((t - B * 3) / .42), e = back(p), hit = Math.sin(clamp((t - B * 3) / .5) * Math.PI); const inn = out((t - B * .7) / .8); sw.scale.setScalar(lerp(.2, 1, inn) * (1 + hit * .07)); sw.visible = t > B * .7;
        knob.position.x = lerp(-LEN / 2, LEN / 2, e); knob.rotation.z = -e * 2; if (gl) body.material.color.set('#ffffff').lerp(c1, clamp(p * 1.4) * .75); else body.material.color.copy(c0).lerp(c1, clamp(p * 1.4)); sw.rotation.set(-.38 + Math.sin(t) * .04, lerp(.42, -.3, io(p)), .06); rb.rotation.x = t * .12; rb.position.x = Math.sin(t * .5) * .3; };
    } else if (s.type === 'logo' && brand.wordmark) {
      const m = bx.wm, wd = await word(m.w / PX), W0 = new THREE.Group(); W0.position.set(wx(m.x + m.w / 2), wy(m.y + m.h / 2), 0); W0.add(wd.G); g.add(W0); const nrm = wd.parts.filter(p => !p.userData.special);
      const a = D.along([[-6, 1.6, -2.4], [-2.6, .4, -2], [1, 1.5, -2.6], [6, .2, -2.2]], .85, 3, M.bright), b = D.along([[-6, -1.4, -2], [-2, .5, -2.6], [2, -1, -1.8], [6, 1.2, -2.6]], 1, -3, M.brand), k = D.round(1.35, .24); a.position.y = top + (short ? .5 : -.35); b.position.y = bot + (short ? -.75 : .65); k.position.set(rgt * .55, bot + (short ? .4 : 1.05), -1.4); g.add(a, b, k);
      const mc = gl ? new MarchingCubes(56, glass('#ffffff', { thickness: 1.8, ior: 1.3 }), false, false, 60000) : null; if (mc) { mc.isolation = 80; mc.scale.setScalar(1.9); mc.position.set(wide ? rgt * .55 : -.3, bot + 1.45, .1); g.add(mc); }
      f = (t) => { nrm.forEach((p, i) => { const e = out((t - i * .055) / .8), h = p.userData.home; p.position.set(h.x, h.y - (1 - e) * 3.2, (1 - e) * 3); p.rotation.set((1 - e) * 3, (1 - e) * 2.4, 0); p.visible = e > .01; }); wd.parts.filter(p => p.userData.special).forEach(p => { const e = back((t - .72) / .5), h = p.userData.home; p.visible = t > .72; p.scale.setScalar(Math.max(.001, e)); p.position.set(h.x, h.y, (1 - out((t - .72) / .45)) * 2.4); p.rotation.z = (1 - out((t - .72) / .6)) * -1.2; });
        W0.rotation.set(Math.sin(t * .8) * .05, lerp(-.5, 0, out(t / 1.8)) + Math.sin(t * .7) * .1, 0); const s1 = out(t / 1.1); a.position.x = lerp(-5, 0, s1) + t * .1; b.position.x = lerp(5, 0, s1) - t * .1; a.rotation.x = t * .08; b.rotation.x = -t * .08; k.rotation.set(.8 + t * .35, .4 + t * .4, 0);
        if (mc) { mc.reset(); const m = out((t - .1) / 1.2); for (let q = 0; q < 6; q++) mc.addBall(.5 + Math.sin(t * (.55 + q * .11) + q * 1.7) * .27 * m, .5 + Math.cos(t * (.62 + q * .07) + q * 2.3) * .15 * m, .5 + Math.sin(t * .5 + q) * .1, .42 * m + .02, 12); mc.update(); } };
    } else if (s.type === 'logo') {
      const m = bx.mark, cx = wx(m.x + m.w / 2), cy = wy(m.y + m.h / 2), R = m.h / PX * .5 + .3, o = D.halo(R, .16), o2 = D.halo(R * 1.16, .08, M.bright); g.add(o, o2); o.position.set(cx, cy, -.4); o2.position.set(cx, cy, -.6); if (AD.noLogo) { o.visible = o2.visible = false; } if (dark && brand.plate !== false && !AD.noLogo) { const d = disc(R * .95); d.position.z = -.02; o.add(d); }
      const a = D.along([[-6, 2.6, -2.4], [-2.6, .8, -1.6], [1, 1.9, -2.4], [6, .2, -2]], .9, 3, M.bright), b = D.along([[-6, -1.4, -2], [-2, .5, -2.6], [2, -1, -1.8], [6, 1.2, -2.6]], 1, -3, M.brand), k = D.round(1.5, .26); a.position.y = top - (short ? -.5 : .6); b.position.y = bot + (short ? -.75 : 1); if (short) k.scale.setScalar(.6); k.position.set(rgt * (short ? .93 : .62), bot + (short ? .9 : 1.5), -1.2); g.add(a, b, k);
      // liquid: drops of glass that merge and split
      let liq = null; if (gl) { const mc = new MarchingCubes(56, glass('#ffffff', { thickness: 1.8, ior: 1.3 }), false, false, 60000); mc.isolation = 80; const sz = wide ? 1.7 : 2.1; mc.scale.setScalar(sz); mc.position.set(wide ? rgt * .55 : 0, wide ? bot * .45 : bot + 1.75, .2); g.add(mc); if (!wide && !short) k.position.set(1.1, bot + 1, -1.6);
        liq = t => { mc.reset(); for (let q = 0; q < 7; q++) { const m = out((t - .1) / 1.2); mc.addBall(.5 + Math.sin(t * (.55 + q * .11) + q * 1.7) * .27 * m, .5 + Math.cos(t * (.62 + q * .07) + q * 2.3) * .16 * m, .5 + Math.sin(t * .5 + q) * .1, .42 * m + .02, 12); } mc.update(); }; }
      f = (t) => { const e = back(t / .7), e2 = back((t - .1) / .75), s1 = out(t / 1.1); o.scale.setScalar(lerp(.1, 1, e)); o2.scale.setScalar(lerp(.1, 1, e2)); o.rotation.set((1 - e) * 2 + .16 * Math.sin(t * .9), (1 - e) * 2.6 + .22 * Math.cos(t * .8), 0); o2.rotation.set(-(1 - e2) * 2 + .2 * Math.cos(t * .7), .26 * Math.sin(t * .75 + 1), 0);
        a.position.x = lerp(-5, 0, s1) + t * .12; b.position.x = lerp(5, 0, s1) - t * .12; if (liq) liq(t); a.rotation.x = t * .1; b.rotation.x = -t * .1; k.rotation.set(.8 + t * .35, .4 + t * .4, 0); };
    } else {
      const tx = bx.text, c = bx.card, cy = tx && !wide ? wy(tx.y + tx.h) - 2.5 : c ? (bx.note && bx.note.y > c.y + c.h && !wide ? wy(bx.note.y + bx.note.h) - 2.3 : wy(c.y + c.h) - (wide ? 0 : 1.1)) : (wide ? 0 : bot * .55), G = new THREE.Group(); G.position.set(wide ? rgt * .72 : 0, wide ? cy - 1.1 : cy, 0); g.add(G);
      const a = D.along([[-5, 1.4, -3.2], [-2.4, 1.9, -2.2], [.6, .7, -1.4], [2.3, -1, -2], [.2, -2.3, -2.6], [-2.6, -1.6, -2], [-5.4, -3.2, -2.6]], .8, 3.6, M.bright), b = D.along([[5.4, 1.8, -3.4], [3, .2, -2.6], [.4, -.8, -3.2], [-2, .4, -3.8], [-3.6, -1.8, -3], [-.6, -3.4, -2.4], [4.8, -3, -3]], .75, -4, M.dark, 1), k = D.round(1.75, .3); k.position.set(.7, -.5, -1.6); G.add(a, b, k);
      f = (t) => { a.rotation.y = -.16 + t * .1; b.rotation.y = .14 - t * .08; k.rotation.set(.75 + t * .3, .55 + t * .42, 0); };
    }
    if (bx.read) { // loose pieces move below the words, spread over the free part of the frame
      const lo = wy(bx.read.y2) - .25, hi = wy(bx.read.y) + .25, free = lo - bot, L = []; g.updateMatrixWorld(true); const strips = []; g.traverse(o => { if (o.userData.piece) L.push(o); if (o.userData.strip) strips.push(o); });
      L.sort((a, b) => (a.id * 7919 % 101) - (b.id * 7919 % 101)).splice(D.max).forEach(o => { o.visible = false; }); let kept = 0; const only = (AD.world || 'ribbons') !== 'ribbons' && (!AD.objects || D.fixed); if (only) strips.sort((a, b) => new THREE.Box3().setFromObject(a).min.y - new THREE.Box3().setFromObject(b).min.y);
      for (const o of strips) { if (only && kept++) { o.visible = false; continue; } const b = new THREE.Box3().setFromObject(o), k = (REST - (b.min.z + b.max.z) / 2 + g.position.z) / REST, y0 = (b.min.y - g.position.y) / k, y1 = (b.max.y - g.position.y) / k; const up = (y0 + y1) / 2 > hi;  if (only ? false : y1 < lo || y0 > hi) continue; const cap = only ? Math.min(lo, bot + (top - bot) * .38) : lo; if (up) { o.position.y += Math.max(0, hi - y0) * k; continue; } if (y1 > cap) o.position.y += (Math.max(cap, bot + .9) - y1) * k; }
      if (strips.length) { const f0 = f; f = t => { f0(t); for (const o of strips) { o.rotation.x *= .12; if (D.fixed) { o.position.x = 0; o.rotation.y = 0; } } }; }
      for (const o of L) { const v = o.getWorldPosition(new THREE.Vector3()).sub(g.position), k = (REST - v.z) / REST, y = v.y / k, r = o.userData.piece / k; if (y + r < lo || y - r > hi) continue; const h = Math.abs(Math.sin(o.id * 12.9898 + v.x * 78.2)) * 43.7 % 1, to = free > 1 ? Math.min(lo - r * 1.1, bot + .2 + h * free * .85) : bot - .1 + h * .5; o.position.y += (to - y) * k; if (r > free * .45 && !o.parent.userData.big) o.scale.multiplyScalar(Math.max(.4, free * .45 / r)); } }
    anim.push(f);
    if (i < scenes.length - 1) { const q = D.gate(); q.position.copy(DIR).multiplyScalar(i * STEP + STEP * .43); if (AXIS === 'dive') q.position.z = -i * GAP - 8.2; S.add(q); anim.push(null); groups.push(q); q.userData.gate = i; }
  }
  // fine dust in the light
  const nP = 260, pp = new Float32Array(nP * 3); for (let i = 0; i < nP; i++) { pp[i * 3] = (rnd(i) - .5) * 14; pp[i * 3 + 1] = (rnd(i + 999) - .5) * 16; pp[i * 3 + 2] = 6 - rnd(i + 555) * (AXIS === 'dive' ? GAP * scenes.length : 14); const far = rnd(i + 777) * STEP * scenes.length; if (AXIS === 'slide') pp[i * 3] += far; if (AXIS === 'rise') pp[i * 3 + 1] += far; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const dx = dot.getContext('2d'), gr = dx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 64, 64);
  if (D.follow) { S.add(D.follow); D.size(H / 2 / Math.tan(cam.fov * Math.PI / 360) * r.getPixelRatio()); }
  if (D.dust) S.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: C.accent, size: .085, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false })));

  const bgOf = s => ({ dark: col.dark, light: col.light, brand: col.brand, bright: col.bright }[s.tone || 'dark']), DIVE = .7;
  // backdrop: a soft vignette in the scene's colour, kept out of tone mapping so brand colours stay exact
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, g: { value: D.heat ? col.accent.clone().lerp(new THREE.Color('#ff5a1f'), .45) : col.bright }, k: { value: 0 }, a: { value: W / H }, m: { value: new THREE.Vector2(...D.glow) }, w: { value: D.heat ? .5 : .2 }, mode: { value: ['none', 'aurora', 'beams', 'horizon', 'grid', 'spot'].indexOf(AD.backdrop || 'none') }, t: { value: 0 }, h: { value: col.brand }, y: { value: col.accent }, pr: { value: 0 }, sd: { value: (AD.seed || 0) % 97 / 9.7 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 c;uniform vec3 g;uniform float k;uniform float a;uniform vec2 m;uniform float w;uniform float mode;uniform float t;uniform vec3 h;uniform vec3 y;uniform float sd;uniform float pr;
float n1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float blob(vec2 p,vec2 q,float r){float d=length(p-q)/r;return exp(-d*d);}
void main(){vec2 p=(v-m)*vec2(a,1.);float d=length(p);vec3 o;vec2 q=vec2(v.x*a,v.y);float s=t*.22+sd;
if(mode<.5){o=mix(c,mix(c,g,w),k*smoothstep(.62,.0,d));o*=1.-smoothstep(.35,.95,d)*mix(.06,.5,k);}
else{float dk=mix(.75,1.,k);o=c*mix(1.,.8,k);
if(mode<1.5){float A=blob(q,vec2(.12+.16*sin(s*1.1),.2+.09*cos(s*.9)),.34),B=blob(q,vec2(.5+.12*cos(s*.8+1.),.06+.08*sin(s*1.3)),.36),D=blob(q,vec2(.3+.2*sin(s*.7+2.),.42+.06*cos(s*1.1)),.24);o=mix(o,h,A*.62*dk);o=mix(o,g,B*.34*dk);o=mix(o,y,D*.13*dk*(.7+.3*sin(s*2.)));}
else if(mode<2.5){vec2 e=q-vec2(.62,1.12);float an=atan(e.x,-e.y),r=length(e),L=0.;for(int i=0;i<5;i++){float f=float(i);float c0=-.62+f*.2+.05*sin(s*(.6+f*.13)+f*2.);L+=exp(-pow((an-c0)/(.035+.018*f),2.))*(.55+.45*sin(s*1.1+f*1.7));}o=mix(o,mix(g,vec3(1.),.2*k),L*.24*dk*smoothstep(1.45,.15,r));}
else if(mode<3.5){float R=1.15,e=length(q-vec2(a*.5,-R+.15+.17*pr+.01*sin(s)))-R;float rim=exp(-abs(e)*70.),halo=e>0.?exp(-e*6.5):0.;float side=smoothstep(.75,.0,abs(v.x-.5-.12*sin(s*.8)));o=mix(o,h,halo*.8*dk*side);o=mix(o,g,(halo*halo*.5+rim*.75)*side*dk);o=mix(o,mix(vec3(1.),y,.35),rim*rim*.5*side*k);if(e<0.)o=mix(c*mix(.94,.45,k),o,exp(e*60.));}
else if(mode<4.5){vec2 u=q*17.;vec2 gd=abs(fract(u)-.5);float ln=smoothstep(.47,.5,max(gd.x,gd.y));vec2 cell=floor(u);float tw=pow(max(0.,sin(n1(cell)*6.283+s*2.6)),18.);float f=smoothstep(.52,.0,v.y);o=mix(o,g,(ln*.16+tw*.2)*f*dk);o=mix(o,h,blob(q,vec2(a*.5,.0),.42)*.45*dk);}
else{float x=(v.x-.5)*a/(.16+(1.-v.y)*.24);float cone=exp(-x*x*2.2);o=mix(o,mix(g,vec3(1.),.25*k),cone*.1*dk*(.25+.75*v.y));o=mix(o,g,blob(vec2(q.x,q.y*2.6),vec2(a*.5,.42),.3)*.2*dk);}
o+=(n1(floor(gl_FragCoord.xy/1.6))-.5)*mix(.009,.011,k)*(.35+length(o));}gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}` })); sky.frustumCulled = false; sky.renderOrder = -10; S.add(sky);
  function at(t) {
    let i = 0; while (i < scenes.length - 1 && t >= scenes[i + 1].t0) i++;
    let s = i * STEP, push = (t - scenes[i].t0) * .05, pull = 0, roll = 0, mix = 0, a = scenes[i], b = a;
    for (let k = 1; k < scenes.length; k++) { const e = (t - (scenes[k].t0 - DIVE * .55)) / DIVE; if (e > 0 && e < 1) {
      const p0 = (scenes[k].t0 - DIVE * .55 - scenes[k - 1].t0) * .05; s = lerp(k - 1, k, io(e)) * STEP; push = lerp(p0, DIVE * .45 * .05, io(e)); pull = AXIS === 'dive' ? 0 : Math.sin(e * Math.PI) * 1.4; roll = Math.sin(e * Math.PI) * (AXIS === 'dive' ? .22 : .05) * (k % 2 ? 1 : -1); a = scenes[k - 1]; b = scenes[k]; mix = clamp((e - .42) / .14); } }
    sky.material.uniforms.t.value = t; sky.material.uniforms.pr.value = scenes.length > 1 ? (s / STEP) / (scenes.length - 1) : 1; // the light develops from the first scene to the last
     const drift = t * .5; cam.position.set(Math.sin(drift) * .22, Math.cos(drift * .8) * .14, REST - push + pull).addScaledVector(DIR, s); const z = cam.position.z; D.move(t); if (D.follow) { D.follow.position.set(cam.position.x, cam.position.y, cam.position.z - REST); sky.material.uniforms.w.value = D.heat(t); } cam.rotation.set(0, Math.sin(drift) * .018, roll);
    const bg = bgOf(a).clone().lerp(bgOf(b), mix); sky.material.uniforms.c.value.copy(bg); S.fog.color.copy(bg);
    const lum = s => (s.tone || 'dark') === 'light' ? 0 : 1; sky.material.uniforms.k.value = lerp(lum(a), lum(b), mix); S.environmentIntensity = lerp(lum(a) ? .85 : 1.05, lum(b) ? .85 : 1.05, mix);
    const s0 = s; let q = 0; groups.forEach((g, n) => { if (g.userData.gate !== undefined) { const gz = g.position.z; g.visible = (AXIS !== 'dive' || (z > gz - 1 && z < gz + 15.5)) && Math.abs(t - scenes[g.userData.gate + 1].t0) < (AXIS === 'dive' ? DIVE : DIVE * .35); if ((AD.world || 'ribbons') === 'ribbons') g.rotation.z = t; return; }
      const k = q++, s = scenes[k], on = Math.abs(s0 - k * STEP) < STEP * (AXIS === 'dive' ? .75 : .97); g.visible = on; if (on) anim[n](t - s.t0); });
    const beat = 60 / AD.bpm, h = scenes[i], u = t - h.t0; if (h.accent && u > beat * 2 - .05 && u < h.d - .3) { const p = ((u + .05) % beat) / beat, w = .05 / beat; cam.position.z -= .16 * (p < w ? p / w : (1 - (p - w) / (1 - w)) ** 3); } // the camera kicks on the beat
    r.render(S, cam);
  }
  window.addEventListener('hf-seek', e => at(e.detail.time)); at(0);
};
