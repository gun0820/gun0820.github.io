/* furniture_tw90.js
 * 台灣 1990 年代家具與物件（three.js r128，純程式建模）
 * 用法：var list = buildFurnitureTW90(THREE);
 *   每件 {id, name, cat, size:[寬X, 深Z, 高Y](公尺), tris, geometry}
 *   geometry：非索引 BufferGeometry，含 position / normal / color（頂點色＝正常現實顏色，sRGB 數值）
 *   原點在物件底部中心，Y 向上；家具正面朝 +Z；車類車頭朝 +X。掛牆物（壁鐘、曬衣架）背面在 -Z。
 */
(function (root) {
'use strict';
function buildFurnitureTW90(THREE) {
  const PI = Math.PI;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const fr = x => x - Math.floor(x);
  const h3 = (x, y, z) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
  const L = (a, b, t) => a + (b - a) * t;
  function vn(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v),
             L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);

  const C = {
    rose: 0x7a2e1c, honey: 0x9a5a2a, old: 0x6a3520, dark: 0x4a2416, pale: 0xb08050, plank: 0x8a6238,
    marble: 0xd9d6cd, rattan: 0xc49a52, rattanD: 0x9a6a30, bamboo: 0xb99a55, reed: 0xcdb46a,
    chrome: 0xc4c6c8, alu: 0x9c9c9a, iron: 0x1c1c1c, black: 0x161616, rubber: 0x202020, brass: 0xa08a50,
    red: 0xc8281e, white: 0xece8de, mirror: 0xa9bcc0, green: 0x1e4d3a, glass: 0x5d6f68
  };
  const AMP = { flat: 0.03, wood: 0.10, weave: 0.14, cloth: 0.08, stone: 0.06, metal: 0.03 };

  function mat(o) {
    const m = new THREE.Matrix4();
    if (!o) return m;
    if (o.m) return m.copy(o.m);
    const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s || [1, 1, 1];
    return m.compose(V(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), V(s[0], s[1], s[2]));
  }

  class Parts {
    constructor() { this.p = []; this.n = []; this.c = []; this.k = 0; }
    _flip(base) {
      const p = this.p, n = this.n, c = this.c;
      for (let i = base; i < p.length; i += 9) {
        for (const a of [p, n, c]) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; }
      }
    }
    _dbl(base) {
      const p = this.p, n = this.n, c = this.c, end = p.length;
      for (let i = base; i < end; i += 9) {
        for (const k of [0, 2, 1]) for (let q = 0; q < 3; q++) {
          p.push(p[i + k * 3 + q] - n[i + k * 3 + q] * 0.0015); n.push(-n[i + k * 3 + q]); c.push(c[i + k * 3 + q] * 0.9);
        }
      }
    }
    add(g, color, o) {
      o = o || {};
      const geo = g.index ? g.toNonIndexed() : g;
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const m = mat(o), nm = new THREE.Matrix3().getNormalMatrix(m);
      const pa = geo.attributes.position, na = geo.attributes.normal;
      const col = new THREE.Color(color);
      const gr = o.g || 'flat', amp = o.a == null ? AMP[gr] : o.a;
      geo.computeBoundingBox(); const sz = geo.boundingBox.getSize(V(0, 0, 0));
      let f = [7, 7, 7];
      if (gr === 'wood') { const mx = Math.max(sz.x, sz.y, sz.z); f = [sz.x === mx ? 3 : 50, sz.y === mx ? 3 : 50, sz.z === mx ? 3 : 50]; }
      else if (gr === 'weave') f = [110, 110, 110]; else if (gr === 'cloth') f = [11, 11, 11]; else if (gr === 'stone') f = [9, 30, 9];
      const sd = (this.k++) * 7.31, tint = 1 + (h3(sd, 3.1, 7.7) - 0.5) * (o.t == null ? 0.08 : o.t);
      const v = V(0, 0, 0), n = V(0, 0, 0), base = this.p.length;
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i);
        const kk = tint * (1 + amp * 2 * (vn(v.x * f[0] + sd, v.y * f[1] + sd * 1.3, v.z * f[2] - sd) - 0.5));
        v.applyMatrix4(m); n.fromBufferAttribute(na, i).applyMatrix3(nm).normalize();
        this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z);
        this.c.push(Math.min(1, col.r * kk), Math.min(1, col.g * kk), Math.min(1, col.b * kk));
      }
      if (m.determinant() < 0) this._flip(base);
      if (o.ds) this._dbl(base);
      return this;
    }
    merge(sub, o) {
      const m = mat(o), nm = new THREE.Matrix3().getNormalMatrix(m), v = V(0, 0, 0), n = V(0, 0, 0), base = this.p.length;
      for (let i = 0; i < sub.p.length; i += 3) {
        v.set(sub.p[i], sub.p[i + 1], sub.p[i + 2]).applyMatrix4(m);
        n.set(sub.n[i], sub.n[i + 1], sub.n[i + 2]).applyMatrix3(nm).normalize();
        this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(sub.c[i], sub.c[i + 1], sub.c[i + 2]);
      }
      if (m.determinant() < 0) this._flip(base);
      return this;
    }
    build() {
      const p = this.p; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      for (let i = 0; i < p.length; i += 3) { p[i] -= cx; p[i + 1] -= y0; p[i + 2] -= cz; }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.computeBoundingBox(); g.computeBoundingSphere();
      const r3 = x => Math.round(x * 1000) / 1000;
      return { geometry: g, size: [r3(x1 - x0), r3(z1 - z0), r3(y1 - y0)], tris: p.length / 9 };
    }
  }

  // ---------- 基本形 ----------
  function rbox(w, h, d, r, q) {
    r = Math.min(r == null ? 0.008 : r, w * 0.49, h * 0.49, d * 0.49);
    const n = q === 2 ? 5 : 3, g = new THREE.BoxGeometry(w, h, d, n, n, n), hs = [w / 2, h / 2, d / 2];
    const tab = hh => n === 3 ? [-hh, -hh + r, hh - r, hh] : [-hh, -hh + r * 0.45, -hh + r, hh - r, hh - r * 0.45, hh];
    const T = [tab(hs[0]), tab(hs[1]), tab(hs[2])], pa = g.attributes.position, na = g.attributes.normal;
    for (let i = 0; i < pa.count; i++) {
      const c = [pa.getX(i), pa.getY(i), pa.getZ(i)], dl = [0, 0, 0]; let len = 0;
      for (let a = 0; a < 3; a++) {
        c[a] = T[a][Math.round((c[a] + hs[a]) / (2 * hs[a]) * n)];
        const inn = Math.max(-hs[a] + r, Math.min(hs[a] - r, c[a])); dl[a] = c[a] - inn; c[a] = inn; len += dl[a] * dl[a];
      }
      len = Math.sqrt(len);
      if (len > 1e-9) { pa.setXYZ(i, c[0] + dl[0] / len * r, c[1] + dl[1] / len * r, c[2] + dl[2] / len * r); na.setXYZ(i, dl[0] / len, dl[1] / len, dl[2] / len); }
      else pa.setXYZ(i, c[0], c[1], c[2]);
    }
    return g;
  }
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, seg, open) => new THREE.CylinderGeometry(rt, rb, h, seg || 16, 1, !!open);
  const sph = (r, ws, hs) => new THREE.SphereGeometry(r, ws || 12, hs || 8);
  function rod(a, b, r, seg, r2, open) {
    const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CylinderGeometry(r2 == null ? r : r2, r, len, seg || 6, 1, !!open);
    g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)));
    return g;
  }
  function tube(pts, r, seg, n, closed) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2])), !!closed, 'catmullrom', 0.5);
    return new THREE.TubeGeometry(cv, n || pts.length * 5, r, seg || 6, !!closed);
  }
  function orient(g) {
    const p = g.attributes.position, ix = g.index.array, c = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) c.add(a.fromBufferAttribute(p, i)); c.multiplyScalar(1 / p.count);
    let vol = 0;
    for (let t = 0; t < ix.length; t += 3) { a.fromBufferAttribute(p, ix[t]).sub(c); b.fromBufferAttribute(p, ix[t + 1]).sub(c); d.fromBufferAttribute(p, ix[t + 2]).sub(c); vol += a.dot(b.cross(d)); }
    if (vol < 0) {
      for (let t = 0; t < ix.length; t += 3) { const s = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = s; }
      const n = g.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] = -n.array[i];
    }
    return g;
  }
  function lathe(prof, seg) {
    const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(Math.max(p[0], 0.0001), p[1])), seg || 20);
    return orient(g);
  }
  function loft(rings, closed, cap) {
    const m = rings.length, n = rings[0].length, pos = [], idx = [];
    rings.forEach(r => r.forEach(p => pos.push(p.x, p.y, p.z)));
    const nn = closed ? n : n - 1;
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < nn; j++) {
      const a = i * n + j, b = i * n + (j + 1) % n, c = (i + 1) * n + j, d = (i + 1) * n + (j + 1) % n;
      idx.push(a, c, b, b, c, d);
    }
    if (cap) {
      [0, m - 1].forEach((e, q) => {
        const ce = V(0, 0, 0); rings[e].forEach(p => ce.add(p)); ce.multiplyScalar(1 / n);
        const ci = pos.length / 3; pos.push(ce.x, ce.y, ce.z);
        for (let j = 0; j < n; j++) { const a = e * n + j, b = e * n + (j + 1) % n; if (q === 0) idx.push(ci, a, b); else idx.push(ci, b, a); }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return closed ? orient(g) : g;
  }
  // 超橢圓環：map(u,v)->Vector3；up/un＝u 正負半徑，vp/vn＝v 正負半徑
  function ring(n, up, un, vp, vn2, e, map) {
    const out = [];
    for (let j = 0; j < n; j++) { const a = j / n * PI * 2, cu = sp(Math.cos(a), e), sv = sp(Math.sin(a), e); out.push(map(cu * (cu > 0 ? up : un), sv * (sv > 0 ? vp : vn2))); }
    return out;
  }
  function extr(pts, depth, bevel) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: bevel > 0, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -depth / 2); return g;
  }
  function fender(R, w, a0, a1) { const g = new THREE.TorusGeometry(R, 0.01, 6, 16, a1 - a0); g.rotateZ(a0); g.scale(1, 1, w / 0.02); return g; }
  function baluster(h, r, seg) {
    r = r || 0.016;
    return lathe([[r * 0.6, 0], [r, 0.07 * h], [r * 0.55, 0.15 * h], [r * 0.62, 0.3 * h], [r, 0.5 * h], [r * 0.62, 0.7 * h], [r * 0.55, 0.85 * h], [r, 0.93 * h], [r * 0.6, h]], seg || 8);
  }
  function turnedLeg(h, r) {
    return lathe([[r * 0.7, 0], [r * 0.95, 0.12 * h], [r * 0.6, 0.25 * h], [r, 0.5 * h], [r * 0.7, 0.72 * h], [r * 1.05, 0.86 * h], [r * 1.05, h]], 10);
  }
  // 扇貝下緣板（牙板）
  function scallop(w, hTop, hWave, k, th, crest) {
    const pts = [[-w / 2, 0], [w / 2, 0]], N = 28;
    for (let i = 0; i <= N; i++) { const x = w / 2 - w * i / N; pts.push([x, -hTop - hWave * (crest ? Math.cos(x / w * PI) : Math.abs(Math.sin(x / w * PI * k)))]); }
    return extr(pts, th, 0.003);
  }
  function cupPull(P, x, y, z, col) {
    P.add(bx(0.07, 0.016, 0.004), col || C.brass, { p: [x, y, z + 0.002] });
    const g = new THREE.TorusGeometry(0.028, 0.005, 5, 8, PI); g.rotateZ(PI);
    P.add(g, col || C.brass, { p: [x, y, z + 0.008], r: [0.5, 0, 0] });
  }
  const knob = (P, x, y, z, r, col) => P.add(sph(r || 0.012, 8, 6), col || C.brass, { p: [x, y, z] });

  function spokeWheel(R, tr, n, hubR, hubW) {
    const P = new Parts();
    P.add(new THREE.TorusGeometry(R - tr, tr, 8, 32), C.rubber);
    P.add(new THREE.TorusGeometry(R - tr * 1.95, tr * 0.5, 6, 32), C.chrome, { s: [1, 1, 1.4] });
    P.add(cyl(hubR, hubR, hubW, 12), C.chrome, { r: [PI / 2, 0, 0] });
    const rr = R - tr * 2.1;
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, s = i % 2 ? 1 : -1, a2 = a + 0.4 * (i % 4 < 2 ? 1 : -1);
      P.add(rod([Math.cos(a) * hubR, Math.sin(a) * hubR, s * hubW * 0.45], [Math.cos(a2) * rr, Math.sin(a2) * rr, 0], 0.004, 4, null, true), C.chrome);
    }
    return P;
  }

  // ---------- 1 野狼 125 ----------
  function wolf125() {
    const P = new Parts(), RW = 0.31, xr = -0.61, xf = 0.615, TK = 0xa81a16;
    const wh = spokeWheel(RW, 0.045, 28, 0.05, 0.12);
    P.merge(wh, { p: [xr, RW, 0] }); P.merge(wh, { p: [xf, RW, 0] });
    for (const x of [xr, xf]) P.add(cyl(0.085, 0.085, 0.06, 16), C.alu, { p: [x, RW, 0.02], r: [PI / 2, 0, 0] });
    P.add(fender(RW + 0.035, 0.12, 0.45, 2.5), C.chrome, { p: [xf, RW, 0] });
    P.add(fender(RW + 0.04, 0.14, 1.0, 3.35), C.chrome, { p: [xr, RW, 0] });
    for (const z of [-0.09, 0.09]) {
      P.add(rod([xf, RW, z], [0.525, 0.6, z], 0.026, 8), C.alu);
      P.add(rod([0.525, 0.6, z], [0.41, 0.97, z], 0.017, 8), C.chrome);
      P.add(rod([xf - 0.02, RW + 0.34, z], [xf, RW + 0.02, z * 0.8], 0.006, 4), C.chrome);
    }
    P.add(rbox(0.06, 0.03, 0.24, 0.01), C.iron, { p: [0.44, 0.87, 0], r: [0, 0, 0.3] });
    P.add(rbox(0.07, 0.03, 0.24, 0.01), C.iron, { p: [0.413, 0.96, 0], r: [0, 0, 0.3] });
    P.add(rod([0.47, 0.76, 0], [0.4, 0.98, 0], 0.028, 8), C.iron);
    // 頭燈、方向燈、儀表
    P.add(lathe([[0, 0], [0.05, 0.008], [0.082, 0.05], [0.092, 0.1], [0.094, 0.118], [0.08, 0.125], [0.05, 0.14], [0, 0.146]], 20), C.chrome, { p: [0.455, 0.885, 0], r: [0, 0, -PI / 2] });
    P.add(cyl(0.078, 0.078, 0.006, 20), 0xe8e6d2, { p: [0.588, 0.885, 0], r: [0, 0, PI / 2] });
    for (const z of [-0.17, 0.17]) {
      P.add(rod([0.46, 0.86, z * 0.5], [0.47, 0.86, z], 0.007, 5), C.chrome);
      P.add(sph(0.03, 10, 8), 0xd88a20, { p: [0.475, 0.86, z], s: [1.2, 1, 1] });
      P.add(sph(0.026, 10, 8), 0xd88a20, { p: [-0.88, 0.62, z * 0.9] });
      P.add(rod([-0.88, 0.62, z * 0.9], [-0.86, 0.62, 0], 0.006, 5), C.chrome);
    }
    for (const z of [-0.055, 0.055]) P.add(cyl(0.045, 0.04, 0.05, 14), C.iron, { p: [0.45, 1.0, z], r: [0, 0, 0.5] });
    // 把手、後照鏡
    P.add(tube([[0.3, 1.07, -0.37], [0.33, 1.075, -0.24], [0.4, 1.04, -0.1], [0.41, 1.0, 0], [0.4, 1.04, 0.1], [0.33, 1.075, 0.24], [0.3, 1.07, 0.37]], 0.012, 6, 28), C.chrome);
    for (const s of [-1, 1]) {
      P.add(rod([0.295, 1.07, s * 0.39], [0.32, 1.074, s * 0.27], 0.019, 8), C.black);
      P.add(rod([0.35, 1.07, s * 0.24], [0.36, 1.05, s * 0.4], 0.006, 4), C.chrome);
      P.add(rod([0.34, 1.075, s * 0.22], [0.3, 1.24, s * 0.3], 0.005, 5), C.chrome);
      P.add(cyl(0.055, 0.055, 0.014, 14), C.chrome, { p: [0.3, 1.25, s * 0.3], r: [0, 0, PI / 2 + 0.15] });
    }
    // 車架
    const FR = C.iron;
    P.add(tube([[0.4, 0.9, 0], [0.2, 0.8, 0], [-0.1, 0.745, 0], [-0.3, 0.735, 0]], 0.02, 6, 16), FR);
    for (const z of [-0.09, 0.09]) P.add(tube([[-0.1, 0.745, z * 0.6], [-0.45, 0.765, z], [-0.82, 0.8, z]], 0.013, 6, 12), FR);
    P.add(tube([[0.4, 0.84, 0], [0.27, 0.52, 0], [0.2, 0.3, 0], [0.0, 0.235, 0], [-0.18, 0.28, 0], [-0.225, 0.5, 0], [-0.2, 0.74, 0]], 0.018, 6, 30), FR);
    for (const z of [-0.11, 0.11]) {
      P.add(rod([-0.18, 0.36, z], [xr, RW, z], 0.018, 6), FR);
      P.add(rod([-0.57, 0.35, z * 1.3], [-0.43, 0.75, z * 1.25], 0.011, 6), C.chrome);
      P.add(rod([-0.535, 0.45, z * 1.3], [-0.445, 0.71, z * 1.25], 0.028, 8), C.chrome);
      P.add(rod([-0.2, 0.26, z], [-0.3, 0.0, z * 1.5], 0.011, 5), FR);
    }
    // 引擎
    P.add(rbox(0.36, 0.2, 0.24, 0.05, 2), C.alu, { p: [0.02, 0.36, 0], g: 'metal' });
    P.add(cyl(0.1, 0.1, 0.05, 18), C.alu, { p: [-0.04, 0.37, 0.13], r: [PI / 2, 0, 0] });
    P.add(cyl(0.1, 0.1, 0.05, 18), C.alu, { p: [-0.04, 0.37, -0.13], r: [PI / 2, 0, 0] });
    P.add(cyl(0.065, 0.065, 0.05, 14), C.alu, { p: [0.11, 0.35, 0.13], r: [PI / 2, 0, 0] });
    const E = new Parts();
    E.add(bx(0.11, 0.18, 0.13), C.alu, { p: [0, 0.09, 0] });
    for (let i = 0; i < 7; i++) E.add(rbox(0.16, 0.011, 0.18, 0.004), C.alu, { p: [0, 0.015 + i * 0.024, 0] });
    E.add(rbox(0.15, 0.065, 0.16, 0.02), C.alu, { p: [0, 0.21, 0] });
    P.merge(E, { p: [0.1, 0.45, 0], r: [0, 0, -0.22] });
    P.add(rod([-0.08, 0.56, 0], [0.03, 0.57, 0], 0.03, 8), C.alu);
    P.add(rbox(0.2, 0.17, 0.26, 0.04, 2), C.black, { p: [-0.23, 0.59, 0] });
    for (const z of [-0.135, 0.135]) P.add(rbox(0.23, 0.15, 0.02, 0.008), TK, { p: [-0.25, 0.62, z] });
    // 油箱
    const tk = [[0.41, 0.86, 0.02, 0.02, 0.03], [0.375, 0.87, 0.075, 0.07, 0.1], [0.28, 0.875, 0.105, 0.09, 0.135], [0.15, 0.87, 0.1, 0.09, 0.13], [0.02, 0.855, 0.08, 0.075, 0.108], [-0.08, 0.835, 0.055, 0.055, 0.085], [-0.115, 0.83, 0.015, 0.02, 0.03]];
    P.add(loft(tk.map(s => ring(18, s[4], s[4], s[2], s[3], 2.6, (u, v) => V(s[0], s[1] + v, u))), true, true), TK, { g: 'metal' });
    P.add(cyl(0.032, 0.032, 0.018, 14), C.chrome, { p: [0.25, 0.985, 0] });
    for (const z of [-0.128, 0.128]) P.add(rbox(0.16, 0.035, 0.012, 0.005), C.chrome, { p: [0.2, 0.87, z] });
    // 座墊
    const st = [[-0.085, 0.8, 0.835, 0.04], [-0.13, 0.79, 0.875, 0.1], [-0.3, 0.79, 0.885, 0.135], [-0.55, 0.8, 0.9, 0.14], [-0.74, 0.81, 0.905, 0.13], [-0.8, 0.82, 0.89, 0.06]];
    P.add(loft(st.map(s => ring(16, s[3], s[3], (s[2] - s[1]) / 2, (s[2] - s[1]) / 2, 3.5, (u, v) => V(s[0], (s[1] + s[2]) / 2 + v, u))), true, true), C.black, { g: 'cloth', a: 0.05 });
    // 尾燈、牌照、後貨架與塑膠籃
    P.add(rbox(0.07, 0.075, 0.1, 0.02), 0xb81c1c, { p: [-0.935, 0.52, 0] });
    P.add(rbox(0.012, 0.13, 0.22, 0.004), 0xe8e8e0, { p: [-0.965, 0.4, 0], r: [0, 0, -0.2] });
    P.add(tube([[-0.7, 0.9, -0.11], [-1.0, 0.915, -0.11], [-1.03, 0.915, 0], [-1.0, 0.915, 0.11], [-0.7, 0.9, 0.11]], 0.008, 5, 20), C.chrome);
    for (const x of [-0.78, -0.88, -0.97]) P.add(rod([x, 0.912, -0.11], [x, 0.912, 0.11], 0.006, 4), C.chrome);
    for (const z of [-0.11, 0.11]) { P.add(rod([-0.98, 0.915, z], [-0.8, 0.79, z * 0.85], 0.007, 4), C.chrome); }
    const K = new Parts(), KC = 0x2b5fa8;
    K.add(bx(0.36, 0.012, 0.27), KC, { p: [0, 0.006, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.add(bx(0.022, 0.26, 0.022), KC, { p: [sx * 0.17, 0.13, sz * 0.125] });
    for (const y of [0.05, 0.13, 0.21, 0.255]) {
      for (const sz of [-1, 1]) K.add(bx(0.36, y > 0.25 ? 0.022 : 0.034, 0.012), KC, { p: [0, y, sz * 0.13] });
      for (const sx of [-1, 1]) K.add(bx(0.012, y > 0.25 ? 0.022 : 0.034, 0.27), KC, { p: [sx * 0.175, y, 0] });
    }
    for (const x of [-0.09, 0, 0.09]) for (const sz of [-1, 1]) K.add(bx(0.014, 0.25, 0.01), KC, { p: [x, 0.13, sz * 0.13] });
    P.merge(K, { p: [-0.86, 0.922, 0] });
    // 排氣管、鏈蓋、腳踏
    P.add(tube([[0.17, 0.6, 0.06], [0.25, 0.47, 0.1], [0.23, 0.29, 0.15], [0.06, 0.225, 0.17], [-0.13, 0.24, 0.18]], 0.02, 6, 24), C.chrome);
    P.add(rod([-0.13, 0.24, 0.18], [-0.86, 0.4, 0.19], 0.04, 12, 0.052), C.chrome);
    P.add(cyl(0.03, 0.045, 0.03, 12), C.chrome, { p: [-0.875, 0.403, 0.19], r: [0, 0, PI / 2 - 0.2] });
    P.add(rbox(0.44, 0.06, 0.02, 0.01), C.iron, { p: [-0.39, 0.41, -0.115], r: [0, 0, -0.1] });
    P.add(cyl(0.09, 0.09, 0.008, 18), C.alu, { p: [xr, RW, -0.085], r: [PI / 2, 0, 0] });
    P.add(rod([-0.12, 0.27, -0.27], [-0.12, 0.27, 0.27], 0.012, 6), C.iron);
    for (const z of [-0.25, 0.25]) P.add(rod([-0.12, 0.27, z - 0.04], [-0.12, 0.27, z + 0.04], 0.018, 6), C.rubber);
    P.add(rod([0.02, 0.3, -0.16], [0.14, 0.3, -0.2], 0.008, 4), C.chrome);
    return P;
  }

  // ---------- 2 速克達 ----------
  function scooter() {
    const P = new Parts(), RW = 0.215, xr = -0.6, xf = 0.62, BC = 0xd9dcde, DK = 0x2a2c2e;
    for (const x of [xr, xf]) {
      P.add(new THREE.TorusGeometry(RW - 0.058, 0.058, 8, 24), C.rubber, { p: [x, RW, 0] });
      P.add(lathe([[0, -0.03], [0.05, -0.035], [0.1, -0.02], [0.105, 0.02], [0.05, 0.035], [0, 0.03]], 16), C.alu, { p: [x, RW, 0], r: [PI / 2, 0, 0] });
    }
    for (const z of [-0.075, 0.075]) P.add(rod([xf, RW, z], [0.5, 0.56, z], 0.02, 6), DK);
    P.add(fender(RW + 0.03, 0.14, 0.25, 2.7), BC, { p: [xf, RW, 0] });
    // 前擋板（腿部護板）與車頭鼻蓋
    P.add(rbox(0.05, 0.66, 0.42, 0.022, 2), BC, { p: [0.385, 0.6, 0], r: [0, 0, 0.07] });
    const ns = [[0.47, 0.5, 0.1, 0.05, 0.03], [0.53, 0.485, 0.17, 0.085, 0.04], [0.64, 0.455, 0.21, 0.105, 0.04], [0.77, 0.42, 0.2, 0.095, 0.04], [0.88, 0.385, 0.16, 0.075, 0.04], [0.94, 0.365, 0.09, 0.04, 0.03]];
    P.add(loft(ns.map(s => ring(18, s[3], s[4], s[2], s[2], 3, (u, v) => V(s[1] + u, s[0], v))), true, true), BC, { g: 'metal' });
    for (const z of [-0.17, 0.17]) P.add(rbox(0.03, 0.05, 0.07, 0.012), 0xd88a20, { p: [0.535, 0.72, z], r: [0, z > 0 ? -0.5 : 0.5, 0] });
    P.add(rbox(0.012, 0.1, 0.14, 0.004), 0x3a3a3a, { p: [0.548, 0.6, 0], r: [0, 0, -0.25] });
    // 龍頭蓋、方形頭燈、把手、後照鏡
    P.add(rod([0.395, 0.9, 0], [0.365, 1.0, 0], 0.045, 10), DK);
    const hb = [[-0.26, 0.03, 0.03], [-0.21, 0.05, 0.045], [-0.11, 0.085, 0.07], [0, 0.1, 0.082], [0.11, 0.085, 0.07], [0.21, 0.05, 0.045], [0.26, 0.03, 0.03]];
    P.add(loft(hb.map(s => ring(14, s[1], s[1] * 0.8, s[2], s[2], 3, (u, v) => V(0.36 + u, 1.03 + v, s[0]))), true, true), BC, { g: 'metal' });
    P.add(rbox(0.035, 0.08, 0.17, 0.015), 0xf0eed8, { p: [0.452, 1.02, 0] });
    P.add(rbox(0.1, 0.02, 0.14, 0.008), DK, { p: [0.33, 1.113, 0], r: [0, 0, -0.2] });
    for (const s of [-1, 1]) {
      P.add(rod([0.355, 1.03, s * 0.25], [0.34, 1.03, s * 0.37], 0.018, 8), C.black);
      P.add(rod([0.39, 1.03, s * 0.25], [0.4, 1.02, s * 0.38], 0.006, 4), C.chrome);
      P.add(rod([0.36, 1.08, s * 0.19], [0.33, 1.25, s * 0.27], 0.005, 5), C.black);
      P.add(rbox(0.014, 0.075, 0.12, 0.006), C.black, { p: [0.33, 1.27, s * 0.28] });
    }
    // 腳踏板
    P.add(rbox(0.52, 0.07, 0.36, 0.03, 2), BC, { p: [0.14, 0.27, 0] });
    P.add(rbox(0.5, 0.09, 0.22, 0.03), DK, { p: [0.14, 0.2, 0] });
    for (let i = 0; i < 6; i++) P.add(bx(0.3, 0.006, 0.02), DK, { p: [0.16, 0.307, -0.125 + i * 0.05] });
    // 後車身
    const bd = [[-0.03, 0.24, 0.36, 0.17], [-0.1, 0.24, 0.56, 0.18], [-0.2, 0.25, 0.7, 0.18], [-0.4, 0.36, 0.72, 0.185], [-0.62, 0.46, 0.73, 0.17], [-0.8, 0.56, 0.755, 0.13], [-0.9, 0.64, 0.75, 0.07]];
    P.add(loft(bd.map(s => ring(18, s[3], s[3], (s[2] - s[1]) / 2, (s[2] - s[1]) / 2, 4, (u, v) => V(s[0], (s[1] + s[2]) / 2 + v, u))), true, true), BC, { g: 'metal' });
    const se = [[-0.07, 0.7, 0.725, 0.06], [-0.14, 0.7, 0.78, 0.13], [-0.35, 0.71, 0.795, 0.16], [-0.43, 0.72, 0.825, 0.16], [-0.65, 0.73, 0.835, 0.15], [-0.77, 0.74, 0.815, 0.08]];
    P.add(loft(se.map(s => ring(16, s[3], s[3], (s[2] - s[1]) / 2, (s[2] - s[1]) / 2, 3.5, (u, v) => V(s[0], (s[1] + s[2]) / 2 + v, u))), true, true), C.black, { g: 'cloth', a: 0.05 });
    P.add(rbox(0.05, 0.07, 0.2, 0.02), 0xb81c1c, { p: [-0.905, 0.69, 0] });
    for (const z of [-0.12, 0.12]) P.add(rbox(0.04, 0.045, 0.05, 0.012), 0xd88a20, { p: [-0.88, 0.62, z] });
    P.add(tube([[-0.55, 0.77, -0.19], [-0.8, 0.81, -0.19], [-0.94, 0.83, -0.1], [-0.94, 0.83, 0.1], [-0.8, 0.81, 0.19], [-0.55, 0.77, 0.19]], 0.011, 6, 24), C.chrome);
    for (const z of [-0.19, 0.19]) P.add(rod([-0.6, 0.775, z], [-0.6, 0.72, z * 0.85], 0.009, 5), C.chrome);
    P.add(rbox(0.012, 0.2, 0.2, 0.004), DK, { p: [-0.87, 0.47, 0], r: [0, 0, -0.35] });
    P.add(rbox(0.012, 0.12, 0.2, 0.004), 0xe8e8e0, { p: [-0.9, 0.44, 0], r: [0, 0, -0.35] });
    // 引擎傳動箱、空濾、排氣管、後避震、中柱
    P.add(rbox(0.52, 0.17, 0.1, 0.05, 2), C.alu, { p: [-0.4, 0.235, -0.13], g: 'metal' });
    P.add(rbox(0.24, 0.1, 0.08, 0.03), DK, { p: [-0.46, 0.37, -0.145] });
    P.add(rod([-0.28, 0.2, 0.14], [-0.82, 0.27, 0.15], 0.05, 12, 0.058), 0x55585a);
    P.add(rbox(0.3, 0.07, 0.02, 0.01), C.chrome, { p: [-0.56, 0.25, 0.205], r: [0, 0, -0.13] });
    P.add(rod([-0.6, 0.24, 0.13], [-0.52, 0.52, 0.13], 0.022, 8), C.chrome);
    for (const z of [-0.1, 0.1]) P.add(rod([-0.27, 0.2, z], [-0.34, 0, z * 1.6], 0.011, 5), DK);
    P.add(rod([-0.34, 0.01, -0.16], [-0.34, 0.01, 0.16], 0.011, 5), DK);
    return P;
  }

  // ---------- 3 淑女車 ----------
  function capsule2(c1, c2, n) {
    const a = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]), ph = Math.acos((c1[2] - c2[2]) / d), pts = [];
    for (let i = 0; i <= n; i++) { const t = a + ph + (2 * PI - 2 * ph) * i / n; pts.push([c1[0] + Math.cos(t) * c1[2], c1[1] + Math.sin(t) * c1[2]]); }
    for (let i = 0; i <= n; i++) { const t = a - ph + 2 * ph * i / n; pts.push([c2[0] + Math.cos(t) * c2[2], c2[1] + Math.sin(t) * c2[2]]); }
    return pts;
  }
  function ladybike() {
    const P = new Parts(), RW = 0.33, xr = -0.53, xf = 0.55, FC = 0xa82c3c, SV = C.chrome, bb = [-0.08, 0.29];
    const wh = spokeWheel(RW, 0.02, 28, 0.022, 0.07);
    P.merge(wh, { p: [xr, RW, 0] }); P.merge(wh, { p: [xf, RW, 0] });
    P.add(fender(RW + 0.022, 0.058, 0.25, 2.7), SV, { p: [xf, RW, 0] });
    P.add(fender(RW + 0.022, 0.058, 0.55, 3.45), SV, { p: [xr, RW, 0] });
    for (const z of [-0.035, 0.035]) { P.add(rod([xf + 0.3, RW + 0.19, z * 0.6], [xf, RW, z * 1.6], 0.004, 4), SV); P.add(rod([xr - 0.34, RW + 0.1, z * 0.6], [xr, RW, z * 1.6], 0.004, 4), SV); }
    P.add(rod([bb[0], bb[1], 0], [-0.2, 0.8, 0], 0.016, 8), FC);
    P.add(rod([-0.2, 0.8, 0], [-0.223, 0.9, 0], 0.011, 6), SV);
    P.add(rod([0.365, 0.6, 0], [0.31, 0.88, 0], 0.02, 8), FC);
    P.add(tube([[0.355, 0.66, 0], [0.27, 0.48, 0], [0.1, 0.33, 0], [bb[0], bb[1], 0]], 0.017, 8, 20), FC);
    P.add(tube([[0.33, 0.78, 0], [0.22, 0.58, 0], [0.02, 0.46, 0], [-0.135, 0.52, 0]], 0.013, 8, 20), FC);
    P.add(rod([bb[0], bb[1], -0.05], [bb[0], bb[1], 0.05], 0.024, 8), FC);
    for (const z of [-1, 1]) {
      P.add(rod([bb[0], bb[1], z * 0.035], [xr, RW, z * 0.058], 0.01, 6), FC);
      P.add(rod([-0.19, 0.75, z * 0.02], [xr, RW, z * 0.058], 0.008, 6), FC);
      P.add(tube([[0.365, 0.6, z * 0.04], [0.42, 0.48, z * 0.05], [0.52, 0.38, z * 0.052], [xf, RW, z * 0.052]], 0.011, 6, 12), FC);
    }
    P.add(rbox(0.05, 0.03, 0.11, 0.01), FC, { p: [0.368, 0.6, 0] });
    P.add(rod([0.31, 0.88, 0], [0.292, 1.03, 0], 0.012, 6), SV);
    P.add(tube([[0.08, 1.045, -0.27], [0.2, 1.055, -0.25], [0.31, 1.045, -0.14], [0.33, 1.035, 0], [0.31, 1.045, 0.14], [0.2, 1.055, 0.25], [0.08, 1.045, 0.27]], 0.011, 6, 28), SV);
    for (const s of [-1, 1]) { P.add(rod([0.07, 1.044, s * 0.27], [0.17, 1.053, s * 0.258], 0.017, 8), C.black); P.add(rod([0.22, 1.045, s * 0.22], [0.12, 1.02, s * 0.3], 0.005, 4), SV); }
    P.add(sph(0.028, 10, 8), SV, { p: [0.27, 1.08, 0.13] });
    // 座墊與彈簧
    const sd = [[-0.37, 0.955, 0.045, 0.09], [-0.32, 0.962, 0.06, 0.125], [-0.22, 0.955, 0.05, 0.095], [-0.12, 0.948, 0.035, 0.04], [-0.08, 0.944, 0.02, 0.018]];
    P.add(loft(sd.map(s => ring(14, s[3], s[3], s[2] / 2, s[2] / 2, 3, (u, v) => V(s[0], s[1] - s[2] / 2 + v, u))), true, true), 0x2a1c16, { g: 'cloth', a: 0.05 });
    for (const z of [-0.06, 0.06]) P.add(cyl(0.02, 0.02, 0.05, 8), SV, { p: [-0.32, 0.9, z] });
    P.add(rod([-0.32, 0.88, -0.07], [-0.32, 0.88, 0.07], 0.006, 4), SV);
    P.add(rod([-0.32, 0.88, 0], [-0.21, 0.89, 0], 0.006, 4), SV);
    // 曲柄、踏板、鏈蓋
    P.add(extr(capsule2([bb[0], bb[1], 0.115], [xr, RW, 0.05], 12), 0.035, 0.006), 0xcfcfc8, { p: [0, 0, 0.062] });
    P.add(rod([bb[0], bb[1], 0.08], [bb[0] + 0.12, bb[1] - 0.12, 0.09], 0.009, 5), SV);
    P.add(rod([bb[0], bb[1], -0.06], [bb[0] - 0.12, bb[1] + 0.12, -0.07], 0.009, 5), SV);
    P.add(rbox(0.09, 0.022, 0.08, 0.006), C.black, { p: [bb[0] + 0.12, bb[1] - 0.12, 0.135] });
    P.add(rbox(0.09, 0.022, 0.08, 0.006), C.black, { p: [bb[0] - 0.12, bb[1] + 0.12, -0.115] });
    // 後貨架
    P.add(tube([[-0.24, 0.725, -0.07], [-0.8, 0.725, -0.07], [-0.835, 0.725, 0], [-0.8, 0.725, 0.07], [-0.24, 0.725, 0.07]], 0.007, 5, 22), SV);
    for (const x of [-0.35, -0.5, -0.65, -0.78]) P.add(rod([x, 0.725, -0.07], [x, 0.725, 0.07], 0.005, 4), SV);
    P.add(rod([-0.5, 0.725, 0], [-0.82, 0.725, 0], 0.005, 4), SV);
    for (const z of [-0.07, 0.07]) { P.add(rod([-0.74, 0.725, z], [xr, RW, z], 0.006, 4), SV); P.add(rod([-0.24, 0.725, z], [-0.19, 0.74, z * 0.3], 0.006, 4), SV); }
    P.add(rbox(0.012, 0.035, 0.05, 0.004), 0xb81c1c, { p: [xr - RW - 0.03, RW + 0.06, 0] });
    // 前鐵線菜籃
    const B = new Parts(), t0 = [0.14, 0.17], b0 = [0.11, 0.14], ht = 0.22;
    const rect = (hx, hz, y) => [[-hx, y, -hz], [hx, y, -hz], [hx, y, hz], [-hx, y, hz]];
    const rl = (pts, r) => { for (let i = 0; i < 4; i++) B.add(rod(pts[i], pts[(i + 1) % 4], r, 5), SV); };
    rl(rect(t0[0], t0[1], ht), 0.006); rl(rect(b0[0], b0[1], 0), 0.004);
    rl(rect(L(b0[0], t0[0], 0.5), L(b0[1], t0[1], 0.5), ht * 0.5), 0.003);
    for (let i = 0; i <= 7; i++) { const u = -1 + 2 * i / 7; for (const s of [-1, 1]) B.add(rod([s * b0[0], 0, u * b0[1]], [s * t0[0], ht, u * t0[1]], 0.0028, 4, null, true), SV); }
    for (let i = 1; i < 6; i++) { const u = -1 + 2 * i / 6; for (const s of [-1, 1]) B.add(rod([u * b0[0], 0, s * b0[1]], [u * t0[0], ht, s * t0[1]], 0.0028, 4, null, true), SV); B.add(rod([u * b0[0], 0, -b0[1]], [u * b0[0], 0, b0[1]], 0.0028, 4, null, true), SV); }
    P.merge(B, { p: [0.56, 0.78, 0] });
    for (const z of [-0.1, 0.1]) P.add(rod([0.56, 0.78, z], [xf, RW, z * 0.6], 0.005, 4), SV);
    P.add(rod([0.42, 0.9, 0], [0.3, 0.95, 0], 0.006, 4), SV);
    P.add(cyl(0.035, 0.028, 0.05, 10), SV, { p: [0.41, 0.69, 0], r: [0, 0, PI / 2] });
    P.add(rod([-0.25, 0.3, -0.06], [-0.3, 0.0, -0.22], 0.008, 5), SV);
    return P;
  }

  // ---------- 4、14 大理石嵌木椅 ----------
  function marbleChair(ns) {
    const P = new Parts(), W = ns === 1 ? 0.6 : 1.82, D = 0.56, SH = 0.33, H = 0.84, WD = C.rose, zb = -D / 2 + 0.04;
    const sw = (W - 0.12) / ns, xs = []; for (let i = 0; i <= ns; i++) xs.push(-W / 2 + 0.06 + i * sw);
    for (const x of xs) {
      P.add(lathe([[0.03, 0], [0.044, 0.02], [0.038, 0.06], [0.028, 0.12], [0.038, 0.2], [0.042, SH - 0.06]], 10), WD, { p: [x, 0, D / 2 - 0.06], g: 'wood' });
      P.add(rbox(0.056, H - 0.05, 0.05, 0.012), WD, { p: [x, (H - 0.05) / 2, zb], g: 'wood' });
    }
    P.add(sph(0.032, 10, 8), WD, { p: [xs[0], H - 0.04, zb] }); P.add(sph(0.032, 10, 8), WD, { p: [xs[ns], H - 0.04, zb] });
    P.add(rbox(W, 0.055, D, 0.015, 2), WD, { p: [0, SH - 0.0275, 0], g: 'wood' });
    P.add(scallop(W - 0.16, 0.03, 0.035, ns === 1 ? 2 : 6, 0.02), WD, { p: [0, SH - 0.055, D / 2 - 0.045], g: 'wood' });
    for (const s of [-1, 1]) P.add(scallop(D - 0.2, 0.03, 0.03, 2, 0.02), WD, { p: [s * (W / 2 - 0.06), SH - 0.055, 0], r: [0, PI / 2, 0], g: 'wood' });
    for (let i = 0; i < ns; i++) {
      const xc = (xs[i] + xs[i + 1]) / 2, y0 = SH + 0.07, y1 = H - 0.125, hh = y1 - y0;
      P.add(rbox(sw - 0.1, 0.014, D - 0.17, 0.004), C.marble, { p: [xc, SH + 0.003, 0.015], g: 'stone' });
      P.add(rbox(sw - 0.05, 0.04, 0.03, 0.008), WD, { p: [xc, y0 - 0.02, zb], g: 'wood' });
      const w = sw - 0.04, pts = [[-w / 2, 0], [w / 2, 0]]; for (let k = 0; k <= 16; k++) { const x = w / 2 - w * k / 16; pts.push([x, 0.055 + 0.05 * Math.cos(x / w * PI)]); }
      P.add(extr(pts, 0.034, 0.005), WD, { p: [xc, y1, zb], g: 'wood' });
      P.add(rbox(0.23, hh, 0.022, 0.006), WD, { p: [xc, (y0 + y1) / 2, zb], g: 'wood' });
      P.add(cyl(0.085, 0.085, 0.012, 24), C.marble, { p: [xc, (y0 + y1) / 2, zb + 0.012], r: [PI / 2, 0, 0], g: 'stone' });
      P.add(new THREE.TorusGeometry(0.089, 0.008, 5, 24), WD, { p: [xc, (y0 + y1) / 2, zb + 0.014] });
      const g = (sw / 2 - 0.145) / 2.4;
      for (const s of [-1, 1]) for (const k of [1, 2]) P.add(baluster(hh, 0.015), WD, { p: [xc + s * (0.115 + g * k), y0, zb] });
    }
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - 0.035);
      P.add(tube([[x, 0.6, zb], [x, 0.618, -0.05], [x, 0.605, D / 2 - 0.15], [x, 0.54, D / 2 - 0.06], [x, 0.42, D / 2 - 0.05], [x, SH - 0.02, D / 2 - 0.06]], 0.026, 8, 26), WD, { g: 'wood' });
      for (const z of [-0.13, -0.02, 0.09]) P.add(baluster(0.262, 0.015), WD, { p: [x, SH, z] });
    }
    return P;
  }

  // ---------- 5 衣櫃 ----------
  function wardrobe() {
    const P = new Parts(), W = 1.1, D = 0.5, WD = C.old, zf = D / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(turnedLeg(0.1, 0.036), WD, { p: [sx * 0.5, 0, sz * 0.2] });
    P.add(rbox(W, 0.5, D, 0.012, 2), WD, { p: [0, 0.35, 0], g: 'wood' });
    for (const y of [0.235, 0.465]) { P.add(rbox(W - 0.1, 0.2, 0.022, 0.008), WD, { p: [0, y, zf + 0.004], g: 'wood' }); for (const x of [-0.3, 0.3]) cupPull(P, x, y, zf + 0.015); }
    P.add(rbox(W + 0.03, 0.035, D + 0.03, 0.012, 2), WD, { p: [0, 0.6175, 0], g: 'wood' });
    const zu = zf - 0.03;
    P.add(rbox(W, 1.08, D - 0.03, 0.012, 2), WD, { p: [0, 1.175, -0.015], g: 'wood' });
    for (const s of [-1, 1]) {
      const x = s * 0.355;
      P.add(rbox(0.37, 1.02, 0.03, 0.008), WD, { p: [x, 1.175, zu + 0.012], g: 'wood' });
      for (const sy of [-1, 1]) P.add(rbox(0.27, 0.018, 0.008, 0.003), WD, { p: [x, 1.175 + sy * 0.45, zu + 0.03] });
      for (const s2 of [-1, 1]) P.add(rbox(0.018, 0.918, 0.008, 0.003), WD, { p: [x + s2 * 0.135, 1.175, zu + 0.03] });
      P.add(rod([x - s * 0.155, 1.12, zu + 0.04], [x - s * 0.155, 1.24, zu + 0.04], 0.007, 6), C.brass);
      for (const yy of [1.125, 1.235]) P.add(rod([x - s * 0.155, yy, zu + 0.027], [x - s * 0.155, yy, zu + 0.04], 0.005, 5), C.brass);
    }
    P.add(rbox(0.3, 0.62, 0.016, 0.005), WD, { p: [0, 1.37, zu + 0.004], g: 'wood' });
    P.add(rbox(0.24, 0.56, 0.008, 0.003), C.mirror, { p: [0, 1.37, zu + 0.012], g: 'metal' });
    for (const y of [0.99, 0.86]) { P.add(rbox(0.28, 0.11, 0.02, 0.006), WD, { p: [0, y, zu + 0.006], g: 'wood' }); cupPull(P, 0, y, zu + 0.016); }
    P.add(rbox(0.28, 0.1, 0.012, 0.004), WD, { p: [0, 0.72, zu + 0.004], g: 'wood' });
    P.add(rbox(W + 0.06, 0.04, D + 0.03, 0.015, 2), WD, { p: [0, 1.735, 0], g: 'wood' });
    P.add(rbox(W + 0.02, 0.022, D, 0.008), WD, { p: [0, 1.766, 0], g: 'wood' });
    return P;
  }

  // ---------- 6 菜櫥 ----------
  function foodcab() {
    const P = new Parts(), W = 0.79, D = 0.45, H = 1.33, WD = C.old, zf = D / 2 - 0.025;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(rbox(0.045, H - 0.03, 0.045, 0.008), WD, { p: [sx * (W / 2 - 0.0225), (H - 0.03) / 2, sz * (D / 2 - 0.0225)], g: 'wood' });
    P.add(rbox(W + 0.04, 0.03, D + 0.04, 0.01, 2), WD, { p: [0, H - 0.015, 0], g: 'wood' });
    const ph = H - 0.03 - 0.22, pc = 0.22 + ph / 2;
    for (const s of [-1, 1]) { P.add(bx(0.012, ph, D - 0.09), WD, { p: [s * (W / 2 - 0.02), pc, 0], g: 'wood' }); P.add(rbox(0.03, 0.035, D - 0.09, 0.006), WD, { p: [s * (W / 2 - 0.0225), 0.24, 0], g: 'wood' }); }
    P.add(bx(W - 0.09, ph, 0.01), WD, { p: [0, pc, -(D / 2 - 0.02)], g: 'wood' });
    P.add(bx(W - 0.09, 0.012, D - 0.09), WD, { p: [0, 0.235, 0], g: 'wood' });
    for (const y of [0.24, 0.42, 0.62, 1.275]) P.add(rbox(W - 0.09, 0.035, 0.04, 0.006), WD, { p: [0, y, zf], g: 'wood' });
    P.add(rbox(0.03, 0.15, 0.04, 0.006), WD, { p: [0, 0.33, zf], g: 'wood' });
    for (const s of [-1, 1]) {
      P.add(rbox(0.32, 0.135, 0.02, 0.006), WD, { p: [s * 0.178, 0.33, zf + 0.004], g: 'wood' });
      P.add(sph(0.03, 10, 6), C.chrome, { p: [s * 0.178, 0.335, zf + 0.012], s: [1.3, 0.7, 0.6] });
      P.add(rbox(0.345, 0.16, 0.012, 0.004), WD, { p: [s * 0.172, 0.52, zf - (s > 0 ? 0.012 : 0)], g: 'wood' });
      P.add(bx(0.012, 0.05, 0.006), WD, { p: [s * 0.05, 0.52, zf + 0.008 - (s > 0 ? 0.012 : 0)] });
      // 上段紗門
      const x = s * 0.172, z = zf - (s > 0 ? 0.014 : 0), dh = 0.6, dw = 0.35, yc = 0.948;
      P.add(bx(dw - 0.03, dh - 0.03, 0.004), C.green, { p: [x, yc, z - 0.008], g: 'weave', a: 0.2 });
      for (const sy of [-1, 1]) P.add(rbox(dw, 0.032, 0.02, 0.005), WD, { p: [x, yc + sy * (dh / 2 - 0.016), z], g: 'wood' });
      for (const s2 of [-1, 1]) P.add(rbox(0.032, dh, 0.02, 0.005), WD, { p: [x + s2 * (dw / 2 - 0.016), yc, z], g: 'wood' });
      P.add(rbox(dw - 0.06, 0.018, 0.016, 0.004), WD, { p: [x, yc - 0.02, z], g: 'wood' });
      for (const k of [-1, 0, 1]) P.add(rbox(0.014, dh - 0.06, 0.014, 0.004), WD, { p: [x + k * 0.075, yc, z], g: 'wood' });
    }
    return P;
  }

  // ---------- 7 圓形折疊餐桌 ----------
  function roundtable() {
    const P = new Parts(), LG = 0x1e1e1e;
    P.add(lathe([[0, 0.722], [0.735, 0.722], [0.75, 0.73], [0.75, 0.752], [0.74, 0.762], [0, 0.762]], 48), 0xa82a20, { g: 'wood', a: 0.04 });
    P.add(cyl(0.55, 0.55, 0.02, 32, true), LG, { p: [0, 0.712, 0] });
    P.add(cyl(0.16, 0.16, 0.016, 20), LG, { p: [0, 0.77, 0] });
    P.add(lathe([[0, 0.778], [0.44, 0.778], [0.45, 0.784], [0.45, 0.796], [0.44, 0.802], [0, 0.802]], 40), 0xb9d2cb, { g: 'metal' });
    const fr2 = (hz, sx) => {
      for (const z of [-hz, hz]) P.add(rod([-sx * 0.44, 0.02, z], [sx * 0.44, 0.7, z], 0.019, 8), LG);
      P.add(rod([-sx * 0.44, 0.02, -hz - 0.03], [-sx * 0.44, 0.02, hz + 0.03], 0.019, 8), LG);
      P.add(rod([sx * 0.44, 0.7, -hz - 0.02], [sx * 0.44, 0.7, hz + 0.02], 0.019, 8), LG);
      P.add(rod([-sx * 0.2, 0.2, -hz], [-sx * 0.2, 0.2, hz], 0.01, 6), LG);
    };
    fr2(0.38, 1); fr2(0.33, -1);
    P.add(rod([0, 0.36, -0.4], [0, 0.36, 0.4], 0.008, 6), C.chrome);
    return P;
  }

  // ---------- 8 電視櫃（含錄放影機） ----------
  function tvcab() {
    const P = new Parts(), W = 1.67, D = 0.42, H = 0.55, WD = C.honey, zf = D / 2;
    P.add(rbox(W - 0.06, 0.07, D - 0.05, 0.01), C.dark, { p: [0, 0.035, 0], g: 'wood' });
    P.add(rbox(W, 0.025, D, 0.008), WD, { p: [0, 0.0825, 0], g: 'wood' });
    P.add(rbox(W + 0.03, 0.03, D + 0.02, 0.012, 2), WD, { p: [0, H - 0.015, 0], g: 'wood' });
    P.add(rbox(W + 0.01, 0.015, D + 0.006, 0.005), WD, { p: [0, H - 0.0375, 0], g: 'wood' });
    for (const s of [-1, 1]) { P.add(rbox(0.025, 0.41, D, 0.006), WD, { p: [s * (W / 2 - 0.0125), 0.3, 0], g: 'wood' }); P.add(bx(0.02, 0.41, D - 0.03), WD, { p: [s * 0.3, 0.3, 0], g: 'wood' }); }
    P.add(bx(W - 0.05, 0.41, 0.012), WD, { p: [0, 0.3, -zf + 0.01], g: 'wood', t: 0.2 });
    P.add(bx(0.58, 0.015, D - 0.04), WD, { p: [0, 0.31, 0], g: 'wood' });
    // 錄放影機
    P.add(rbox(0.43, 0.09, 0.3, 0.01), 0x2a2a2c, { p: [0, 0.14, 0.03] });
    P.add(bx(0.2, 0.022, 0.004), 0x0c0c0c, { p: [-0.08, 0.155, 0.181] });
    P.add(bx(0.09, 0.02, 0.004), 0x3a5a48, { p: [0.12, 0.155, 0.181] });
    for (let i = 0; i < 5; i++) P.add(bx(0.022, 0.012, 0.006), 0x8a8a8a, { p: [-0.16 + i * 0.035, 0.115, 0.182] });
    P.add(cyl(0.012, 0.012, 0.008, 10), 0x8a8a8a, { p: [0.17, 0.118, 0.182], r: [PI / 2, 0, 0] });
    for (const s of [-1, 1]) for (const k of [0, 1]) {
      const x = s * (0.31 + 0.13 + k * 0.262);
      P.add(rbox(0.257, 0.4, 0.022, 0.008), WD, { p: [x, 0.3, zf - 0.011], g: 'wood' });
      P.add(rbox(0.17, 0.3, 0.012, 0.005), WD, { p: [x, 0.3, zf + 0.004], g: 'wood' });
      P.add(rbox(0.1, 0.22, 0.008, 0.004), WD, { p: [x, 0.3, zf + 0.012], g: 'wood' });
      knob(P, x + (k === 0 ? 1 : -1) * s * 0.105, 0.3, zf + 0.012, 0.012);
    }
    return P;
  }

  // ---------- 9 棉被櫃 ----------
  function quiltcab() {
    const P = new Parts(), W = 1.28, D = 0.61, H = 1.33, WD = C.old, zf = D / 2;
    for (const x of [-0.6, 0, 0.6]) for (const sz of [-1, 1]) P.add(rbox(0.06, 0.1, 0.06, 0.008), WD, { p: [x, 0.05, sz * (zf - 0.04)], g: 'wood' });
    P.add(rbox(W, 0.05, D, 0.01), WD, { p: [0, 0.125, 0], g: 'wood' });
    for (const s of [-1, 1]) { P.add(bx(0.02, 1.13, D - 0.02), WD, { p: [s * (W / 2 - 0.01), 0.715, 0], g: 'wood' }); P.add(rbox(0.05, 1.13, 0.04, 0.008), WD, { p: [s * (W / 2 - 0.025), 0.715, zf - 0.02], g: 'wood' }); }
    P.add(bx(W - 0.02, 1.13, 0.012), WD, { p: [0, 0.715, -zf + 0.01], g: 'wood' });
    P.add(rbox(W + 0.03, 0.035, D + 0.03, 0.012, 2), WD, { p: [0, H - 0.0175, 0], g: 'wood' });
    for (const y of [0.17, 1.275]) P.add(rbox(W - 0.1, 0.04, 0.036, 0.006), WD, { p: [0, y, zf - 0.02], g: 'wood' });
    for (const s of [-1, 1]) {
      const x = s * 0.293, z = zf - (s > 0 ? 0.052 : 0.036);
      P.add(bx(0.6, 1.07, 0.01), WD, { p: [x, 0.722, z], g: 'wood', t: 0.15 });
      for (let i = 0; i < 7; i++) P.add(rbox(0.6, 0.022, 0.014, 0.004), WD, { p: [x, 0.2 + i * 0.174, z + 0.008], g: 'wood' });
      for (const s2 of [-1, 1]) P.add(rbox(0.03, 1.07, 0.018, 0.005), WD, { p: [x + s2 * 0.285, 0.722, z + 0.008], g: 'wood' });
    }
    P.add(cyl(0.012, 0.012, 0.006, 10), C.brass, { p: [0.04, 0.75, zf - 0.02], r: [PI / 2, 0, 0] });
    return P;
  }

  // ---------- 10 腳踏裁縫車 ----------
  function sewing() {
    const P = new Parts(), IR = C.iron, TW = 0x8a5a30;
    const S = new Parts();
    S.add(rod([0, 0, -0.21], [0, 0.72, -0.13], 0.015, 6), IR); S.add(rod([0, 0, 0.21], [0, 0.72, 0.13], 0.015, 6), IR);
    S.add(rod([0, 0.015, -0.24], [0, 0.015, 0.24], 0.016, 6), IR); S.add(rod([0, 0.72, -0.17], [0, 0.72, 0.17], 0.013, 6), IR);
    S.add(rod([0, 0.3, -0.18], [0, 0.3, 0.18], 0.011, 6), IR);
    S.add(rod([0, 0.3, -0.17], [0, 0.71, 0.125], 0.009, 5), IR); S.add(rod([0, 0.3, 0.17], [0, 0.71, -0.125], 0.009, 5), IR);
    S.add(new THREE.TorusGeometry(0.09, 0.01, 5, 20), IR, { p: [0, 0.5, 0], r: [0, PI / 2, 0] });
    S.add(new THREE.TorusGeometry(0.04, 0.008, 5, 14), IR, { p: [0, 0.5, 0], r: [0, PI / 2, 0] });
    S.add(tube([[0, 0.3, -0.17], [0, 0.15, -0.06], [0, 0.15, 0.06], [0, 0.3, 0.17]], 0.009, 5, 14), IR);
    S.add(tube([[0, 0.03, -0.2], [0, 0.2, -0.1], [0, 0.3, -0.02]], 0.007, 5, 8), IR); S.add(tube([[0, 0.03, 0.2], [0, 0.2, 0.1], [0, 0.3, 0.02]], 0.007, 5, 8), IR);
    for (const x of [-0.3, 0.3]) P.merge(S, { p: [x, 0, 0], s: [0.8, 1, 1] });
    P.add(rod([-0.3, 0.3, -0.15], [0.3, 0.68, -0.13], 0.008, 5), IR); P.add(rod([0.3, 0.3, -0.15], [-0.3, 0.68, -0.13], 0.008, 5), IR);
    P.add(rod([-0.3, 0.1, -0.19], [0.3, 0.1, -0.19], 0.01, 6), IR); P.add(rod([-0.3, 0.1, 0.02], [0.3, 0.1, 0.02], 0.008, 6), IR);
    P.add(rbox(0.34, 0.016, 0.25, 0.005), IR, { p: [-0.03, 0.118, 0.02], r: [0.14, 0, 0] });
    for (let i = 0; i < 5; i++) P.add(bx(0.3, 0.006, 0.012), IR, { p: [-0.03, 0.128 + (i - 2) * 0.0065, 0.02 + (i - 2) * 0.045], r: [0.14, 0, 0] });
    // 皮帶輪與連桿、皮帶
    P.add(new THREE.TorusGeometry(0.15, 0.013, 6, 28), IR, { p: [0.22, 0.34, -0.02], r: [0, PI / 2, 0] });
    P.add(cyl(0.03, 0.03, 0.04, 10), IR, { p: [0.22, 0.34, -0.02], r: [0, 0, PI / 2] });
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; P.add(rod([0.22, 0.34, -0.02], [0.22, 0.34 + Math.sin(a) * 0.15, -0.02 + Math.cos(a) * 0.15], 0.007, 4), IR); }
    P.add(rod([0.25, 0.12, 0.1], [0.245, 0.33, 0.04], 0.006, 4), IR);
    P.add(rod([0.22, 0.4, -0.16], [0.225, 0.99, -0.05], 0.003, 4), 0x7a5a3a); P.add(rod([0.22, 0.4, 0.12], [0.225, 0.99, 0.05], 0.003, 4), 0x7a5a3a);
    // 桌面與抽屜
    P.add(rbox(0.9, 0.03, 0.42, 0.01, 2), TW, { p: [0, 0.755, 0], g: 'wood' });
    P.add(rbox(0.5, 0.045, 0.38, 0.008), TW, { p: [0, 0.7175, 0], g: 'wood' });
    for (const s of [-1, 1]) {
      P.add(rbox(0.15, 0.1, 0.36, 0.008), TW, { p: [s * 0.365, 0.69, 0], g: 'wood' });
      P.add(rbox(0.13, 0.08, 0.012, 0.004), TW, { p: [s * 0.365, 0.69, 0.184], g: 'wood' }); knob(P, s * 0.365, 0.69, 0.195, 0.01);
      P.add(rbox(0.03, 0.02, 0.36, 0.006), IR, { p: [s * 0.3, 0.735, 0] });
    }
    P.add(rbox(0.36, 0.04, 0.012, 0.004), TW, { p: [0, 0.715, 0.192], g: 'wood' }); knob(P, 0, 0.715, 0.203, 0.009);
    // 機頭
    const M = 0x141414;
    P.add(rbox(0.38, 0.035, 0.18, 0.015, 2), M, { p: [0.02, 0.7875, 0] });
    P.add(rbox(0.08, 0.2, 0.1, 0.03, 2), M, { p: [0.165, 0.9, 0] });
    P.add(rod([0.19, 0.99, 0], [-0.13, 0.985, 0], 0.04, 12, 0.036), M);
    P.add(rbox(0.07, 0.15, 0.085, 0.025, 2), M, { p: [-0.15, 0.945, 0] });
    P.add(bx(0.006, 0.11, 0.06), C.chrome, { p: [-0.187, 0.94, 0] });
    P.add(rod([-0.15, 0.875, 0.015], [-0.15, 0.812, 0.015], 0.004, 4), C.chrome);
    P.add(rod([-0.165, 0.875, -0.01], [-0.165, 0.825, -0.01], 0.005, 4), C.chrome); P.add(bx(0.03, 0.006, 0.04), C.chrome, { p: [-0.16, 0.822, 0.005] });
    P.add(bx(0.08, 0.004, 0.11), C.chrome, { p: [-0.15, 0.807, 0] });
    P.add(new THREE.TorusGeometry(0.055, 0.013, 6, 20), C.chrome, { p: [0.235, 0.99, 0], r: [0, PI / 2, 0] });
    P.add(cyl(0.045, 0.045, 0.015, 14), M, { p: [0.235, 0.99, 0], r: [0, 0, PI / 2] });
    P.add(rod([0.1, 1.02, 0], [0.1, 1.09, 0], 0.003, 4), C.chrome); P.add(cyl(0.015, 0.015, 0.04, 10), 0xe8e0d0, { p: [0.1, 1.05, 0] });
    P.add(cyl(0.02, 0.02, 0.012, 10), C.chrome, { p: [0.0, 1.028, 0] });
    return P;
  }

  // ---------- 11 梳妝台 ----------
  function dresser() {
    const P = new Parts(), W = 0.8, D = 0.44, WD = C.dark, zf = D / 2, zb = -D / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(turnedLeg(0.47, 0.028), WD, { p: [sx * 0.36, 0, sz * 0.18] });
    for (const s of [-1, 1]) {
      P.add(rbox(0.2, 0.24, D - 0.02, 0.008), WD, { p: [s * 0.3, 0.58, 0], g: 'wood' });
      for (const y of [0.635, 0.525]) { P.add(rbox(0.17, 0.1, 0.016, 0.005), WD, { p: [s * 0.3, y, zf - 0.006], g: 'wood' }); knob(P, s * 0.3, y, zf + 0.008, 0.011); }
      P.add(rbox(0.2, 0.2, 0.17, 0.008), WD, { p: [s * 0.3, 0.825, zb + 0.1], g: 'wood' });
      for (const y of [0.87, 0.78]) { P.add(rbox(0.17, 0.08, 0.014, 0.004), WD, { p: [s * 0.3, y, zb + 0.187], g: 'wood' }); knob(P, s * 0.3, y, zb + 0.2, 0.009); }
      P.add(rbox(0.22, 0.016, 0.19, 0.006), WD, { p: [s * 0.3, 0.933, zb + 0.1], g: 'wood' });
      P.add(baluster(0.56, 0.02, 10), WD, { p: [s * 0.255, 0.94, zb + 0.085] });
      P.add(sph(0.022, 10, 8), WD, { p: [s * 0.255, 1.515, zb + 0.085] });
      P.add(rod([s * 0.255, 1.26, zb + 0.085], [s * 0.2, 1.26, zb + 0.085], 0.008, 6), C.brass);
    }
    P.add(rbox(0.4, 0.09, D - 0.04, 0.006), WD, { p: [0, 0.655, 0], g: 'wood' });
    P.add(rbox(0.36, 0.07, 0.016, 0.005), WD, { p: [0, 0.655, zf - 0.016], g: 'wood' }); for (const x of [-0.1, 0.1]) knob(P, x, 0.655, zf - 0.002, 0.011);
    P.add(scallop(0.4, 0.012, 0.03, 2, 0.016), WD, { p: [0, 0.61, zf - 0.03], g: 'wood' });
    P.add(rbox(W + 0.03, 0.025, D + 0.02, 0.01, 2), WD, { p: [0, 0.7125, 0], g: 'wood' });
    P.add(rbox(0.4, 0.06, 0.15, 0.006), WD, { p: [0, 0.755, zb + 0.09], g: 'wood' }); knob(P, 0, 0.755, zb + 0.17, 0.009);
    // 橢圓鏡
    const cy = 1.26, rx = 0.2, ry = 0.34, ep = []; for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; ep.push([Math.cos(a) * rx, cy + Math.sin(a) * ry, zb + 0.085]); }
    P.add(tube(ep, 0.02, 6, 56, true), WD, { g: 'wood' });
    P.add(cyl(1, 1, 0.01, 32), C.mirror, { p: [0, cy, zb + 0.085], r: [PI / 2, 0, 0], s: [rx, 1, ry], g: 'metal' });
    P.add(scallop(0.16, 0.004, 0.04, 1, 0.02, true), WD, { p: [0, cy + ry + 0.016, zb + 0.085], r: [PI, 0, 0], g: 'wood' });
    return P;
  }

  // ---------- 12 書桌 ----------
  function desk() {
    const P = new Parts(), W = 0.91, D = 0.62, H = 0.77, WD = 0x5c3420, zf = D / 2 - 0.04;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.add(rbox(0.05, H - 0.03, 0.05, 0.008), WD, { p: [sx * (W / 2 - 0.04), (H - 0.03) / 2, sz * (D / 2 - 0.04)], g: 'wood' });
    P.add(rbox(W + 0.02, 0.03, D + 0.02, 0.01, 2), WD, { p: [0, H - 0.015, 0], g: 'wood' });
    P.add(rbox(0.02, 0.12, D - 0.13, 0.005), WD, { p: [-(W / 2 - 0.04), H - 0.09, 0], g: 'wood' });
    P.add(rbox(W - 0.13, 0.12, 0.02, 0.005), WD, { p: [0, H - 0.09, -(D / 2 - 0.04)], g: 'wood' });
    P.add(rbox(0.025, 0.04, D - 0.13, 0.006), WD, { p: [-(W / 2 - 0.04), 0.12, 0], g: 'wood' });
    P.add(rbox(W - 0.13, 0.04, 0.025, 0.006), WD, { p: [0, 0.12, -(D / 2 - 0.04)], g: 'wood' });
    P.add(rbox(0.315, 0.5, D - 0.1, 0.006), WD, { p: [0.2575, 0.49, -0.005], g: 'wood' });
    const ys = [0.665, 0.505, 0.345];
    ys.forEach((y, i) => {
      const out = i === 0 ? 0.17 : 0;
      P.add(rbox(0.29, 0.145, 0.018, 0.005), WD, { p: [0.2575, y, zf + 0.004 + out], g: 'wood' }); cupPull(P, 0.2575, y, zf + 0.013 + out);
      if (out) { for (const s of [-1, 1]) P.add(bx(0.012, 0.11, 0.42), C.pale, { p: [0.2575 + s * 0.135, y - 0.01, zf + out - 0.21], g: 'wood' }); P.add(bx(0.27, 0.008, 0.42), C.pale, { p: [0.2575, y - 0.06, zf + out - 0.21], g: 'wood' }); P.add(bx(0.27, 0.11, 0.01), C.pale, { p: [0.2575, y - 0.01, zf + out - 0.415], g: 'wood' }); }
    });
    P.add(rbox(0.5, 0.09, 0.018, 0.005), WD, { p: [-0.16, H - 0.08, zf + 0.004], g: 'wood' }); for (const x of [-0.3, -0.02]) cupPull(P, x, H - 0.08, zf + 0.013);
    P.add(rbox(0.5, 0.02, 0.03, 0.005), WD, { p: [-0.16, H - 0.135, zf - 0.005], g: 'wood' });
    return P;
  }

  // ---------- 13 大茶几 ----------
  function teatable() {
    const P = new Parts(), W = 1.2, D = 0.6, H = 0.45, WD = C.rose;
    P.add(rbox(W, 0.045, D, 0.018, 2), WD, { p: [0, H - 0.0225, 0], g: 'wood' });
    P.add(rbox(W - 0.2, 0.012, D - 0.16, 0.004), C.marble, { p: [0, H + 0.001, 0], g: 'stone' });
    P.add(rbox(W - 0.05, 0.02, D - 0.05, 0.008), WD, { p: [0, H - 0.055, 0], g: 'wood' });
    for (const s of [-1, 1]) { P.add(scallop(W - 0.22, 0.03, 0.035, 4, 0.02), WD, { p: [0, H - 0.065, s * (D / 2 - 0.06)], g: 'wood' }); P.add(scallop(D - 0.22, 0.03, 0.03, 2, 0.02), WD, { p: [s * (W / 2 - 0.06), H - 0.065, 0], r: [0, PI / 2, 0], g: 'wood' }); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (W / 2 - 0.075), z = sz * (D / 2 - 0.075);
      P.add(rbox(0.085, 0.09, 0.085, 0.02), WD, { p: [x, H - 0.09, z], g: 'wood' });
      P.add(tube([[x, H - 0.1, z], [x + sx * 0.022, 0.29, z + sz * 0.022], [x - sx * 0.012, 0.13, z - sz * 0.012], [x + sx * 0.02, 0.04, z + sz * 0.02]], 0.03, 8, 14), WD, { g: 'wood' });
      P.add(sph(0.042, 10, 8), WD, { p: [x + sx * 0.024, 0.03, z + sz * 0.024], s: [1, 0.72, 1] });
    }
    P.add(rbox(W - 0.2, 0.02, D - 0.18, 0.008), WD, { p: [0, 0.15, 0], g: 'wood' });
    return P;
  }

  // ---------- 15 藤椅 ----------
  function rattan() {
    const P = new Parts(), RT = C.rattan, RD = C.rattanD, r = 0.015, SH = 0.4;
    P.add(tube([[-0.23, 0, -0.27], [-0.24, 0.4, -0.285], [-0.235, 0.7, -0.31], [-0.16, 0.86, -0.33], [0, 0.9, -0.335], [0.16, 0.86, -0.33], [0.235, 0.7, -0.31], [0.24, 0.4, -0.285], [0.23, 0, -0.27]], r, 7, 48), RT, { g: 'wood' });
    for (const s of [-1, 1]) {
      P.add(tube([[s * 0.27, 0, 0.27], [s * 0.285, 0.38, 0.275], [s * 0.3, 0.58, 0.24], [s * 0.3, 0.635, 0.12], [s * 0.285, 0.63, -0.1], [s * 0.245, 0.6, -0.295]], r, 7, 36), RT, { g: 'wood' });
      P.add(new THREE.TorusGeometry(0.075, 0.009, 5, 18), RT, { p: [s * 0.288, 0.5, 0.06], r: [0, PI / 2, 0] });
      P.add(rod([s * 0.285, SH, -0.12], [s * 0.288, 0.625, -0.12], 0.009, 5), RT);
      P.add(rod([s * 0.275, 0.16, 0.265], [s * 0.238, 0.16, -0.275], 0.01, 5), RT);
      for (const pp of [[0.285, 0.6, 0.235], [0.3, 0.63, 0.1], [0.245, 0.6, -0.29], [0.283, SH, 0.275]]) P.add(cyl(0.02, 0.02, 0.035, 8), RD, { p: [s * pp[0], pp[1], pp[2]], r: [pp[1] > 0.59 && pp[2] < 0.2 ? PI / 2 : 0, 0, 0] });
    }
    // 座框、座面編織
    P.add(tube([[-0.28, SH, 0.27], [0.28, SH, 0.27], [0.25, SH, -0.28], [-0.25, SH, -0.28]], 0.016, 7, 40, true), RT, { g: 'wood' });
    P.add(rbox(0.5, 0.012, 0.5, 0.005), RD, { p: [0, SH - 0.006, 0], g: 'weave' });
    for (let i = 0; i < 11; i++) {
      const u = -0.23 + i * 0.046, dy = (i % 2) * 0.004;
      P.add(bx(0.034, 0.008, 0.5), RT, { p: [u, SH + 0.003 + dy, 0], g: 'weave' });
      P.add(bx(0.5, 0.008, 0.034), RT, { p: [0, SH + 0.007 - dy, u], g: 'weave' });
    }
    // 椅背：放射藤條與橫帶
    P.add(tube([[-0.24, SH + 0.03, -0.285], [0, SH + 0.045, -0.3], [0.24, SH + 0.03, -0.285]], 0.011, 6, 12), RT);
    for (let i = -4; i <= 4; i++) {
      const t = i / 4, xt = t * 0.2, yt = 0.895 - 0.06 * t * t - 0.01, zt = -0.335 + 0.006 * t * t;
      P.add(rod([t * 0.14, SH + 0.04, -0.298], [xt, yt, zt], 0.007, 5), RT);
    }
    for (const y of [0.55, 0.7]) { const k = (y - SH) / 0.5; P.add(tube([[-0.24, y, -0.29 - 0.02 * k], [0, y + 0.01, -0.3 - 0.03 * k], [0.24, y, -0.29 - 0.02 * k]], 0.008, 5, 12), RD); }
    for (let i = -3; i <= 3; i++) { const x = i * 0.058; P.add(bx(0.03, 0.14, 0.006), RD, { p: [x, 0.625, -0.31], g: 'weave', r: [0.06, 0, 0] }); }
    // 腳撐
    P.add(tube([[-0.275, 0.16, 0.268], [-0.15, 0.3, 0.272], [0, 0.34, 0.274], [0.15, 0.3, 0.272], [0.275, 0.16, 0.268]], 0.01, 5, 20), RT);
    P.add(rod([-0.238, 0.16, -0.275], [0.238, 0.16, -0.275], 0.01, 5), RT);
    P.add(rod([-0.275, 0.2, 0.268], [0.275, 0.2, 0.268], 0.009, 5), RT);
    return P;
  }

  // ---------- 16 映像管電視 ----------
  function crt() {
    const P = new Parts(), W = 0.52, Hh = 0.44, BK = 0x2c2c2e, y0 = 0.02 + Hh / 2;
    P.add(rbox(W, Hh, 0.11, 0.028, 2), BK, { p: [0, y0, 0.155] });
    const a = 0.2, b = 0.155, yc = y0 + 0.035, sr = [];
    for (let k = 0; k <= 5; k++) { const t = Math.max(k / 5, 0.01); sr.push(ring(24, a * t, a * t, b * t, b * t, 5, (u, v) => V(u, yc + v, 0.212 + 0.03 * (1 - t * t)))); }
    P.add(loft(sr, true, false), 0x56675f, { g: 'metal' });
    for (const s of [-1, 1]) { P.add(rbox(0.43, 0.02, 0.02, 0.008), BK, { p: [0, yc + s * (b + 0.012), 0.212] }); P.add(rbox(0.02, 0.33, 0.02, 0.008), BK, { p: [s * (a + 0.012), yc, 0.212] }); }
    for (let i = 0; i < 6; i++) P.add(rbox(0.022, 0.014, 0.01, 0.003), 0x8a8a8a, { p: [0.03 + i * 0.033, y0 - 0.175, 0.212] });
    P.add(cyl(0.014, 0.014, 0.01, 12), 0x8a2a2a, { p: [0.225, y0 - 0.175, 0.212], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 7; i++) P.add(bx(0.006, 0.03, 0.006), 0x101010, { p: [-0.22 + i * 0.016, y0 - 0.175, 0.211] });
    const bk = [[0.1, 0.25, 0.21], [0.0, 0.245, 0.205], [-0.12, 0.2, 0.17], [-0.24, 0.16, 0.14], [-0.27, 0.14, 0.12]];
    P.add(loft(bk.map(s => ring(20, s[1], s[1], s[2], s[2], 5, (u, v) => V(u, y0 + v * (v > 0 ? 1 : 1) - (0.21 - s[2]) * 0.6, s[0]))), true, true), BK);
    for (const sx of [-1, 1]) for (const z of [0.17, -0.02]) P.add(cyl(0.018, 0.018, 0.02, 8), 0x101010, { p: [sx * 0.2, 0.01, z] });
    P.add(cyl(0.04, 0.05, 0.02, 12), 0x202020, { p: [0, y0 + Hh / 2 + 0.008, 0.08] });
    P.add(rod([0, y0 + Hh / 2 + 0.01, 0.08], [-0.2, y0 + Hh / 2 + 0.36, 0.06], 0.004, 5), C.chrome);
    P.add(rod([0, y0 + Hh / 2 + 0.01, 0.08], [0.17, y0 + Hh / 2 + 0.38, 0.06], 0.004, 5), C.chrome);
    return P;
  }

  // ---------- 17 立扇 ----------
  function fan() {
    const P = new Parts(), BC = 0xdfe6dc, hy = 1.02, R = 0.2;
    P.add(lathe([[0, 0], [0.2, 0], [0.205, 0.012], [0.19, 0.03], [0.1, 0.05], [0.04, 0.075], [0.03, 0.1], [0, 0.1]], 28), BC);
    P.add(rbox(0.14, 0.035, 0.07, 0.012), 0x5a6a62, { p: [0, 0.055, 0.12], r: [-0.25, 0, 0] });
    for (let i = 0; i < 4; i++) P.add(rbox(0.024, 0.016, 0.03, 0.005), i === 0 ? 0xb83a2a : 0xf0f0e8, { p: [-0.045 + i * 0.03, 0.078, 0.125], r: [-0.25, 0, 0] });
    P.add(cyl(0.019, 0.019, 0.56, 12), C.chrome, { p: [0, 0.36, 0] });
    P.add(cyl(0.028, 0.028, 0.05, 12), BC, { p: [0, 0.64, 0] }); P.add(rod([0.02, 0.64, 0], [0.06, 0.64, 0], 0.01, 6), 0x303030);
    P.add(cyl(0.013, 0.013, 0.28, 10), C.chrome, { p: [0, 0.79, 0] });
    P.add(rbox(0.07, 0.11, 0.07, 0.02), BC, { p: [0, 0.94, -0.02] });
    // 馬達殼
    P.add(lathe([[0, 0], [0.04, 0.005], [0.068, 0.04], [0.072, 0.12], [0.06, 0.17], [0.035, 0.19], [0, 0.19]], 18), BC, { p: [0, hy, -0.2], r: [PI / 2, 0, 0] });
    P.add(rod([0, hy + 0.07, -0.1], [0, hy + 0.1, -0.1], 0.008, 6), 0x303030);
    // 扇葉
    P.add(cyl(0.035, 0.03, 0.05, 12), 0x8fb8c8, { p: [0, hy, 0.02], r: [PI / 2, 0, 0] });
    const bl = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * PI * 2; bl.push([0.105 + 0.075 * Math.cos(a) + 0.012 * Math.cos(2 * a), 0.058 * Math.sin(a) + 0.02 * Math.sin(a) * Math.cos(a)]); }
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Matrix4().makeRotationZ(i * PI * 2 / 3 + 0.3).multiply(new THREE.Matrix4().makeRotationX(0.42));
      m.setPosition(0, hy, 0.02);
      P.add(extr(bl, 0.004, 0), 0x8fb8c8, { m: m });
    }
    // 網罩
    for (const s of [1, -1]) {
      const zc = 0.02 + s * 0.002;
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * PI * 2, cs = Math.cos(a), sn = Math.sin(a);
        const p0 = [cs * 0.045, hy + sn * 0.045, zc + s * 0.07], p1 = [cs * 0.14, hy + sn * 0.14, zc + s * 0.06], p2 = [cs * R, hy + sn * R, zc + s * 0.004];
        P.add(rod(p0, p1, 0.0022, 3, null, true), C.chrome); P.add(rod(p1, p2, 0.0022, 3, null, true), C.chrome);
      }
      P.add(new THREE.TorusGeometry(0.14, 0.003, 4, 32), C.chrome, { p: [0, hy, zc + s * 0.06] });
      P.add(new THREE.TorusGeometry(0.045, 0.004, 4, 20), C.chrome, { p: [0, hy, zc + s * 0.07] });
    }
    P.add(new THREE.TorusGeometry(R, 0.007, 6, 40), C.chrome, { p: [0, hy, 0.02] });
    P.add(lathe([[0, 0.012], [0.03, 0.01], [0.047, 0], [0, 0]], 16), 0x4a8aa8, { p: [0, hy, 0.09], r: [PI / 2, 0, 0] });
    return P;
  }

  // ---------- 18 長板凳 ----------
  function bench() {
    const P = new Parts(), WD = C.plank;
    P.add(rbox(1.24, 0.036, 0.25, 0.01, 2), WD, { p: [0, 0.432, 0], g: 'wood', a: 0.14 });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) P.add(rbox(0.045, 0.44, 0.04, 0.008), WD, { p: [sx * 0.47, 0.208, sz * 0.105], r: [-sz * 0.2, 0, sx * 0.1], g: 'wood' });
      P.add(rbox(0.03, 0.04, 0.2, 0.006), WD, { p: [sx * 0.475, 0.16, 0], g: 'wood' });
      P.add(rbox(0.05, 0.05, 0.19, 0.006), WD, { p: [sx * 0.455, 0.39, 0], g: 'wood' });
    }
    P.add(rbox(0.94, 0.04, 0.025, 0.006), WD, { p: [0, 0.16, 0], g: 'wood' });
    return P;
  }

  // ---------- 19 皮箱 ----------
  function suitcase() {
    const P = new Parts(), W = 0.65, D = 0.405, LC = 0x5a341e, MT = 0xb0a070;
    P.add(rbox(W, 0.128, D, 0.03, 2), LC, { p: [0, 0.064, 0], g: 'cloth' });
    P.add(rbox(W - 0.012, 0.012, D - 0.012, 0.004), 0x2a180e, { p: [0, 0.132, 0] });
    P.add(rbox(W, 0.084, D, 0.03, 2), LC, { p: [0, 0.178, 0], g: 'cloth' });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0.022, 0.198]) P.add(sph(0.03, 8, 6), MT, { p: [sx * (W / 2 - 0.027), y + (y < 0.1 ? 0.004 : -0.004), sz * (D / 2 - 0.027)] });
    for (const x of [-0.19, 0.19]) {
      for (const sz of [-1, 1]) P.add(bx(0.04, 0.215, 0.006), 0x3e2212, { p: [x, 0.11, sz * (D / 2 + 0.002)] });
      P.add(bx(0.04, 0.006, D + 0.004), 0x3e2212, { p: [x, 0.222, 0] });
      P.add(rbox(0.05, 0.03, 0.01, 0.003), MT, { p: [x, 0.15, D / 2 + 0.007] });
      P.add(rbox(0.045, 0.05, 0.012, 0.004), MT, { p: [x * 0.55, 0.14, D / 2 + 0.006] });
      P.add(rbox(0.05, 0.03, 0.012, 0.004), MT, { p: [x, 0.132, -D / 2 - 0.004] });
    }
    P.add(tube([[-0.07, 0.11, D / 2 + 0.005], [-0.06, 0.11, D / 2 + 0.05], [0.06, 0.11, D / 2 + 0.05], [0.07, 0.11, D / 2 + 0.005]], 0.011, 6, 16), 0x3e2212);
    for (const x of [-0.07, 0.07]) P.add(rbox(0.03, 0.03, 0.012, 0.004), MT, { p: [x, 0.11, D / 2 + 0.005] });
    return P;
  }

  // ---------- 20 塑膠椅凳 ----------
  function stool() {
    const P = new Parts(), RC = C.red;
    P.add(lathe([[0.025, 0.462], [0.03, 0.478], [0.1, 0.482], [0.145, 0.478], [0.155, 0.466], [0.155, 0.44], [0.148, 0.43], [0.142, 0.44], [0.14, 0.458], [0.03, 0.462], [0.025, 0.462]], 28), RC);
    P.add(cyl(0.148, 0.165, 0.07, 28, true), RC, { p: [0, 0.4, 0], ds: true });
    const Lg = new Parts(); // 槽形斷面塑膠腳（開口朝內）
    Lg.add(rbox(0.072, 0.47, 0.014, 0.005), RC, { p: [0, 0.225, 0.012] });
    for (const s of [-1, 1]) Lg.add(rbox(0.014, 0.47, 0.042, 0.005), RC, { p: [s * 0.03, 0.225, -0.008] });
    Lg.add(rbox(0.085, 0.02, 0.05, 0.006), RC, { p: [0, 0.01, 0] });
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4;
      const m = new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.195, 0, Math.sin(a) * 0.195)
        .multiply(new THREE.Matrix4().makeRotationY(PI / 2 - a)).multiply(new THREE.Matrix4().makeRotationX(-0.13));
      P.merge(Lg, { m: m });
    }
    P.add(cyl(0.163, 0.168, 0.035, 28, true), RC, { p: [0, 0.2, 0], ds: true });
    P.add(cyl(0.05, 0.05, 0.004, 16), 0xa01e16, { p: [0, 0.481, 0] });
    return P;
  }

  // ---------- 21 大同電鍋 ----------
  function ricecooker() {
    const P = new Parts(), GC = 0x8ec49a, BK = 0x181818;
    P.add(lathe([[0, 0], [0.118, 0], [0.124, 0.01], [0.124, 0.03], [0, 0.03]], 28), BK);
    P.add(lathe([[0.122, 0.03], [0.128, 0.05], [0.138, 0.19], [0.15, 0.205], [0.152, 0.213], [0.14, 0.213]], 32), GC, { g: 'metal' });
    P.add(lathe([[0.152, 0.213], [0.15, 0.222], [0.12, 0.243], [0.07, 0.258], [0.02, 0.263], [0, 0.263]], 32), 0xb8b8b4, { g: 'metal' });
    P.add(lathe([[0.012, 0.263], [0.014, 0.275], [0.026, 0.283], [0.026, 0.294], [0.016, 0.3], [0, 0.3]], 14), BK);
    for (const s of [-1, 1]) {
      P.add(tube([[s * 0.14, 0.2, -0.035], [s * 0.178, 0.196, -0.03], [s * 0.178, 0.196, 0.03], [s * 0.14, 0.2, 0.035]], 0.009, 6, 14), BK);
    }
    P.add(rbox(0.065, 0.1, 0.04, 0.012), BK, { p: [0, 0.085, 0.133] });
    P.add(rbox(0.03, 0.012, 0.035, 0.004), 0x303030, { p: [0, 0.07, 0.16], r: [0.4, 0, 0] });
    P.add(sph(0.007, 8, 6), 0xd86020, { p: [0, 0.115, 0.153] });
    P.add(rbox(0.07, 0.018, 0.004, 0.002), 0xe8e8e0, { p: [0, 0.165, 0.137] });
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.5; P.add(cyl(0.012, 0.012, 0.008, 8), BK, { p: [Math.cos(a) * 0.1, -0.004, Math.sin(a) * 0.1] }); }
    P.add(tube([[0, 0.04, -0.125], [0.02, 0.006, -0.19], [0.12, 0.006, -0.24], [0.21, 0.006, -0.17], [0.19, 0.006, -0.06], [0.25, 0.006, 0.02]], 0.005, 5, 36), BK);
    P.add(rbox(0.025, 0.018, 0.035, 0.005), BK, { p: [0.253, 0.009, 0.035], r: [0, -0.3, 0] });
    for (const d of [-0.006, 0.006]) P.add(bx(0.002, 0.008, 0.018), C.brass, { p: [0.262 + d, 0.009, 0.058], r: [0, -0.3, 0] });
    return P;
  }

  // ---------- 22 熱水瓶 ----------
  function thermos() {
    const P = new Parts(), RC = C.red, BD = 0xf0e9d8;
    P.add(lathe([[0, 0], [0.082, 0], [0.088, 0.008], [0.088, 0.03], [0, 0.03]], 24), RC);
    P.add(lathe([[0.086, 0.03], [0.087, 0.15], [0.086, 0.25], [0.08, 0.275]], 24), BD);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; P.add(sph(0.026, 8, 6), 0xc83228, { p: [Math.sin(a) * 0.03, 0.15 + Math.cos(a) * 0.03, 0.08], s: [1, 1, 0.25] }); }
    P.add(sph(0.014, 8, 6), 0xe8c030, { p: [0, 0.15, 0.084], s: [1, 1, 0.4] });
    for (const dd of [[-0.04, 0.09], [0.045, 0.1]]) P.add(sph(0.022, 8, 6), 0x3a7a3a, { p: [dd[0], dd[1], 0.074], s: [1.4, 0.6, 0.25] });
    P.add(lathe([[0.08, 0.275], [0.09, 0.285], [0.09, 0.33], [0.08, 0.355], [0.05, 0.368], [0, 0.37]], 24), RC);
    P.add(cyl(0.04, 0.042, 0.016, 16), 0xf0f0e8, { p: [0, 0.376, 0] });
    P.add(tube([[0, 0.315, 0.082], [0, 0.318, 0.104], [0, 0.3, 0.112]], 0.009, 6, 8), RC);
    P.add(tube([[0, 0.345, -0.075], [0, 0.33, -0.135], [0, 0.2, -0.14], [0, 0.14, -0.086]], 0.011, 6, 18), RC);
    return P;
  }

  // ---------- 23 卡式收錄音機 ----------
  function radio() {
    const P = new Parts(), BD = 0x8a8c8e, BK = 0x1c1c1e, W = 0.5, Hh = 0.24, zf = 0.06;
    P.add(rbox(W, Hh, 0.12, 0.02, 2), BD, { p: [0, Hh / 2, 0] });
    P.add(rbox(W - 0.02, Hh - 0.07, 0.01, 0.004), BK, { p: [0, Hh / 2 - 0.025, zf] });
    for (const s of [-1, 1]) {
      P.add(new THREE.TorusGeometry(0.068, 0.009, 6, 24), BD, { p: [s * 0.16, 0.095, zf + 0.006] });
      P.add(lathe([[0, 0.012], [0.02, 0.01], [0.03, 0.002], [0.06, 0.006], [0.062, 0]], 20), 0x3a3a3c, { p: [s * 0.16, 0.095, zf + 0.004], r: [PI / 2, 0, 0], g: 'weave', a: 0.25 });
    }
    P.add(rbox(0.15, 0.1, 0.012, 0.005), 0x3a3a3c, { p: [0, 0.1, zf + 0.006] });
    P.add(bx(0.1, 0.035, 0.004), 0x9ab0b0, { p: [0, 0.105, zf + 0.013] });
    for (const x of [-0.028, 0.028]) P.add(cyl(0.012, 0.012, 0.004, 10), 0xe0e0d8, { p: [x, 0.105, zf + 0.016], r: [PI / 2, 0, 0] });
    P.add(rbox(0.3, 0.03, 0.006, 0.002), 0xe6e2c8, { p: [-0.05, 0.205, zf + 0.002] });
    P.add(bx(0.004, 0.028, 0.004), 0xc02020, { p: [-0.02, 0.205, zf + 0.006] });
    for (const x of [0.16, 0.21]) P.add(cyl(0.016, 0.016, 0.02, 12), 0x303030, { p: [x, 0.205, zf + 0.01], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) P.add(rbox(0.026, 0.012, 0.03, 0.004), i === 0 ? 0xb83a2a : 0xd8d8d0, { p: [-0.075 + i * 0.03, Hh + 0.004, 0.03] });
    P.add(tube([[-0.23, 0.2, -0.01], [-0.235, 0.3, -0.01], [-0.19, 0.325, -0.01], [0.19, 0.325, -0.01], [0.235, 0.3, -0.01], [0.23, 0.2, -0.01]], 0.011, 6, 28), 0x505254);
    P.add(rod([0.2, Hh, -0.045], [0.08, Hh + 0.3, -0.05], 0.004, 5, 0.0025), C.chrome);
    P.add(sph(0.006, 6, 5), C.chrome, { p: [0.08, Hh + 0.3, -0.05] });
    return P;
  }

  // ---------- 24 轉盤電話 ----------
  function phone() {
    const P = new Parts(), BC = 0xc86a28, DK = 0x1a1a1a;
    const pr = [[-0.1, 0], [0.1, 0], [0.103, 0.028], [0.06, 0.07], [-0.015, 0.1], [-0.098, 0.098]];
    P.add(extr(pr, 0.19, 0.012), BC, { r: [0, -PI / 2, 0] });
    // 斜面撥號盤
    const sl = Math.atan2(0.03, 0.075), dc = [0, 0.094, 0.027];
    const mm = new THREE.Matrix4().compose(V(dc[0], dc[1], dc[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(sl, 0, 0)), V(1, 1, 1));
    const Dl = new Parts();
    Dl.add(cyl(0.068, 0.07, 0.008, 28), 0xe8e4d8, { p: [0, 0.004, 0] });
    Dl.add(cyl(0.064, 0.066, 0.006, 28), 0xd8d8d0, { p: [0, 0.011, 0], g: 'metal' });
    for (let i = 0; i < 10; i++) { const a = -0.6 + i * 0.5; Dl.add(cyl(0.0095, 0.0095, 0.004, 8), 0x2a2a2a, { p: [Math.sin(a) * 0.048, 0.0135, -Math.cos(a) * 0.048] }); }
    Dl.add(cyl(0.026, 0.026, 0.005, 16), 0xf4f0e0, { p: [0, 0.0145, 0] });
    Dl.add(rod([0.05, 0.014, 0.04], [0.068, 0.02, 0.05], 0.003, 4), C.chrome);
    P.merge(Dl, { m: mm });
    // 叉架與聽筒
    for (const s of [-1, 1]) for (const z of [-0.085, -0.035]) P.add(rbox(0.018, 0.03, 0.014, 0.005), BC, { p: [s * 0.062, 0.118, z] });
    P.add(tube([[-0.095, 0.142, -0.06], [-0.05, 0.156, -0.06], [0.05, 0.156, -0.06], [0.095, 0.142, -0.06]], 0.017, 8, 16), BC);
    for (const s of [-1, 1]) P.add(lathe([[0, 0], [0.027, 0.002], [0.034, 0.012], [0.034, 0.03], [0.022, 0.044], [0, 0.046]], 16), BC, { p: [s * 0.1, 0.108, -0.06] });
    // 螺旋捲線
    const hp = [], N = 150;
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = t * PI * 2 * 15;
      const bxp = -0.14 - 0.03 * Math.sin(t * PI), byp = L(0.11, 0.012, Math.min(1, t * 3)), bzp = L(-0.06, 0.09, t);
      hp.push([bxp + Math.cos(a) * 0.008, byp + Math.sin(a) * 0.008, bzp]);
    }
    P.add(tube(hp, 0.0028, 4, N * 2), DK);
    P.add(rod([-0.1, 0.11, -0.06], [-0.135, 0.11, -0.06], 0.004, 4), DK);
    P.add(rod([-0.135, 0.015, 0.09], [-0.097, 0.02, 0.07], 0.004, 4), DK);
    P.add(tube([[0.02, 0.02, -0.1], [0.04, 0.005, -0.15], [0.1, 0.005, -0.17]], 0.003, 4, 10), DK);
    return P;
  }

  // ---------- 25 壁鐘 ----------
  function clock() {
    const P = new Parts(), WD = C.dark, cy = 0.4, zf = 0.035;
    P.add(lathe([[0, 0], [0.165, 0], [0.17, 0.02], [0.16, 0.045], [0.145, 0.06], [0.135, 0.05], [0.13, 0.035], [0, 0.035]], 32), WD, { p: [0, cy, -0.035], r: [PI / 2, 0, 0], g: 'wood' });
    P.add(cyl(0.13, 0.13, 0.004, 32), 0xf0ead8, { p: [0, cy, 0.002], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; P.add(bx(i % 3 ? 0.006 : 0.01, i % 3 ? 0.02 : 0.03, 0.003), 0x1a1a1a, { p: [Math.sin(a) * 0.108, cy + Math.cos(a) * 0.108, 0.005], r: [0, 0, -a] }); }
    P.add(bx(0.008, 0.07, 0.003), 0x1a1a1a, { p: [0.022, cy + 0.022, 0.007], r: [0, 0, -0.8] });
    P.add(bx(0.006, 0.1, 0.003), 0x1a1a1a, { p: [-0.02, cy + 0.045, 0.009], r: [0, 0, 0.42] });
    P.add(cyl(0.008, 0.008, 0.008, 10), C.brass, { p: [0, cy, 0.008], r: [PI / 2, 0, 0] });
    // 鐘擺箱
    P.add(rbox(0.2, 0.25, 0.07, 0.008), WD, { p: [0, 0.135, -0.0], g: 'wood' });
    P.add(bx(0.14, 0.18, 0.004), 0x2a1a12, { p: [0, 0.14, zf] });
    for (const s of [-1, 1]) { P.add(rbox(0.018, 0.2, 0.012, 0.004), WD, { p: [s * 0.075, 0.14, zf + 0.004] }); P.add(rbox(0.168, 0.018, 0.012, 0.004), WD, { p: [0, 0.14 + s * 0.095, zf + 0.004] }); }
    P.add(rod([0, 0.25, zf + 0.004], [0.012, 0.12, zf + 0.004], 0.003, 4), C.brass);
    P.add(cyl(0.03, 0.03, 0.006, 16), C.brass, { p: [0.014, 0.1, zf + 0.005], r: [PI / 2, 0, 0] });
    P.add(scallop(0.18, 0.004, 0.03, 1, 0.05, true), WD, { p: [0, 0.012, 0], g: 'wood' });
    P.add(sph(0.016, 8, 6), WD, { p: [0, -0.026, 0] });
    P.add(scallop(0.1, 0.004, 0.03, 1, 0.03, true), WD, { p: [0, cy + 0.163, -0.01], r: [PI, 0, 0] });
    return P;
  }

  // ---------- 26 搪瓷臉盆 ----------
  function basin() {
    const P = new Parts();
    P.add(lathe([[0, 0], [0.108, 0], [0.115, 0.006], [0.172, 0.104], [0.18, 0.112], [0.172, 0.11], [0.164, 0.102], [0.11, 0.012], [0.1, 0.007], [0, 0.007]], 36), 0xf2efe4);
    P.add(new THREE.TorusGeometry(0.178, 0.005, 6, 36), 0xc02a22, { p: [0, 0.112, 0], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; P.add(sph(0.022, 8, 5), 0xc83228, { p: [Math.cos(a) * 0.03, 0.008, Math.sin(a) * 0.03], s: [1, 0.12, 1] }); }
    P.add(sph(0.014, 8, 5), 0xe8c030, { p: [0, 0.009, 0], s: [1, 0.15, 1] });
    for (const a of [0.8, 2.6, 4.4]) P.add(sph(0.02, 8, 5), 0x3a7a3a, { p: [Math.cos(a) * 0.065, 0.008, Math.sin(a) * 0.065], s: [1.5, 0.12, 0.7], r: [0, -a, 0] });
    return P;
  }

  // ---------- 27 掃帚與竹掃把 ----------
  function brooms() {
    const P = new Parts();
    const A = new Parts(), BM = C.bamboo;
    A.add(cyl(0.013, 0.016, 1.05, 8), BM, { p: [0, 0.975, 0], g: 'wood' });
    for (let i = 0; i < 5; i++) A.add(new THREE.TorusGeometry(0.0165, 0.003, 4, 10), 0x8a7038, { p: [0, 0.6 + i * 0.21, 0], r: [PI / 2, 0, 0] });
    for (const y of [0.5, 0.42]) A.add(cyl(0.034, 0.04, 0.025, 10), 0x6a5a30, { p: [0, y, 0] });
    for (let i = 0; i < 46; i++) {
      const u = h3(i, 1, 2) * 2 - 1, w = h3(i, 5, 9) * 2 - 1, k = h3(i, 7, 3);
      const top = [u * 0.025, 0.55 - k * 0.06, w * 0.02], mid = [u * 0.12 + w * 0.01, 0.28, w * 0.045], end = [u * 0.26 + (h3(i, 2, 2) - 0.5) * 0.05, 0.0 + k * 0.05, w * 0.07 + 0.03 * u * u];
      A.add(rod(top, mid, 0.004, 3, 0.003, true), 0x8a6a3a); A.add(rod(mid, end, 0.003, 3, 0.0015, true), 0x8a6a3a);
    }
    P.merge(A, { p: [-0.12, 0, 0], r: [-0.14, 0, 0.04] });
    const Bp = new Parts(), RD = C.reed;
    Bp.add(cyl(0.02, 0.024, 0.34, 8), RD, { p: [0, 0.62, 0], g: 'wood' });
    for (let i = 0; i < 5; i++) Bp.add(new THREE.TorusGeometry(0.024, 0.003, 4, 10), 0x505050, { p: [0, 0.48 + i * 0.07, 0], r: [PI / 2, 0, 0] });
    Bp.add(new THREE.TorusGeometry(0.02, 0.003, 4, 10), 0x8a6a3a, { p: [0, 0.81, 0] });
    for (let i = 0; i < 56; i++) {
      const u = (i / 55) * 2 - 1, w = h3(i, 4, 4) * 2 - 1, k = h3(i, 8, 1);
      const top = [u * 0.018, 0.47, w * 0.012], mid = [u * 0.1, 0.24, w * 0.022], end = [u * 0.17 + (k - 0.5) * 0.03, k * 0.04, w * 0.03];
      Bp.add(rod(top, mid, 0.0045, 3, 0.004, true), RD); Bp.add(rod(mid, end, 0.004, 3, 0.006, true), 0xd8c488);
    }
    for (const y of [0.36, 0.3]) Bp.add(rbox(0.2 + (0.36 - y) * 0.6, 0.008, 0.05, 0.003), 0x8a3a2a, { p: [0, y, 0] });
    P.merge(Bp, { p: [0.28, 0, 0.02], r: [-0.2, 0, -0.05] });
    return P;
  }

  // ---------- 28 竹竿曬衣架與衣物 ----------
  function clothTube(o) {
    const m = o.rings || 9, n = o.n || 18, rings = [], ph = o.ph || 0, A = o.fold == null ? 0.02 : o.fold;
    const cxf = typeof o.cx === 'function' ? o.cx : () => (o.cx || 0), czf = typeof o.cz === 'function' ? o.cz : () => (o.cz || 0);
    for (let i = 0; i <= m; i++) {
      const t = i / m, y = o.top + (o.bot - o.top) * t, hw = o.w(t), hd = o.d(t), rg = [];
      for (let j = 0; j < n; j++) {
        const a = j / n * PI * 2, cs = Math.cos(a), sn = Math.sin(a);
        const x = hw * sp(cs, 3) * (1 + 0.04 * Math.sin(t * 7 + ph));
        const z = hd * sn * (1 + 0.25 * t * Math.sin(a * 3 + ph)) + A * (0.25 + t) * Math.sin((o.k || 5) * cs * 1.6 + ph + t * 2.5);
        const yy = y + (i === m ? 0.012 * Math.sin(a * 3 + ph) : 0) - (o.slope || 0) * Math.abs(x) * (1 - t * 0.8);
        rg.push(V(cxf(t) + x, yy, czf(t) + z));
      }
      rings.push(rg);
    }
    return loft(rings, true, false);
  }
  function clothSleeve(x0, x1, top, r, droop, ph, zc) {
    const m = 7, n = 12, rings = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, x = L(x0, x1, t), ry = r * (1 + 0.18 * Math.sin(t * 9 + ph)), rz = r * 0.5 * (1 + 0.2 * Math.cos(t * 7 + ph)), cy = top - ry - droop * t * t, rg = [];
      for (let j = 0; j < n; j++) { const a = j / n * PI * 2; rg.push(V(x + 0.01 * Math.sin(a * 2 + ph), cy + ry * Math.sin(a) * (1 + 0.12 * Math.sin(a * 3 + ph + t * 4)), (zc || 0) + rz * Math.cos(a) + 0.012 * Math.sin(t * 8 + ph))); }
      rings.push(rg);
    }
    return loft(rings, true, false);
  }
  function clothesline() {
    const P = new Parts(), PY = 1.02, WALL = -0.3, ST = 0xb4b6b8;
    P.add(cyl(0.02, 0.022, 3.0, 10), C.bamboo, { p: [0, PY, 0], r: [0, 0, PI / 2], g: 'wood' });
    for (let i = 0; i < 9; i++) P.add(new THREE.TorusGeometry(0.0225, 0.003, 4, 10), 0x8a7038, { p: [-1.4 + i * 0.35, PY, 0], r: [0, PI / 2, 0] });
    for (const x of [-1.42, 1.42]) {
      P.add(rbox(0.03, 0.4, 0.008, 0.003), ST, { p: [x, PY - 0.17, WALL + 0.004] });
      P.add(rod([x, PY - 0.03, WALL], [x, PY - 0.03, 0.26], 0.009, 6), ST);
      P.add(rod([x, PY - 0.35, WALL + 0.005], [x, PY - 0.035, 0.2], 0.008, 6), ST);
      for (const z of [-0.16, 0, 0.16]) P.add(tube([[x, PY + 0.01, z - 0.03], [x, PY - 0.03, z - 0.025], [x, PY - 0.03, z + 0.025], [x, PY + 0.01, z + 0.03]], 0.005, 5, 10), ST);
      for (const y of [PY - 0.02, PY - 0.33]) P.add(cyl(0.008, 0.008, 0.006, 8), 0x707070, { p: [x, y, WALL + 0.01], r: [PI / 2, 0, 0] });
    }
    const top = PY + 0.024;
    const shirt = (cx, hw, len, col, sl, ph) => {
      P.add(clothTube({ top: top, bot: top - len, cx: cx, w: t => hw * (0.92 + 0.12 * t), d: t => 0.004 + 0.05 * Math.min(1, t * 3), ph: ph, k: 5 }), col, { g: 'cloth', ds: true });
      for (const s of [-1, 1]) P.add(clothSleeve(cx + s * hw * 0.85, cx + s * (hw + sl), top, 0.062, 0.05, ph + s, 0), col, { g: 'cloth', ds: true });
      P.add(new THREE.TorusGeometry(0.055, 0.012, 5, 14), col, { p: [cx, top - 0.02, 0.012], r: [0.9, 0, 0], s: [1, 1, 0.6], g: 'cloth' });
    };
    shirt(-0.85, 0.21, 0.66, 0xdfe5ee, 0.3, 0.3);
    for (let i = 0; i < 5; i++) P.add(sph(0.007, 6, 4), 0xf4f4f0, { p: [-0.85, top - 0.12 - i * 0.11, 0.058] });
    shirt(0.2, 0.2, 0.58, 0xe9e2c8, 0.12, 1.7);
    // 長褲（夾在竹竿下）
    const px = 0.72, pt = PY - 0.03, PC = 0x3c4a66;
    P.add(clothTube({ top: pt, bot: pt - 0.3, cx: px, w: t => 0.17 + 0.04 * t, d: t => 0.012 + 0.04 * Math.min(1, t * 2.5), ph: 2.2, k: 4 }), PC, { g: 'cloth', ds: true });
    for (const s of [-1, 1]) P.add(clothTube({ top: pt - 0.29, bot: pt - 0.95, cx: t => px + s * (0.105 + 0.015 * t), w: t => 0.105 - 0.02 * t, d: t => 0.045 - 0.008 * t, ph: 3 + s, k: 3, fold: 0.014, n: 14 }), PC, { g: 'cloth', ds: true });
    P.add(rbox(0.345, 0.035, 0.02, 0.006), PC, { p: [px, pt - 0.012, 0] });
    for (const dx of [-0.1, 0.1]) { P.add(rbox(0.014, 0.075, 0.03, 0.004), 0xd0b070, { p: [px + dx, PY - 0.005, 0], g: 'wood' }); }
    // 毛巾（披掛）
    const tw = (cx, w, lf, lb, col, ph) => {
      const path = []; for (let i = 0; i <= 6; i++) path.push([top - 0.024 - lf + lf * i / 6, 0.03, 1 - i / 6]);
      for (let i = 1; i < 5; i++) { const a = i / 5 * PI; path.push([top - 0.024 + Math.sin(a) * 0.03, Math.cos(a) * 0.03, 0]); }
      for (let i = 0; i <= 5; i++) path.push([top - 0.024 - lb * i / 5, -0.03, i / 5]);
      const rings = path.map(pp => { const rg = []; for (let j = 0; j <= 12; j++) { const u = j / 12 - 0.5; rg.push(V(cx + u * w * (1 - 0.06 * pp[2] * Math.sin(ph)), pp[0] + 0.008 * pp[2] * Math.sin(u * 9 + ph), pp[1] + (pp[1] > 0 ? 1 : -1) * 0.02 * pp[2] + 0.022 * pp[2] * Math.sin(u * 14 + ph))); } return rg; });
      P.add(loft(rings, false, false), col, { g: 'cloth', ds: true });
    };
    tw(-0.21, 0.22, 0.42, 0.3, 0xd9a0a0, 0.5);
    // 衣架上的襯衫
    const hx = 1.14, hy = PY - 0.2, HC = 0x9fb7cf;
    P.add(tube([[hx + 0.02, PY + 0.022, 0], [hx, PY + 0.03, 0], [hx - 0.02, PY + 0.015, 0], [hx, PY - 0.03, 0], [hx, hy + 0.06, 0]], 0.004, 5, 14), ST);
    P.add(tube([[hx - 0.2, hy - 0.02, 0], [hx, hy + 0.06, 0], [hx + 0.2, hy - 0.02, 0]], 0.005, 5, 10), ST);
    P.add(clothTube({ top: hy + 0.055, bot: hy - 0.6, cx: hx, w: t => 0.21 * (0.95 + 0.1 * t), d: t => 0.012 + 0.05 * Math.min(1, t * 3), slope: 0.36, ph: 4.2, k: 5 }), HC, { g: 'cloth', ds: true });
    for (const s of [-1, 1]) P.add(clothTube({ top: hy - 0.01, bot: hy - 0.5, cx: t => hx + s * (0.215 + 0.05 * t), w: t => 0.06 - 0.012 * t, d: t => 0.04 - 0.008 * t, ph: 5 + s, k: 3, fold: 0.012, n: 12, rings: 7 }), HC, { g: 'cloth', ds: true });
    P.add(new THREE.TorusGeometry(0.05, 0.012, 5, 14), HC, { p: [hx, hy + 0.05, 0.01], r: [1.0, 0, 0], s: [1, 1, 0.6], g: 'cloth' });
    return P;
  }

  // ---------- 清單 ----------
  const defs = [
    ['wolf125', '三陽野狼 125', '大', wolf125], ['scooter', '四行程速克達', '大', scooter], ['ladybike', '淑女車', '大', ladybike],
    ['marble3', '大理石嵌木三人椅', '大', () => marbleChair(3)], ['wardrobe', '木製衣櫃（合櫥）', '大', wardrobe], ['foodcab', '木製菜櫥', '大', foodcab],
    ['roundtable', '圓形折疊餐桌', '大', roundtable], ['tvcab', '電視櫃（含錄放影機）', '大', tvcab], ['quiltcab', '木製棉被櫃', '大', quiltcab],
    ['sewing', '腳踏裁縫車', '中', sewing], ['dresser', '梳妝台', '中', dresser], ['desk', '書桌', '中', desk], ['teatable', '大茶几', '中', teatable],
    ['marble1', '大理石嵌木單人椅', '中', () => marbleChair(1)], ['rattan', '藤椅', '中', rattan], ['crt', '映像管電視', '中', crt], ['fan', '立扇', '中', fan],
    ['bench', '木長板凳', '中', bench], ['suitcase', '皮箱', '中', suitcase],
    ['stool', '塑膠椅凳', '小', stool], ['ricecooker', '大同電鍋', '小', ricecooker], ['thermos', '熱水瓶', '小', thermos], ['radio', '卡式收錄音機', '小', radio],
    ['phone', '轉盤電話', '小', phone], ['clock', '壁鐘', '小', clock], ['basin', '搪瓷臉盆', '小', basin], ['brooms', '掃帚與竹掃把', '小', brooms],
    ['clothesline', '竹竿曬衣架與衣物', '掛牆', clothesline]
  ];
  return defs.map(d => { const b = d[3]().build(); return { id: d[0], name: d[1], cat: d[2], size: b.size, tris: b.tris, geometry: b.geometry }; });
}
root.buildFurnitureTW90 = buildFurnitureTW90;
})(typeof window !== 'undefined' ? window : this);
