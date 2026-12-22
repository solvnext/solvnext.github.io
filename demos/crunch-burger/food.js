/* All the food on this page is modelled in code. Needs three.js r128 (global THREE). */
window.Food = (() => {
  'use strict';
  const T = THREE, TAU = Math.PI * 2;
  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  function noise(x, y, z) { // value noise, -1 to 1
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z), h = (i, j, k) => hash(X + i, Y + j, Z + k);
    return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v), mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
  }
  const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .15;
  const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .55, metalness: 0, envMapIntensity: 1, ...o });
  const vmat = o => mat(0xffffff, { vertexColors: true, ...o });
  const C = h => new T.Color(h).convertSRGBToLinear();
  const lin = h => C(h);
  /* move every vertex and paint it: fn(v, i) returns a colour */
  function shape(g, fn) {
    const p = g.attributes.position, col = new Float32Array(p.count * 3), v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = fn(v, i); p.setXYZ(i, v.x, v.y, v.z); if (c) c.toArray(col, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); weld(g); return g;
  }
  function weld(g) { // average normals across seams so lathes and spheres have no visible line
    const p = g.attributes.position, n = g.attributes.normal, m = new Map(), q = v => Math.round(v * 500) || 0, k = i => q(p.getX(i)) + ',' + q(p.getY(i)) + ',' + q(p.getZ(i));
    for (let i = 0; i < p.count; i++) { const a = m.get(k(i)) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k(i), a); }
    for (let i = 0; i < p.count; i++) { const a = m.get(k(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  }
  const lathe = (pts, seg = 96) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg);
  /* rounded puck profile */
  const puck = (r, h, round = .5, n = 10) => { const a = [[0, -h / 2]]; for (let i = 3; i > 0; i--) a.push([r * (1 - i * .22), -h / 2]); for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + Math.PI * i / n; a.push([r - h * round / 2 + Math.cos(t) * h * round / 2 + 0, Math.sin(t) * h / 2]); } for (let i = 1; i <= 8; i++) a.push([r * (1 - i / 8) * .97, h / 2]); a[a.length - 1][0] = 0; return a; };
  const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = !m.transparent; o.receiveShadow = true; return o; };
  const pick = (a, b, t, out = new T.Color()) => out.copy(a).lerp(b, cl(t));

  /* ---------- bread ---------- */
  const CR = { top: C('#a94f10'), dark: C('#74300a'), side: C('#d98d33'), cut: C('#efcf92'), toast: C('#b9742c') };
  function seeds(g, n, surf) {
    const im = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), mat(lin('#f7e6bd'), { roughness: .4, clearcoat: .3 }), n), d = new T.Object3D(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    for (let i = 0, k = 0; i < n; i++) {
      let p, nr; const a = i * 2.39996, r = Math.sqrt((i + .5) / n) * .8; p = surf(r + hash(i, 1, 1) * .05, a + hash(i, 2, 2) * .5); nr = p[1]; p = p[0];
      d.position.copy(p); q.setFromUnitVectors(up, nr); d.quaternion.copy(q); d.rotateY(hash(i, 3, 3) * TAU); d.scale.set(.05, .018, .028).multiplyScalar(.85 + hash(i, 4, 4) * .35); d.updateMatrix(); im.setMatrixAt(k++, d.matrix);
    }
    g.add(im);
  }
  function bunTop(opt = {}) {
    const R = 1.12, H = opt.h || .74, g = new T.Group(), pr = [[0, 0], [.5, 0], [.9, .0], [1.02, .02]];
    for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI / 2; pr.push([Math.pow(Math.cos(t), .72) * R, .16 + Math.pow(Math.sin(t), .86) * (H - .16)]); }
    pr[pr.length - 1][0] = 0; pr.splice(4, 0, [1.09, .07]);
    const wob = (x, y, z) => 1 + fbm(x * 1.1 + 3, y * 1.1, z * 1.1) * .035, tmp = new T.Color();
    const geo = shape(lathe(pr, 128), v => { const y0 = v.y, k = wob(v.x, v.y, v.z); v.multiplyScalar(k); const n = fbm(v.x * 3, v.y * 3, v.z * 3); if (y0 < .012) return pick(CR.cut, CR.toast, .25 + n * .5, tmp).clone(); const t = (y0 - .05) / (H - .05); return pick(CR.side, CR.top, t * 2.1 + n * .3, tmp).lerp(CR.dark, cl((t - .55) * .9 + n * .25)).clone(); });
    g.add(mesh(geo, vmat({ roughness: .5, clearcoat: .4, clearcoatRoughness: .42 })));
    if (!opt.plain) seeds(g, 120, (r, a) => { const rr = r * R, t = Math.acos(Math.pow(cl(rr / R), 1 / .72)), y = .16 + Math.pow(Math.sin(t), .86) * (H - .16), p = new T.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr), n = new T.Vector3(p.x * .75, .75, p.z * .75).normalize(); p.multiplyScalar(wob(p.x, p.y, p.z)); return [p, n]; });
    g.userData.h = H; return g;
  }
  function bunBottom() {
    const H = .34, tmp = new T.Color(), g = new T.Group();
    const geo = shape(lathe([[0, 0], [.6, 0], [.95, .01], [1.05, .06], [1.1, .15], [1.1, .24], [1.06, .32], [1.0, H], [.8, H], [.5, H], [.25, H], [0, H]], 128), v => { const n = fbm(v.x * 3, v.y * 3 + 9, v.z * 3), y0 = v.y; v.multiplyScalar(1 + n * .02); return y0 > .325 ? pick(CR.cut, CR.toast, .3 + n * .7, tmp).clone() : pick(CR.top, CR.side, y0 * 3.4 + n * .3, tmp).clone(); });
    g.add(mesh(geo, vmat({ roughness: .45, clearcoat: .3, clearcoatRoughness: .5 }))); g.userData.h = H; return g;
  }
  /* ---------- fillings ---------- */
  function patty(seed = 1) {
    const H = .21, a = C('#1d0a05'), b = C('#5a2712'), c = C('#8d4a22'), tmp = new T.Color(), g = new T.Group();
    const geo = shape(lathe(puck(1.13, H, .9, 12).flatMap((p, i, A) => i && Math.abs(p[0] - A[i - 1][0]) > .1 ? [[(p[0] + A[i - 1][0]) / 2, (p[1] + A[i - 1][1]) / 2], p] : [p]), 200), v => {
      const r = Math.hypot(v.x, v.z), an = Math.atan2(v.z, v.x), e = cl((r - .85) / .28), n = fbm(v.x * 5 + seed * 7, v.y * 5, v.z * 5), n2 = noise(v.x * 13, v.y * 13 + seed, v.z * 13), n3 = noise(v.x * 27, v.y * 27 + seed, v.z * 27), lace = noise(Math.cos(an) * 5 + seed, Math.sin(an) * 5, seed) * .07 + noise(Math.cos(an) * 14, Math.sin(an) * 14, seed) * .035;
      const k = 1 + e * (lace + n * .06); v.x *= k; v.z *= k; v.y += n * .035 + n2 * .026 + n3 * .014; { const q = 1 + e * (n2 * .035 + n3 * .02); v.x *= q; v.z *= q; } v.y -= e * e * .04;
      return pick(a, b, .5 + n * .9 + n2 * .6 + n3 * .3, tmp).lerp(c, cl(n3 * .7 + n2 * .3)).clone();
    });
    g.add(mesh(geo, vmat({ roughness: .62, clearcoat: .28, clearcoatRoughness: .35 }))); g.userData.h = H; return g;
  }
  function chicken(seed = 3, hot) {
    const H = .36, a = C(hot ? '#8f2606' : '#9c4c08'), b = C(hot ? '#d9500f' : '#dd8a1f'), c = C(hot ? '#551203' : '#5f2a04'), tmp = new T.Color(), g = new T.Group();
    const geo = shape(lathe(puck(1.12, H, .85, 22).flatMap((p, i, A) => i && Math.abs(p[0] - A[i - 1][0]) > .08 ? [1, 2, 3].map(j => [mix(A[i - 1][0], p[0], j / 3), mix(A[i - 1][1], p[1], j / 3)]) : [p]), 240), v => {
      const an = Math.atan2(v.z, v.x), n = fbm(v.x * 3.4 + seed, v.y * 3.4, v.z * 3.4), f = Math.abs(noise(v.x * 9, v.y * 9 + seed, v.z * 9)), f2 = noise(v.x * 21, v.y * 21, v.z * 21), k = 1 + noise(Math.cos(an) * 2 + seed, Math.sin(an) * 2, 0) * .08 + (f - .3) * .1 + f2 * .02;
      v.x *= k; v.z *= k; v.y = v.y * (1 + n * .3) + (f - .3) * .11 * Math.sign(v.y || 1) + f2 * .025;
      return pick(a, b, .35 + f * 1.3 + n * .4, tmp).lerp(c, cl(-f2 * .5 + .12 - f)).clone();
    });
    g.add(mesh(geo, vmat({ roughness: .55, clearcoat: .3, clearcoatRoughness: .45 }))); g.userData.h = H; return g;
  }
  function cheese(rot = .3, color = '#f59400') {
    const S = 1.92, N = 44, g = new T.Group(), geo = new T.BoxGeometry(S, .045, S, N, 1, N), c1 = C(color), c2 = C('#ffae22'), tmp = new T.Color();
    shape(geo, v => { const r = Math.hypot(v.x, v.z), o = Math.max(0, r - .98), an = Math.atan2(v.z, v.x); v.y -= Math.pow(o, 1.25) * 1.15 + fbm(v.x * 2, 1, v.z * 2) * .012; const pull = 1 - o * .38; v.x *= pull; v.z *= pull; v.y -= o * .1 * noise(Math.cos(an) * 3, Math.sin(an) * 3, 2); return pick(c1, c2, o * 1.1, tmp).clone(); });
    const m = mesh(geo, vmat({ roughness: .62, clearcoat: .18, clearcoatRoughness: .3, envMapIntensity: .55 })); m.rotation.y = rot; g.add(m); g.userData.h = .045; return g;
  }
  function lettuce(seed = 1) {
    const g = new T.Group(), a = C('#b6d95c'), b = C('#4b9a14'), c = C('#1f640a'), tmp = new T.Color(), SR = 14, SA = 260;
    const geo = new T.RingGeometry(.02, 1.3, SA, SR); geo.rotateX(-Math.PI / 2);
    shape(geo, v => { const r = Math.hypot(v.x, v.z), an = Math.atan2(v.z, v.x), e = cl((r - .7) / .6), n = noise(Math.cos(an) * 3 + seed, Math.sin(an) * 3, r * 2); const w = Math.sin(an * 15 + n * 3 + seed) * .075 + Math.sin(an * 29 + n * 5) * .05; v.y = e * e * (w * 1.25 + n * .06 - .02) + fbm(v.x * 4, seed, v.z * 4) * .02; const k = 1 + e * noise(Math.cos(an) * 7, Math.sin(an) * 7, seed) * .07; v.x *= k; v.z *= k; return pick(a, b, e * 1.5 + n * .25, tmp).lerp(c, cl(e * .9 - .45 + w * 3)).clone(); });
    g.add(mesh(geo, vmat({ side: T.DoubleSide, roughness: .6, clearcoat: .2, clearcoatRoughness: .3, envMapIntensity: .65 }))); g.userData.h = .07; return g;
  }
  function canvasTex(draw, s = 256) { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  let texTom, texPick;
  const tomTex = () => texTom ||= canvasTex((x, s) => { const c = s / 2; x.fillStyle = '#d8301a'; x.fillRect(0, 0, s, s); x.fillStyle = '#ee6a4c'; x.beginPath(); x.arc(c, c, s * .44, 0, 7); x.fill(); for (let i = 0; i < 7; i++) { x.save(); x.translate(c, c); x.rotate(i / 7 * TAU); x.fillStyle = '#c4240f'; x.beginPath(); x.ellipse(s * .26, 0, s * .125, s * .085, 0, 0, 7); x.fill(); x.fillStyle = '#f3cf7a'; for (let j = 0; j < 7; j++) { x.beginPath(); x.ellipse(s * (.2 + hash(i, j, 1) * .13), s * (hash(i, j, 2) - .5) * .11, s * .016, s * .008, hash(i, j, 3) * 3, 0, 7); x.fill(); } x.restore(); } });
  const pickTex = () => texPick ||= canvasTex((x, s) => { const c = s / 2; x.fillStyle = '#7d9a2a'; x.fillRect(0, 0, s, s); const g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, '#c9d678'); g.addColorStop(.7, '#a9bf4c'); g.addColorStop(.92, '#5e7d1c'); x.fillStyle = g; x.fillRect(0, 0, s, s); x.fillStyle = '#e6eab0'; for (let i = 0; i < 26; i++) { const a = hash(i, 5, 5) * TAU, r = s * (.08 + hash(i, 6, 6) * .2); x.beginPath(); x.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, s * .024, s * .01, a, 0, 7); x.fill(); } });
  const slices = (n, r, h, rad, tex, side, seed, crinkle) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const geo = new T.CylinderGeometry(r, r, h, crinkle ? 72 : 40, 1); if (crinkle) { const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), q = Math.hypot(p.getX(j), p.getZ(j)); if (q > .01) { const k = 1 + Math.sin(a * 18) * .035; p.setX(j, p.getX(j) * k); p.setZ(j, p.getZ(j) * k); } } geo.computeVertexNormals(); } const cap = mat(0xffffff, { map: tex(), roughness: .5, clearcoat: .35, clearcoatRoughness: .2, envMapIntensity: .6 }), m = mesh(geo, [mat(lin(side), { roughness: .25, clearcoat: .9, clearcoatRoughness: .1 }), cap, cap]), a = i / n * TAU + seed; m.position.set(Math.cos(a) * rad, i % 2 * .012, Math.sin(a) * rad); m.rotation.set((hash(i, seed, 1) - .5) * .09, hash(i, seed, 2) * 6, (hash(i, seed, 3) - .5) * .09); g.add(m); } g.userData.h = h + .015; return g; };
  const tomato = () => slices(3, .56, .1, .52, tomTex, '#c9200c', .5);
  const pickles = () => slices(6, .27, .06, .68, pickTex, '#4f6f17', .2, 1);
  function onion() { const g = new T.Group(); [[.42, .1, .3], [.36, -.45, -.2], [.4, .5, -.35], [.3, -.1, -.6], [.26, .15, .1], [.33, -.5, .45]].forEach(([r, x, z], i) => { const m = mesh(new T.TorusGeometry(r, .036, 10, 48), mat(lin(i % 2 ? '#c98fc4' : '#f3e3ef'), { roughness: .25, clearcoat: .7, transparent: true, opacity: .94 })); m.rotation.x = Math.PI / 2 + (hash(i, 1, 9) - .5) * .12; m.position.set(x, i % 3 * .025, z); m.scale.z = 1.1; g.add(m); }); g.userData.h = .09; return g; }
  function sauce(color = '#ee9a5c', drip = 1) { const g = new T.Group(), geo = shape(lathe(puck(.98, .09, 1, 10), 140), v => { const an = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z), e = cl((r - .6) / .4), n = noise(Math.cos(an) * 2.4, Math.sin(an) * 2.4, 4); const k = 1 + e * (n * .17 + .05) * drip; v.x *= k; v.z *= k; v.y -= e * Math.max(0, n) * .22 * drip; v.y += fbm(v.x * 2, 0, v.z * 2) * .03; return null; }); g.add(mesh(geo, mat(lin(color), { roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }))); g.userData.h = .05; return g; }
  function mushrooms() { const g = new T.Group(); for (let i = 0; i < 12; i++) { const s = new T.Shape(); s.moveTo(-.2, 0); s.bezierCurveTo(-.22, .2, .22, .2, .2, 0); s.lineTo(.06, -.02); s.lineTo(.07, -.17); s.lineTo(-.07, -.17); s.lineTo(-.06, -.02); const m = mesh(new T.ExtrudeGeometry(s, { depth: .04, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), mat(lin(i % 3 ? '#a9743f' : '#c39562'), { roughness: .35, clearcoat: .6 })), a = i / 12 * TAU, r = .35 + (i % 2) * .5; m.position.set(Math.cos(a) * r, .04 + i % 3 * .03, Math.sin(a) * r); m.rotation.set(-Math.PI / 2 + (hash(i, 1, 1) - .5) * .5, 0, hash(i, 2, 2) * 6); m.scale.setScalar(1.25); g.add(m); } g.userData.h = .12; return g; }
  function jalapeno() { return slices(8, .17, .05, .74, () => jt ||= canvasTex((x, s) => { x.fillStyle = '#3f8a1c'; x.fillRect(0, 0, s, s); x.fillStyle = '#b9d98a'; x.beginPath(); x.arc(s / 2, s / 2, s * .4, 0, 7); x.fill(); x.fillStyle = '#e8efb8'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; x.beginPath(); x.arc(s / 2 + Math.cos(a) * s * .19, s / 2 + Math.sin(a) * s * .19, s * .035, 0, 7); x.fill(); } }), '#2f7412', .9); }
  let jt;

  /* stack parts bottom to top; returns group with .userData.parts */
  function stack(list) {
    const g = new T.Group(); let y = 0; const parts = [];
    for (const [name, o, pad = 0] of list) { o.position.y = name === 'patty' || name === 'chicken' ? y + o.userData.h / 2 : y; if (name === 'tomato' || name === 'pickles' || name === 'jalapeno' || name === 'sauce') o.position.y = y + o.userData.h / 2; o.userData.y = o.position.y; o.userData.name = name; y += o.userData.h + pad; g.add(o); parts.push(o); }
    g.userData.parts = parts; g.userData.h = y; return g;
  }
  const BURGERS = {
    crunch: () => stack([['bottom', bunBottom()], ['sauce', sauce()], ['lettuce', lettuce(2), .03], ['tomato', tomato()], ['patty', patty(1), .01], ['cheese', cheese(.35)], ['patty', patty(5), .01], ['cheese', cheese(1.05)], ['pickles', pickles(), .02], ['onion', onion()], ['top', bunTop()]]),
    classic: () => stack([['bottom', bunBottom()], ['lettuce', lettuce(3), .03], ['tomato', tomato()], ['patty', patty(3), .01], ['cheese', cheese(.5)], ['pickles', pickles(), .02], ['sauce', sauce('#d2321a', .7)], ['top', bunTop()]]),
    chicken: () => stack([['bottom', bunBottom()], ['sauce', sauce('#f4e3bb', .8)], ['lettuce', lettuce(5), .04], ['chicken', chicken(3), .04], ['pickles', pickles(), .02], ['sauce', sauce('#f4e3bb', 1)], ['top', bunTop()]]),
    fire: () => stack([['bottom', bunBottom()], ['lettuce', lettuce(7), .04], ['chicken', chicken(8, 1), .04], ['cheese', cheese(.7)], ['jalapeno', jalapeno(), .02], ['sauce', sauce('#c8260b', 1.2)], ['top', bunTop()]]),
    mushroom: () => stack([['bottom', bunBottom()], ['onion', onion()], ['patty', patty(9), .01], ['cheese', cheese(.2, '#f3dc9c')], ['mushrooms', mushrooms(), .02], ['sauce', sauce('#f1dcae', 1.1)], ['top', bunTop({ plain: 1 })]]),
    little: () => { const b = stack([['bottom', bunBottom()], ['patty', patty(2), .01], ['cheese', cheese(.35)], ['sauce', sauce('#d2321a', .6)], ['top', bunTop({ h: .66 })]]); b.scale.setScalar(.84); return b; }
  };

  /* ---------- sides, drinks, dessert ---------- */
  const RED = '#c61f10', BUT = '#ffd98a';
  function logoTex(w = 512, h = 512, size = 110, text = 'Crunch') { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = RED; x.fillRect(0, 0, w, h); x.fillStyle = BUT; x.font = `${size}px Shrikhand, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(w / 2, h * .5); x.rotate(-.1); x.fillText(text, 0, 0); x.restore(); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
  function fryStick(L, i, dark) { const g = new T.BoxGeometry(.13, L, .13, 2, 10, 2), a = C(dark ? '#cf6410' : '#eb9f20'), b = C(dark ? '#8a3706' : '#b25d0c'), tmp = new T.Color(), bend = (hash(i, 7, 7) - .5) * .22; shape(g, v => { const t = v.y / L; v.x += bend * (t * t * 4 - .5) * .5; const n = noise(v.x * 6 + i, v.y * 4, v.z * 6); return pick(a, b, (Math.abs(t) > .46 ? .8 : 0) + n * .5, tmp).clone(); }); return mesh(g, vmat({ roughness: .5, clearcoat: .3 })); }
  function fries(masala) {
    const g = new T.Group(), m1 = mat(0xffffff, { map: logoTex(), roughness: .45, clearcoat: .35, side: T.DoubleSide }), m2 = mat(lin('#a3180c'), { side: T.DoubleSide, roughness: .5 });
    const card = (top, dip, wide, z, m) => { const q = new T.PlaneGeometry(1, 1, 30, 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, h = top - dip * (1 - u * u), y = t * h, x = u * mix(.55, wide, y / top); p.setXYZ(i, x, y, z * (1 - u * u * .8)); q.attributes.uv.setXY(i, u / 2 + .5, y / top); } q.computeVertexNormals(); g.add(mesh(q, m)); };
    card(1.35, .3, .82, .42, m1); card(1.75, -.18, .86, -.42, m2);
    for (let i = 0; i < 46; i++) { const L = 1.3 + hash(i, 1, 1) * .4, f = fryStick(L, i, masala), u = (i % 12 + hash(i, 2, 2)) / 12 * 2 - 1, bx = u * .4, tx = u * .86 + (hash(i, 6, 6) - .5) * .12, z = (Math.floor(i / 12) - 1.5) * .1, tilt = Math.atan2(tx - bx, L); f.position.set((bx + tx) / 2, .62 + L / 2 - Math.abs(u) * .16 + hash(i, 3, 3) * .12, z); f.rotation.set(0, hash(i, 8, 8) * .5, -tilt, 'ZYX'); g.add(f); }
    if (masala) { const im = new T.InstancedMesh(new T.SphereGeometry(.011, 6, 5), mat(lin('#7d1204')), 260), d = new T.Object3D(); for (let i = 0; i < 260; i++) { d.position.set((hash(i, 1, 3) - .5) * 1.6, 1.4 + hash(i, 2, 3) * .6, .2 + hash(i, 3, 3) * .06); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } g.add(im); }
    g.userData.h = 2.2; return g;
  }
  function tenders() { const g = new T.Group(); [[-.55, .25, .2, .3], [.5, .25, .3, -.4], [-.05, .27, -.4, 1.3], [0, .68, .1, .1], [.1, .95, -.15, .9]].forEach(([x, y, z, r], k) => { const geo = new T.SphereGeometry(1, 90, 60), a = C('#9c4c08'), b = C('#dd8a1f'), c = C('#5f2a04'), tmp = new T.Color(); shape(geo, v => { v.set(v.x * .78, v.y * .25, v.z * .32); const f = Math.abs(noise(v.x * 9 + k * 5, v.y * 9, v.z * 9)), n = fbm(v.x * 4 + k, v.y * 4, v.z * 4), f2 = noise(v.x * 24, v.y * 24, v.z * 24); v.multiplyScalar(1 + (f - .3) * .16 + n * .15 + f2 * .04); return pick(a, b, .3 + f * 1.4 + n * .4, tmp).lerp(c, cl(-f2 * .6 + .1 - f)).clone(); }); const m = mesh(geo, vmat({ roughness: .55, clearcoat: .3, clearcoatRoughness: .45 })); m.position.set(x, y, z); m.rotation.set(0, r, (hash(k, 1, 1) - .5) * .4); g.add(m); }); g.userData.h = 1.2; return g; }
  function cup(kind) {
    const g = new T.Group(), H = 2.1, wall = lathe([[.54, 0], [.62, H / 3], [.7, H * 2 / 3], [.78, H]], 72), t = logoTex(2048, 1024, 210); g.add(mesh(wall, mat(0xffffff, { map: t, roughness: .35, clearcoat: .5, side: T.DoubleSide }))); wall.rotateY(Math.PI + .28);
    g.add(mesh(lathe([[.76, H], [.83, H], [.84, H + .06], [.8, H + .1], [.72, H + .11], [.7, H + .17], [0, H + .17]], 72), mat(lin('#fff4dc'), { roughness: .25, clearcoat: .8, side: T.DoubleSide })));
    const s = mesh(new T.CylinderGeometry(.055, .055, 1.5, 20), mat(lin(BUT), { roughness: .3, clearcoat: .6 })); s.position.set(.16, H + .62, 0); s.rotation.z = -.16; g.add(s); g.userData.h = 2.9; return g;
  }
  function glass(kind) { // shakes and lemonade in a clear cup
    const K = { mint: ['#b9d84a', '#7fae1f'], vanilla: ['#fff0cf', '#f3d9a0'], choc: ['#7a4425', '#4c2410'] }[kind], g = new T.Group(), H = 1.75, tmp = new T.Color(), a = C(K[0]), b = C(K[1]);
    const liq = shape(lathe([[0, .06], [.5, .06], [.56, .2], [.62, .6], [.68, 1.0], [.74, 1.4], [.76, H - .12], [.6, H - .12], [.3, H - .12], [0, H - .12]], 72), v => pick(b, a, v.y / H + fbm(v.x * 2, v.y * 3, v.z * 2) * .5, tmp).clone()); g.add(mesh(liq, vmat({ roughness: .3, clearcoat: .6 })));
    g.add(mesh(lathe([[0, 0], [.55, 0], [.6, .05], [.82, H + .04], [.85, H + .07], [.82, H + .1]], 72), mat(0xffffff, { transparent: true, opacity: .2, roughness: .05, clearcoat: 1, side: T.DoubleSide, depthWrite: false })));
    if (kind === 'mint') { for (let i = 0; i < 7; i++) { const c = mesh(new T.BoxGeometry(.3, .3, .3), mat(0xffffff, { transparent: true, opacity: .55, roughness: .08, clearcoat: 1 })); c.position.set((hash(i, 1, 1) - .5) * .95, H - .08 + hash(i, 2, 2) * .14, (hash(i, 3, 3) - .5) * .95); c.rotation.set(hash(i, 4, 4) * 3, hash(i, 5, 5) * 3, 0); g.add(c); } for (let i = 0; i < 7; i++) { const l = shape(new T.SphereGeometry(1, 20, 14), v => { v.set(v.x * .3, v.y * .03 + v.x * v.x * .12, v.z * .17 * (1 - v.x * .4)); return pick(C('#2f7d1c'), C('#74b53a'), Math.abs(v.z) * 6, tmp).clone(); }), m = mesh(l, vmat({ roughness: .4, clearcoat: .4 })); m.position.set(Math.cos(i) * .16 - .2, H + .2 + i * .045, Math.sin(i) * .16); m.rotation.set(hash(i, 1, 6) * .8, i * 1.7, .5); g.add(m); } }
    else { const N = 5, cream = mat(lin(kind === 'choc' ? '#fff3df' : '#fffaf0'), { roughness: .4, clearcoat: .3 }); for (let i = 0; i < N; i++) { const r = .62 * (1 - i / N) + .06, geo = new T.TorusGeometry(r * .62, r * .42 + .05, 24, 90); shape(geo, v => { const an = Math.atan2(v.y, v.x); v.z += Math.sin(an * 9 + i) * .03; return null; }); const m = mesh(geo, cream); m.rotation.x = Math.PI / 2; m.position.y = H + i * .24; g.add(m); } const ch = mesh(new T.SphereGeometry(.17, 28, 20), mat(lin('#b80d12'), { roughness: .12, clearcoat: 1 })); ch.position.y = H + N * .24 + .06; g.add(ch); }
    const s = mesh(new T.CylinderGeometry(.06, .06, 2, 18), mat(lin(RED), { roughness: .3, clearcoat: .6 })); s.position.set(.45, H + .5, -.1); s.rotation.z = -.22; g.add(s); g.userData.h = 2.9; return g;
  }
  function cookie() { const g = new T.Group(); [0, 1, 2].forEach(k => { const geo = shape(lathe(puck(.95, .22, .9, 14).flatMap((p, i, A) => i && Math.abs(p[0] - A[i - 1][0]) > .1 ? [[(p[0] + A[i - 1][0]) / 2, p[1]], p] : [p]), 140), v => { const n = fbm(v.x * 3 + k, v.y * 3, v.z * 3), n2 = noise(v.x * 9, k, v.z * 9), an = Math.atan2(v.z, v.x); v.multiplyScalar(1 + noise(Math.cos(an) * 2 + k, Math.sin(an) * 2, 0) * .04); v.y += n * .07 + n2 * .025; return pick(C('#8a4413'), C('#c77d2c'), .5 + n + n2 * .3).clone(); }), m = new T.Group(); m.add(mesh(geo, vmat({ roughness: .75 }))); for (let i = 0; i < 17; i++) { const a = i * 2.4 + k, r = Math.sqrt(i / 17) * .78, c = mesh(shape(new T.SphereGeometry(.085 + hash(i, k, 1) * .035, 16, 12), v => { v.y *= v.y > 0 ? 1.15 : .6; return null; }), mat(lin('#260e05'), { roughness: .35, clearcoat: .5 })); c.position.set(Math.cos(a) * r, .12, Math.sin(a) * r); c.rotation.set(i, i * 2, 0); m.add(c); } m.position.set(k === 2 ? .3 : (k - .5) * .12, k === 2 ? .75 : .14 + k * .27, k === 2 ? .72 : 0); if (k === 2) m.rotation.x = 1.15; g.add(m); }); g.userData.h = 1.4; return g; }

  const make = { ...BURGERS, fries: () => fries(), masala: () => fries(1), tenders, cola: () => cup(), mint: () => glass('mint'), vanilla: () => glass('vanilla'), choc: () => glass('choc'), cookie };

  /* ---------- studio: soft boxes baked into an environment map ---------- */
  function studio(renderer, scene) {
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .86; renderer.physicallyCorrectLights = false;
    const room = new T.Scene(), box = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    room.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: 0x33231c, side: T.BackSide })));
    box(9, 7, -7, 8, 6, '#fff3e0', 4.6); box(5, 10, 10, 3, 3, '#ffe2bd', 2.6); box(12, 3, 0, 5, -10, '#ffd0a0', 5); box(16, 16, 0, -9, 0, '#7a2a18', 1);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .03).texture; pm.dispose();
    const k = new T.DirectionalLight(0xfff0dc, 1.7); k.position.set(-4, 8, 6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -5, right: 5, top: 7, bottom: -4, near: 1, far: 26 }); k.shadow.bias = -.0006; k.shadow.normalBias = .025; k.shadow.radius = 4; scene.add(k); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; const r = new T.DirectionalLight(0xffb070, 1.1); r.position.set(5, 3, -6); scene.add(r);
  }
  return { make, studio, noise };
})();
