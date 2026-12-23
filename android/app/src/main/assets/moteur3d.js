/* The two engines in wireframe with hidden lines removed, read on the user's own photos (hood open).
   Every visible part is placed by its pixels on the photo: Q(px, py, z) = the point at height z seen at that pixel.
   Parts nobody sees on the photos (under the others) are simple volumes at their usual place.
   Written in [u, v, z]: u = distance from the front bumper, v to the driver's side, z up, metres. */
"use strict";
const CAM_MOTEUR = { // eye, yaw, pitch, roll, focal and centre in pixels of the enlarged photo, its size
  "107": { e: [.07, -.05, 1.39], ya: 0, pi: .873, ro: 0, f: 1200, c: [800, 451], t: [1600, 902] },
  "panda": { e: [-1.2598, -.0508, 1.9733], ya: .0144, pi: .5645, ro: 0, f: 2578, c: [825, 506], t: [1700, 950] },
};
function camMoteur(id) {
  const C = typeof id === "string" ? CAM_MOTEUR[id] : id, cy = Math.cos(C.ya), sy = Math.sin(C.ya), cp = Math.cos(C.pi), sp = Math.sin(C.pi);
  const F = [cp * cy, cp * sy, -sp], r0 = [-sy, cy, 0], u0 = [sp * cy, sp * sy, cp], cr = Math.cos(C.ro), sr = Math.sin(C.ro), R = r0.map((x, k) => x * cr + u0[k] * sr), U = u0.map((x, k) => x * cr - r0[k] * sr), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return { ...C,
    P: p => { const d = [0, 1, 2].map(k => p[k] - C.e[k]), z = dot(d, F); return [C.c[0] + C.f * dot(d, R) / z, C.c[1] - C.f * dot(d, U) / z, z]; },
    Q: (x, y, z) => { const a = (x - C.c[0]) / C.f, b = -(y - C.c[1]) / C.f, d = [0, 1, 2].map(k => F[k] + a * R[k] + b * U[k]), t = (z - C.e[2]) / d[2]; return [C.e[0] + d[0] * t, C.e[1] + d[1] * t, z]; },
    K: (x, y, u) => { const a = (x - C.c[0]) / C.f, b = -(y - C.c[1]) / C.f, d = [0, 1, 2].map(k => F[k] + a * R[k] + b * U[k]), t = (u - C.e[0]) / d[0]; return [u, C.e[1] + d[1] * t, C.e[2] + d[2] * t]; } };
}
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  uni: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, mix: (a, b, t) => a.map((x, k) => x + (b[k] - x) * t) };

/* ---- volumes. Faces: { q: points, n, c, e: [[other face or -1, kind]], id, lay }; kind 2 = edge, 1 = fine wire, 0 = none */
function atelier(seul) { // seul: only the solids built after zone(seul), plus floor and walls
  let zone = null; const saute = o => seul && zone !== seul && !(o && o.lay);
  const F = [], L = [], V0 = [], AR = [];
  // triangles of a face (concave ones too), by cutting ears
  function triangles(pts, n) {
    const k = [0, 1, 2].sort((a, b) => Math.abs(n[b]) - Math.abs(n[a]))[0], u = (k + 1) % 3, v = (k + 2) % 3, s = Math.sign(n[k]) || 1, ix = pts.map((_, i) => i), out = [];
    const ar = (a, b, c) => s * ((pts[b][u] - pts[a][u]) * (pts[c][v] - pts[a][v]) - (pts[b][v] - pts[a][v]) * (pts[c][u] - pts[a][u]));
    let tours = 0;
    while (ix.length > 3 && tours++ < 400) { let ok = false;
      for (let i = 0; i < ix.length; i++) { const a = ix[(i + ix.length - 1) % ix.length], b = ix[i], c = ix[(i + 1) % ix.length], S = ar(a, b, c); if (S < 0) continue;
        if (S > 1e-12 && ix.some(p => p !== a && p !== b && p !== c && ar(a, b, p) > 1e-12 && ar(b, c, p) > 1e-12 && ar(c, a, p) > 1e-12)) continue;
        out.push([a, b, c]); ix.splice(i, 1); ok = true; break; }
      if (!ok) break; }
    for (let i = 1; i < ix.length - 1; i++) out.push([ix[0], ix[i], ix[i + 1]]);
    return out;
  }
  function solide(V, faces, id, o = {}) {
    if (saute(o)) return;
    const N = [], base = F.length, v0 = V0.length; let vol = 0; V0.push(...V);
    for (const f of faces) { // Newell normal, volume sign
      let n = [0, 0, 0]; f.i.forEach((a, k) => { const p = V[a], q = V[f.i[(k + 1) % f.i.length]]; n = [n[0] + (p[1] - q[1]) * (p[2] + q[2]), n[1] + (p[2] - q[2]) * (p[0] + q[0]), n[2] + (p[0] - q[0]) * (p[1] + q[1])]; });
      const c = f.i.reduce((t, a) => v3.add(t, V[a]), [0, 0, 0]).map(x => x / f.i.length); vol += v3.dot(n, c); N.push([v3.uni(n), c]);
    }
    const s = vol < 0 ? -1 : 1, E = new Map();
    faces.forEach((f, k) => f.i.forEach((a, j) => { const b = f.i[(j + 1) % f.i.length], key = a < b ? a + "," + b : b + "," + a; E.has(key) ? E.get(key).push(k) : E.set(key, [k]); }));
    faces.forEach((f, k) => { const n = N[k][0].map(x => x * s);
      F.push({ i: f.i.map(a => a + v0), t: triangles(f.i.map(a => V[a]), N[k][0]).map(q => q.map(a => f.i[a] + v0)), n, c: N[k][1], id: id || null, lay: o.lay || 0, ds: !!o.ds });
      f.i.forEach((a, j) => { const b = f.i[(j + 1) % f.i.length], g = E.get(a < b ? a + "," + b : b + "," + a).find(x => x !== k), w = f.w ? f.w[j] : 1;
        if (g === undefined) AR.push([a + v0, b + v0, base + k, -1, 2]);
        else if (g > k) { const h = faces[g], m = h.i.indexOf(b), w2 = h.w ? h.w[h.i[(m + 1) % h.i.length] === a ? m : h.i.indexOf(a)] : 1; AR.push([a + v0, b + v0, base + k, base + g, v3.dot(N[k][0], N[g][0]) < (o.vif === undefined ? .8 : o.vif) || w === 2 || w2 === 2 ? 2 : Math.max(w, w2)]); } }); });
  }
  const arrondi = (pts, r) => { if (!r) return pts; const o = [], n = pts.length; // round the corners of an outline
    pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], la = Math.hypot(...v3.sub(a, p)), lb = Math.hypot(...v3.sub(b, p)), s = v3.add(p, v3.uni(v3.sub(a, p)), Math.min(r, la * .45)), e = v3.add(p, v3.uni(v3.sub(b, p)), Math.min(r, lb * .45));
      for (const t of [0, .33, .67, 1]) o.push(v3.mix(v3.mix(s, p, t), v3.mix(p, e, t), t)); }); return o; };
  // a block with this top outline, going down to zb; b = rounding of the top edge, r = of the corners
  function bloc(pts, zb, id, o = {}) {
    const top = arrondi(pts, o.r || 0), n = top.length, c = top.reduce((t, p) => v3.add(t, p), [0, 0, 0]).map(x => x / n), b = o.b || 0, V = [], faces = [];
    const R = [];
    const inset = d => top.map(p => { const w = v3.sub(p, c), l = Math.hypot(w[0], w[1]) || 1; return [p[0] - w[0] / l * d, p[1] - w[1] / l * d, p[2]]; });
    if (b) { R.push(inset(b)); R.push(inset(b * .3).map(p => [p[0], p[1], p[2] - b * .3])); }
    R.push(top.map(p => [p[0], p[1], p[2] - b]));
    const ev = o.ev || 0; R.push(top.map(p => { const w = v3.sub(p, c), l = Math.hypot(w[0], w[1]) || 1; return [p[0] + w[0] / l * ev, p[1] + w[1] / l * ev, zb]; }));
    R.forEach(r => V.push(...r));
    faces.push({ i: R[0].map((_, i) => i).reverse(), w: R[0].map(() => b ? 1 : 2) });
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = !(o.r) || i % 4 === 0; faces.push({ i: [k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i], w: [1, o.r || o.lisse ? 0 : 2, k === R.length - 2 ? 2 : 1, l && o.r ? 1 : o.r || o.lisse ? 0 : 2] }); }
    faces.push({ i: R[0].map((_, i) => (R.length - 1) * n + i), w: R[0].map(() => 2) });
    solide(V, faces, id, { ...o, vif: o.r ? .55 : .8 });
  }
  const lisser = (p, m) => { if (p.length < 3) return p; const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < m; k++) { const t = k / m; o.push(b.map((x, j) => .5 * (2 * x + (c[j] - a[j]) * t + (2 * a[j] - 5 * x + 4 * c[j] - d[j]) * t * t + (3 * x - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } o.push(p[p.length - 1]); return o; };
  // a pipe along points; r one radius or one per point; ann = step in metres between rings (bellows if creux)
  function tuyau(pts, r, id, o = {}) {
    let c = lisser(pts, o.m || 5), rr = c.map((_, i) => { if (!Array.isArray(r)) return r; const t = i / (c.length - 1) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(t)); return r[k] + (r[k + 1] - r[k]) * (t - k); });
    if (o.ann) { // evenly spaced rings
      const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(...v3.sub(c[i], c[i - 1])));
      const m = Math.max(4, Math.round(s[s.length - 1] / o.ann) * (o.creux ? 2 : 1)), d = [], e = []; let k = 0;
      for (let i = 0; i <= m; i++) { const t = s[s.length - 1] * i / m; while (k < s.length - 2 && s[k + 1] < t) k++; const f = (t - s[k]) / (s[k + 1] - s[k]); d.push(v3.mix(c[k], c[k + 1], f)); e.push((rr[k] + (rr[k + 1] - rr[k]) * f) * (o.creux && i % 2 ? 1 - o.creux : 1)); } c = d; rr = e; }
    const n = o.n || 14, V = [], faces = []; let ref = null;
    c.forEach((p, i) => { const t = v3.uni(v3.sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)])); if (!ref) ref = Math.abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0];
      const a = v3.uni(v3.cross(t, ref)), b = v3.cross(a, t); ref = b; for (let j = 0; j < n; j++) { const w = j / n * 2 * Math.PI; V.push(v3.add(v3.add(p, a, Math.cos(w) * rr[i]), b, Math.sin(w) * rr[i])); } });
    const anneau = i => o.ann ? (o.creux ? (i % 2 ? 0 : 2) : 2) : 0;
    for (let i = 0; i < c.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; faces.push({ i: [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], w: [anneau(i), j % 3 === 2 && !o.nu ? 1 : 0, anneau(i + 1), j % 3 === 0 && !o.nu ? 1 : 0] }); }
    const cap = [...Array(n).keys()]; faces.push({ i: cap.slice().reverse(), w: cap.map(() => 2) }, { i: cap.map(j => (c.length - 1) * n + j), w: cap.map(() => 2) });
    solide(V, faces, id, { ...o, vif: .45 });
  }
  // upright turned part at p (top centre): [[radius, height below the top], ...] from top to bottom
  function rond(p, prof, id, o = {}) {
    const n = o.n || 20, V = [], faces = []; prof.forEach(([r, h]) => { for (let j = 0; j < n; j++) { const w = j / n * 2 * Math.PI, g = o.crans && j % 2 ? .955 : 1; V.push([p[0] + Math.cos(w) * r * g, p[1] + Math.sin(w) * r * g, p[2] - h]); } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; faces.push({ i: [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], w: [1, o.crans ? 2 : j % 4 === 3 ? 1 : 0, 1, o.crans ? 2 : j % 4 === 0 ? 1 : 0] }); }
    const cap = [...Array(n).keys()]; faces.push({ i: cap.slice().reverse(), w: cap.map(() => 2) }, { i: cap.map(j => (prof.length - 1) * n + j), w: cap.map(() => 2) });
    solide(V, faces, id, { ...o, vif: .6 });
  }
  // a curved sheet, seen from both sides: rows of points
  function tole(rows, id, o = {}) {
    const m = 4, G = lisser(rows.map(r => lisser(r, m)).map(r => r.flat()), 3).map(r => { const p = []; for (let i = 0; i < r.length; i += 3) p.push(r.slice(i, i + 3)); return p; }), w = G[0].length, faces = [];
    for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < w - 1; j++) faces.push({ i: [i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j], w: [i % 2 ? 0 : 1, 0, 0, j % 2 ? 0 : 1] });
    solide(G.flat(), faces, id, { ...o, ds: true, vif: .4 });
  }
  // a plate: outline seen from the front, thickness along d; b = rounding of the front edge
  function plaque(pts, d, id, o = {}) {
    const top = arrondi(pts, o.r || 0), n = top.length, c = top.reduce((t, p) => v3.add(t, p), [0, 0, 0]).map(x => x / n), b = o.b || 0, V = [], faces = [], u = v3.uni(d), ep = Math.hypot(...d);
    const an = (g, h) => top.map(p => v3.add(v3.add(p, v3.uni(v3.sub(p, c)), g), u, h)), R = b ? [an(-b, 0), an(-b * .3, b * .3), an(0, b)] : [an(0, 0)]; if (o.dos) R.push(an(0, ep - b), an(-b * .3, ep - b * .3), an(-b, ep)); else R.push(an(o.ev || 0, ep));
    R.forEach(q => V.push(...q)); const m = R.length;
    faces.push({ i: top.map((_, i) => i).reverse(), w: top.map(() => b ? 1 : 2) });
    for (let k = 0; k < m - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push({ i: [k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i], w: [1, 0, k === m - 2 && !o.dos ? 2 : 1, 0] }); }
    faces.push({ i: top.map((_, i) => (m - 1) * n + i), w: top.map(() => o.dos ? 1 : 2) }); solide(V, faces, id, { ...o, vif: .55 });
  }
  // turned part facing ax: [[radius, distance behind the front], ...]
  function disque(p, ax, prof, id, o = {}) {
    const n = o.n || 24, x = v3.uni(ax), a = v3.uni(v3.cross(Math.abs(x[2]) > .95 ? [1, 0, 0] : [0, 0, 1], x)), b = v3.cross(x, a), V = [], faces = [];
    prof.forEach(([r, h]) => { for (let j = 0; j < n; j++) { const w = j / n * 2 * Math.PI; V.push(v3.add(v3.add(v3.add(p, x, -h), a, Math.cos(w) * r), b, Math.sin(w) * r)); } });
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; faces.push({ i: [i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], w: [1, 0, 1, 0] }); }
    const cap = [...Array(n).keys()]; faces.push({ i: cap.slice().reverse(), w: cap.map(() => 2) }, { i: cap.map(j => (prof.length - 1) * n + j), w: cap.map(() => 2) }); solide(V, faces, id, { ...o, vif: .6 });
  }
  // steering wheel rim
  function couronne(p, ax, R, r, id) {
    const n = 40, m = 10, x = v3.uni(ax), a = v3.uni(v3.cross(Math.abs(x[2]) > .95 ? [1, 0, 0] : [0, 0, 1], x)), b = v3.cross(x, a), V = [], faces = [];
    for (let i = 0; i < n; i++) { const w = i / n * 2 * Math.PI, d = v3.add(a.map(q => q * Math.cos(w)), b, Math.sin(w)); for (let j = 0; j < m; j++) { const s = j / m * 2 * Math.PI; V.push(v3.add(v3.add(p, d, R + Math.cos(s) * r), x, Math.sin(s) * r)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = (i + 1) % n, l = (j + 1) % m; faces.push({ i: [i * m + j, i * m + l, k * m + l, k * m + j], w: [i % 5 ? 0 : 1, 0, k % 5 ? 0 : 1, 0] }); }
    solide(V, faces, id, { vif: .2 });
  }
  // plain volumes in car measures, for the hidden parts
  const boite = (u0, u1, a, b, z0, z1, id, o = {}) => bloc([[u0, a, z1], [u0, b, z1], [u1, b, z1], [u1, a, z1]], z0, id, o);
  const trait = (pts, id, k = 1) => saute() || L.push({ p: pts, id: id || null, k });
  return { seul, zone: z => { zone = z; }, F, L, V: V0, AR, plaque, disque, couronne, bloc, tuyau, rond, tole, boite, trait };
}

const MOTEURS = {
  "107": (A, Q) => {
    const O = (l, z) => l.map(p => Q(p[0], p[1], p[2] || z)), T = O, { bloc, tuyau, rond, tole, boite, trait } = A;
    // around: floor, wings, bulkhead, front panel
    boite(.18, .90, -.62, .62, .18, .21, null, { lay: -2 });
    for (const s of [1, -1]) { boite(.22, .88, s > 0 ? .64 : -.70, s > 0 ? .70 : -.64, .40, .86, null, { lay: -1 }); rond([.76, s * .60, .90], [[.035, 0], [.035, .01], [.068, .015], [.075, .05]], null, { lay: -1 }); }
    boite(.94, .97, -.64, .64, .40, .96, null, { lay: -1 });
    boite(.95, 1.02, -.62, .62, 1.0, 1.05, "essuie", { r: .03 });
    boite(.15, .20, -.60, .60, .68, .73, null, { r: .01 });
    // hidden parts, at their usual place
    boite(.21, .25, -.40, .40, .28, .66, "radiateur"); for (let i = 1; i < 9; i++) trait([[.25, -.39, .28 + i * .042], [.25, .39, .28 + i * .042]], "radiateur", .5);
    tuyau([[.13, .30, .40], [.17, .30, .40]], .045, "klaxon"); tuyau([[.12, .30, .40], [.13, .30, .40]], .02, "klaxon");
    boite(.33, .62, -.36, .16, .32, .72, "moteur", { r: .02 });
    boite(.40, .64, .17, .40, .28, .56, "boite", { r: .05, b: .03 }); tuyau([[.52, .40, .44], [.52, .52, .44]], [.09, .06], "boite");
    tuyau([[.62, .06, .40], [.62, .20, .40]], .04, "demarreur"); tuyau([[.68, .08, .45], [.68, .19, .45]], .022, "demarreur");
    tuyau([[.27, -.38, .46], [.27, -.24, .46]], .062, "alternateur", { n: 18 }); tuyau([[.27, -.42, .46], [.27, -.38, .46]], .03, "alternateur", { ann: .008, creux: .12 });
    boite(.36, .62, -.43, -.37, .34, .80, "distribution", { r: .05, b: .01 });
    boite(.30, .54, -.465, -.435, .28, .56, "courroie", { r: .06 }); tuyau([[.50, -.475, .46], [.50, -.43, .46]], .045, "pompe");
    boite(.50, .60, .165, .235, .72, .83, "egr", { r: .015 }); rond([.55, .20, .88], [[.02, 0], [.028, .01], [.028, .05]], "egr"); tuyau([[.62, .18, .80], [.66, .05, .82], [.66, -.18, .82]], .026, "egr", { ann: .03 });
    // engine top, as on the photo
    bloc(O([[445, 300], [1165, 300], [1190, 590], [500, 600]], .835), .72, "cache", { r: .02, b: .012 });
    for (const x of [560, 700, 850, 990]) { rond(Q(x, 612, .845), [[.012, 0], [.012, .03], [.017, .03], [.017, .10]], "injecteurs", { n: 10 }); tuyau(T([[x, 612, .84], [x - 18, 640, .80]]), .004, "injecteurs", { nu: 1, n: 6 }); }
    for (const x of [600, 740, 890]) rond(Q(x, 640, .79), [[.006, 0], [.006, .02], [.011, .02], [.011, .07]], "prechauffage", { n: 8 });
    // air filter box
    bloc(O([[478, 60], [1243, 60], [1276, 178], [456, 188]], .975), .922, "filtre_air", { r: .025, b: .016 });
    bloc(O([[436, 246], [1294, 238], [1282, 90], [472, 90]], .924), .902, "filtre_air", { r: .02 });
    trait(T([[478, 140], [672, 138], [698, 164], [1262, 160]], .977), "filtre_air");
    for (const x of [462, 685, 825, 1165]) rond(Q(x, 258, .925), [[.008, 0], [.008, .008], [.013, .008], [.013, .03]], "filtre_air", { n: 6 });
    // oil filler cap, breather
    rond(Q(562, 296, .945), [[.033, 0], [.038, .006], [.038, .034], [.033, .037], [.033, .07]], "huile", { n: 28 }); bloc(O([[500, 318], [625, 314], [625, 326], [500, 330]], .95), .935, "huile", { r: .004 });
    trait(T([[526, 288], [548, 292], [566, 288], [588, 286], [574, 303], [542, 303], [540, 292]], .946), "huile");
    rond(Q(1018, 335, .875), [[.040, 0], [.043, .008], [.043, .035]], "cache", { n: 24 }); rond(Q(1024, 298, .897), [[.016, 0], [.020, .004], [.020, .022]], "cache");
    // intake resonator, its lid and the runner to the turbo
    bloc(O([[650, 470], [935, 452], [1105, 440], [1165, 480], [1208, 535], [1205, 580], [655, 588]], .872), .846, null, { r: .012 });
    tuyau(T([[935, 500, .875], [1040, 485, .875], [1110, 520, .87], [1130, 575, .86]]), [.034, .032, .028, .026], null);
    bloc(O([[650, 352], [942, 350], [955, 572], [645, 574]], .895), .868, null, { r: .018 });
    bloc(O([[670, 366], [925, 364], [938, 556], [664, 558]], .912), .89, null, { r: .015, b: .006 });
    rond(Q(680, 336, .90), [[.009, 0], [.009, .01], [.013, .01], [.013, .03]], null, { n: 6 });
    // throttle housing and the elbow to the resonator
    bloc(O([[215, 355], [322, 325], [388, 465], [290, 515]], .89), .80, null, { r: .008, b: .005 });
    bloc(O([[300, 262], [392, 250], [425, 312], [345, 345]], .905), .82, null, { r: .008 });
    for (let i = 0; i < 3; i++) trait(T([[318 + i * 24, 268 - i * 3], [352 + i * 20, 328 - i * 9]], .907), null, .7);
    tuyau(T([[385, 330, .88], [440, 400, .885], [500, 495, .887], [565, 523, .888], [640, 522, .888]]), [.036, .036, .038, .036, .034], null, { m: 6 });
    tuyau(T([[372, 316, .88], [392, 340, .88]]), .041, null); tuyau(T([[612, 522, .888], [640, 522, .888]]), .040, null);
    // right engine mount and its bolts
    bloc(O([[132, 420], [235, 405], [262, 545], [150, 590]], .845), .70, "support", { r: .012 }); rond(Q(180, 450, .885), [[.013, 0], [.022, .002], [.024, .04]], "support"); rond(Q(265, 150, .905), [[.010, 0], [.018, .002], [.020, .05]], "support");
    // fuel filter, priming bulb
    rond(Q(320, 150, .85), [[.03, 0], [.05, .012], [.05, .12], [.045, .15]], "gazole", { n: 22 }); tuyau(T([[402, 85, .92], [388, 125, .92], [372, 165, .92]]), [.018, .028, .020], "gazole"); tuyau(T([[370, 172, .92], [358, 212, .92]]), .013, "gazole", { ann: .008 });
    // wiring
    tuyau(T([[168, 60, .90], [160, 180, .90], [150, 300, .885], [100, 380, .875], [88, 520, .865], [105, 620, .85], [165, 710, .82], [225, 800, .78]]), .013, "faisceau", { ann: .012, n: 10 });
    tuyau(T([[150, 300, .885], [240, 240, .90], [340, 232, .905], [420, 205, .91]]), .008, "faisceau", { n: 8 }); tuyau(T([[120, 630, .85], [230, 600, .85], [310, 535, .865]]), .008, "faisceau", { ann: .012, n: 8 });
    bloc(O([[385, 555], [440, 550], [455, 595], [400, 605]], .86), .84, "capteurs", { r: .005 });
    tuyau(T([[140, 790, .80], [190, 705, .83], [400, 692, .86], [520, 632, .885], [640, 580, .91], [900, 572, .92], [968, 530, .925], [1000, 442, .92], [1120, 430, .91], [1190, 480, .895]]), .006, "turbo", { n: 8, nu: 1 });
    // heat shield over the exhaust manifold
    tole([T([[415, 655], [560, 648], [720, 640], [880, 650], [985, 672]], .835), T([[398, 715], [540, 690], [700, 735], [860, 690], [1012, 715]], .815), T([[402, 790], [550, 790], [700, 800], [860, 790], [1015, 780]], .765), T([[515, 905], [600, 905], [720, 908], [860, 905], [1010, 900]], .69)], "collecteur");
    trait(T([[520, 692, .83], [545, 668, .84], [590, 672, .84], [635, 735, .815], [670, 712, .825]]), "collecteur"); trait(T([[735, 712, .825], [850, 722, .82], [905, 684, .835], [965, 692, .83], [1000, 722, .82]]), "collecteur");
    for (const [x, y] of [[487, 706], [698, 728], [940, 718]]) rond(Q(x, y, .832), [[.008, 0], [.012, .002], [.013, .012]], "collecteur", { n: 12 });
    boite(.30, .33, -.30, .10, .52, .66, "collecteur", { r: .01 });
    // turbo: alloy outlet elbow, oil banjo, body
    bloc(O([[1003, 602], [1180, 584], [1186, 612], [1040, 632]], .868), .85, "turbo", { r: .006 }); tuyau(T([[1108, 612, .865], [1105, 700, .83], [1108, 800, .765], [1112, 895, .70]]), [.027, .024, .024, .028], "turbo");
    rond(Q(1040, 715, .82), [[.010, 0], [.014, .002], [.014, .02]], "turbo", { n: 12 }); tuyau(T([[1040, 735, .805], [1042, 800, .77], [1030, 890, .70]]), .008, "turbo", { n: 8 });
    tuyau(T([[1060, 960, .62], [1180, 960, .62]]), .06, "turbo", { n: 18 });
    tuyau(T([[1175, 575, .83], [1225, 640, .81], [1232, 720, .77], [1190, 800, .72]]), .024, "turbo");
    // air flow meter, ribbed hose to the turbo, fresh air bellows
    tuyau(T([[1185, 262, .895], [1222, 300, .892]]), .046, "capteurs", { n: 18 }); tuyau(T([[1222, 300, .892], [1268, 368, .888]]), .042, "capteurs", { n: 18 }); tuyau(T([[1262, 360, .888], [1280, 388, .886]]), .047, "capteurs", { n: 18 });
    bloc(O([[1320, 285], [1368, 300], [1385, 372], [1335, 362]], .90), .87, "capteurs", { r: .005 });
    tuyau(T([[1280, 388, .885], [1322, 480, .875], [1335, 600, .85], [1310, 710, .81], [1250, 780, .77], [1170, 800, .735]]), [.043, .044, .044, .043, .040, .038], "turbo", { ann: .035, n: 18 });
    tuyau(T([[1395, 520, .80], [1460, 620, .785], [1540, 690, .77]]), [.034, .036, .036], "filtre_air", { ann: .013, creux: .1, n: 18 }); tuyau(T([[1530, 682, .772], [1620, 755, .75], [1760, 850, .70]]), .034, "filtre_air", { n: 18 });
    tuyau(T([[1360, 760, .72], [1450, 800, .69], [1520, 900, .62]]), .028, "turbo");
    // yellow dipstick, coolant tank, brake fluid
    tuyau([Q(440, 850, .74), v3.add(Q(440, 850, .74), [.03, 0, -.14])], .006, "huile", { n: 8, nu: 1 }); rond(Q(440, 828, .77), [[.018, 0], [.021, .003], [.021, .018], [.010, .02], [.010, .03]], "huile", { crans: 1 });
    rond(Q(28, 262, .90), [[.026, 0], [.028, .003], [.028, .025], [.022, .027], [.024, .04], [.06, .055], [.078, .085], [.080, .12], [.072, .16], [.04, .19]], "vase", { n: 24 });
    bloc(O([[1462, 92], [1600, 68], [1668, 142], [1500, 178]], .925), .84, "frein", { r: .015, b: .008 }); rond(Q(1558, 58, .965), [[.026, 0], [.029, .004], [.029, .028], [.022, .03], [.022, .05]], "frein", { crans: 1, n: 24 });
    tuyau(T([[1500, 205, .82], [1640, 190, .82]]), .022, "frein");
    // fuse box, battery, computer, big fuse, earth
    bloc(O([[1448, 440], [1590, 352], [1720, 420], [1700, 560], [1500, 592]], .79), .70, "fusibles", { r: .01, b: .006 });
    boite(.30, .50, .43, .62, .44, .66, "batterie", { r: .008 }); boite(.31, .49, .44, .61, .66, .675, "batterie", { r: .008 }); rond([.34, .58, .705], [[.009, 0], [.010, .03]], "batterie"); rond([.46, .58, .705], [[.009, 0], [.010, .03]], "batterie");
    boite(.33, .40, .45, .54, .675, .70, "puissance", { r: .005 }); boite(.68, .82, .54, .62, .60, .76, "calculateur", { r: .005 });
    tuyau([[.46, .58, .70], [.52, .52, .62], [.54, .42, .50]], .007, "masse", { n: 8 }); rond([.54, .42, .52], [[.012, 0], [.012, .02]], "masse");
    for (const s of [1, -1]) bloc([[.06, s * .50, .76], [.10, s * .70, .80], [.28, s * .76, .82], [.28, s * .56, .82]], .62, s > 0 ? "phare_g" : "phare_d", { r: .02, b: .01 });
  },
  "panda": (A, Q) => {
    const O = (l, z) => l.map(p => Q(p[0], p[1], p[2] || z)), T = O, { bloc, tuyau, rond, tole, boite, trait } = A;
    boite(.18, .86, -.60, .60, .18, .21, null, { lay: -2 });
    for (const s of [1, -1]) boite(.20, .92, s > 0 ? .62 : -.68, s > 0 ? .68 : -.62, .40, .84, null, { lay: -1 });
    boite(.92, .95, -.62, .62, .40, .92, null, { lay: -1 });
    for (const [x, s] of [[245, -1], [1455, 1]]) { rond(Q(x, 312, .845), [[.012, 0], [.012, .012], [.036, .014], [.040, .022], [.034, .03], [.046, .034], [.052, .07]], null, { n: 24 }); boite(.72, .92, s > 0 ? .46 : -.62, s > 0 ? .62 : -.46, .74, .79, null, { r: .05, lay: -1 }); }
    // cowl grille, seal, wipers
    bloc(O([[165, 95], [500, 70], [850, 62], [1200, 60], [1540, 90], [1550, 195], [1370, 218], [1200, 236], [1030, 248], [850, 254], [640, 240], [430, 216], [160, 200]], .96), .935, "essuie", { r: .03 });
    trait(T([[190, 120], [340, 143], [500, 162], [680, 176], [850, 182], [1030, 178], [1200, 166], [1360, 146], [1520, 120]], .961), "essuie", .7); trait(T([[180, 160], [340, 180], [500, 200], [680, 214], [850, 220], [1030, 215], [1200, 203], [1360, 184], [1530, 158]], .961), "essuie", .7);
    tuyau(T([[165, 232, .925], [400, 232, .925], [620, 262, .925], [850, 278, .925], [1080, 268, .925], [1300, 238, .925], [1555, 208, .925]]), .010, "essuie", { n: 8, nu: 1 });
    tuyau(T([[250, 25, 1.0], [600, 88, .985], [1000, 190, .975]]), .008, "essuie", { n: 6, nu: 1 }); tuyau(T([[640, 78, 1.0], [1110, 48, .99], [1470, 118, .975]]), .008, "essuie", { n: 6, nu: 1 });
    for (const [x, y] of [[1000, 188], [1468, 116]]) rond(Q(x, y, .985), [[.012, 0], [.015, .003], [.015, .03]], "essuie", { n: 14 });
    // hidden parts, at their usual place
    boite(.20, .24, -.36, .36, .28, .66, "radiateur"); for (let i = 1; i < 9; i++) trait([[.24, -.35, .28 + i * .042], [.24, .35, .28 + i * .042]], "radiateur", .5);
    rond([.24, -.40, .755], [[.022, 0], [.024, .003], [.024, .02], [.018, .022], [.020, .03], [.038, .045], [.040, .30]], "vase", { n: 18 });
    tuyau([[.12, .30, .40], [.16, .30, .40]], .045, "klaxon"); tuyau([[.11, .30, .40], [.12, .30, .40]], .02, "klaxon");
    boite(.40, .66, -.30, .12, .30, .70, "moteur", { r: .02 });
    boite(.40, .64, .13, .38, .26, .54, "boite", { r: .05, b: .03 }); tuyau([[.52, .38, .42], [.52, .50, .42]], [.09, .06], "boite");
    tuyau([[.66, .06, .38], [.66, .20, .38]], .04, "demarreur"); tuyau([[.72, .08, .43], [.72, .19, .43]], .022, "demarreur");
    tuyau([[.32, -.34, .42], [.32, -.21, .42]], .06, "alternateur", { n: 18 }); tuyau([[.32, -.38, .42], [.32, -.34, .42]], .028, "alternateur", { ann: .008, creux: .12 });
    boite(.34, .56, -.445, -.42, .28, .54, "courroie", { r: .06 }); tuyau([[.54, -.45, .46], [.54, -.40, .46]], .045, "pompe");
    // exhaust in front of the engine (Fiat plate 10256): four pipes to the catalyst, its probe
    for (const v of [-.24, -.14, -.02, .07]) tuyau([[.40, v, .60], [.355, v, .60], [.34, (v - .08) / 2, .55], [.335, -.08, .49]], .017, "collecteur", { n: 10 });
    tuyau([[.335, -.08, .50], [.335, -.08, .26]], .05, "collecteur", { n: 18 }); tuyau([[.30, -.08, .46], [.265, -.08, .50]], .010, "lambda", { n: 8 }); tuyau([[.265, -.08, .50], [.27, .0, .60], [.34, .12, .66]], .004, "lambda", { n: 6, nu: 1 });
    // throttle body behind, under the air box
    tuyau([[.67, -.04, .74], [.74, -.04, .74]], .035, "papillon", { n: 18 }); boite(.68, .73, 0, .05, .70, .79, "papillon", { r: .008 }); boite(.66, .80, -.26, .08, .58, .66, "papillon", { r: .03, b: .015 });
    // valve cover, coils and leads, oil cap, timing cover, mount
    bloc(O([[470, 590], [955, 590], [958, 750], [475, 758]], .815), .69, "cache", { r: .012, b: .008 });
    boite(.60, .66, -.26, -.06, .80, .85, "bougies", { r: .008 }); for (const v of [-.22, -.13, -.03, .05]) tuyau([[.60, v, .82], [.50, v, .84], [.42, v, .78], [.40, v, .72]], .006, "bougies", { n: 6, nu: 1 });
    rond(Q(515, 672, .862), [[.031, 0], [.034, .004], [.034, .022], [.028, .024], [.028, .05]], "huile", { n: 24, crans: 1 }); trait(T([[485, 680], [545, 664]], .863), "huile", 2);
    bloc(O([[395, 640], [440, 598], [478, 610], [482, 755], [392, 762]], .84), .36, "distribution", { r: .012, b: .006 }); rond(Q(462, 636, .855), [[.007, 0], [.013, .001], [.014, .02]], "distribution", { n: 14 });
    for (let i = 0; i < 3; i++) trait(T([[408, 680 + i * 34], [466, 676 + i * 34]], .841), "distribution", .7);
    tuyau(T([[250, 645, .75], [335, 645, .75]]), [.040, .046], "support", { n: 20 }); tuyau(T([[335, 645, .75], [352, 645, .75]]), .050, "support", { n: 20 }); bloc(O([[345, 625], [405, 612], [405, 700], [350, 690]], .775), .70, "support", { r: .006 }); tuyau(T([[352, 665, .75], [400, 665, .75]]), .014, "support");
    tuyau(T([[470, 610, .84], [500, 575, .855], [560, 545, .86]]), .008, "capteurs", { n: 8 }); bloc(O([[485, 575], [540, 570], [545, 598], [490, 602]], .845), .815, "capteurs", { r: .005 });
    // the big air box
    bloc(O([[598, 385], [668, 345], [912, 342], [950, 505], [952, 612], [945, 722], [588, 732], [568, 612], [574, 510]], .905), .862, "filtre_air", { r: .022, b: .014, ev: .004 }); bloc(O([[610, 400], [920, 380], [940, 690], [605, 700]], .862), .815, "filtre_air", { r: .02 });
    bloc(O([[566, 512], [952, 503], [956, 516], [566, 526]], .911), .87, "filtre_air", { r: .003 }); bloc(O([[562, 598], [960, 594], [962, 612], [562, 618]], .911), .87, "filtre_air", { r: .003 });
    for (const x of [603, 758, 910]) rond(Q(x, 602, .918), [[.006, 0], [.010, .001], [.010, .012]], "filtre_air", { n: 12 });
    for (const x of [655, 680, 705, 732, 800, 828, 855]) { trait(T([[x, 408], [x - (760 - x) * .06, 500]], .907), "filtre_air", .8); trait(T([[x + 7, 408], [x + 7 - (760 - x) * .06, 500]], .907), "filtre_air", .5); trait(T([[x - (760 - x) * .07, 532], [x - (760 - x) * .09, 590]], .907), "filtre_air", .8); }
    trait(T([[738, 670], [785, 669], [804, 685], [805, 706], [788, 719], [740, 720], [728, 706], [727, 684], [738, 670]], .907), "filtre_air");
    trait(T([[746, 708], [746, 682], [757, 682]], .907), "filtre_air", .8); trait(T([[746, 694], [755, 694]], .907), "filtre_air", .8); trait(T([[762, 682], [762, 708]], .907), "filtre_air", .8); trait(T([[766, 708], [773, 682], [780, 708]], .907), "filtre_air", .8); trait(T([[781, 682], [796, 682]], .907), "filtre_air", .8); trait(T([[788, 682], [788, 708]], .907), "filtre_air", .8);
    // fresh air hose
    tuyau(T([[945, 720, .845], [1035, 728, .84]]), .034, "filtre_air", { n: 18 }); tuyau(T([[1030, 728, .84], [1090, 740, .832], [1140, 762, .815]]), [.034, .037, .037], "filtre_air", { ann: .013, creux: .12, n: 18 }); tuyau(T([[1135, 760, .817], [1190, 782, .79], [1240, 815, .74]]), .033, "filtre_air", { n: 18 });
    // engine computer beside the air box, with its two locked plugs
    bloc(O([[968, 515], [1090, 512], [1102, 672], [972, 672]], .835), .74, "calculateur", { r: .006 });
    trait(T([[1010, 622], [1052, 620], [1055, 655], [1012, 657], [1010, 622]], .836), "calculateur", .8); for (let i = 0; i < 3; i++) trait(T([[1018, 631 + i * 8], [1046, 630 + i * 8]], .836), "calculateur", .5);
    for (const x of [0, 73]) { bloc(O([[966 + x, 520], [1022 + x, 518], [1028 + x, 600], [972 + x, 602]], .862), .835, "calculateur", { r: .006 }); bloc(O([[976 + x, 498], [1012 + x, 497], [1020 + x, 582], [982 + x, 583]], .885), .862, "calculateur", { r: .008, b: .004 }); }
    tuyau(T([[992, 505, .87], [985, 455, .87], [980, 400, .82], [985, 360, .74]]), .012, "calculateur", { n: 10 }); tuyau(T([[1065, 505, .87], [1058, 450, .87], [1035, 400, .80]]), .012, "calculateur", { n: 10 });
    // brake servo and fluid tank
    tuyau([[.86, .20, .70], [.80, .20, .70], [.775, .20, .70]], [.125, .125, .10], "frein", { n: 26, m: 1 }); rond(Q(1163, 442, .845), [[.034, 0], [.040, .008], [.040, .05], [.030, .07]], "frein", { n: 22 }); rond(Q(1163, 402, .875), [[.026, 0], [.030, .004], [.030, .026], [.024, .028], [.024, .035]], "frein", { crans: 1, n: 24 });
    // fuse box against the driver side wing, wiring to it
    bloc(O([[1462, 432], [1605, 415], [1650, 632], [1488, 648]], .835), .62, "fusibles", { r: .012, b: .006 }); trait(T([[1482, 448], [1592, 435], [1632, 620], [1504, 632], [1482, 448]], .836), "fusibles", .7);
    tuyau(T([[1200, 535, .80], [1200, 470, .83], [1240, 432, .845], [1350, 430, .845], [1440, 440, .82]]), .011, "faisceau", { ann: .012, n: 8 }); tuyau(T([[1195, 290, .90], [1250, 310, .90], [1330, 360, .885], [1410, 405, .86], [1470, 425, .84]]), .016, "faisceau", { ann: .011, creux: .14, n: 10 });
    tuyau(T([[385, 280, .89], [330, 310, .88], [290, 385, .86], [240, 430, .85], [150, 470, .845], [75, 520, .84], [50, 590, .82]]), .012, "faisceau", { n: 8 }); tuyau(T([[170, 652, .80], [270, 675, .795], [330, 725, .785], [360, 785, .775], [450, 830, .765]]), .013, "faisceau", { ann: .012, creux: .12, n: 10 });
    // battery in its tray (taken out on the photo), its big fuse, its earth
    bloc(O([[1190, 600], [1385, 590], [1425, 775], [1235, 790]], .72), .52, "batterie", { r: .008 }); bloc(O([[1200, 610], [1378, 600], [1414, 765], [1243, 778]], .735), .72, "batterie", { r: .008 });
    for (const [x, y] of [[1235, 632], [1355, 625]]) rond(Q(x, y, .765), [[.009, 0], [.010, .03]], "batterie", { n: 12 }); for (let i = 0; i < 3; i++) trait(T([[1235 + i * 50, 690], [1240 + i * 50, 720]], .736), "batterie", .7);
    bloc(O([[1140, 530], [1210, 525], [1222, 560], [1152, 568]], .815), .78, "puissance", { r: .006 }); trait(T([[1158, 495, .84], [1175, 530, .82]]), "puissance", 2); tuyau(T([[1215, 545, .80], [1230, 590, .79], [1235, 628, .765]]), .008, "puissance", { n: 8 });
    bloc(O([[1330, 500], [1395, 500], [1400, 535], [1335, 538]], .80), .775, "masse", { r: .006 }); tuyau(T([[1375, 505, .80], [1360, 460, .82], [1370, 420, .84]]), .006, "masse", { n: 6, nu: 1 }); tuyau(T([[1360, 535, .79], [1362, 580, .785], [1355, 622, .765]]), .008, "masse", { n: 8 });
    // front panel with its two round mounts, lock, dipstick, lights
    bloc(O([[10, 640], [170, 648], [285, 690], [330, 745], [355, 832], [560, 812], [1240, 802], [1370, 805], [1385, 745], [1430, 695], [1600, 622], [1690, 640], [1680, 700], [1510, 775], [1470, 850], [1420, 885], [820, 905], [290, 905], [255, 850], [180, 770], [10, 715]], .765), .735, null, { r: .012 });
    for (const x of [430, 1300]) { bloc(O([[x - 42, 830], [x + 44, 828], [x + 48, 880], [x - 50, 884]], .775), .765, null, { r: .003 }); rond(Q(x, 857, .777), [[.016, 0], [.022, .001], [.022, .003]], null); }
    bloc(O([[810, 895], [930, 890], [980, 935], [830, 945]], .745), .70, null, { r: .01 });
    rond(Q(478, 818, .80), [[.015, 0], [.019, .003], [.019, .014], [.008, .016], [.008, .04]], "huile", { crans: 1 });
    for (const s of [1, -1]) bloc([[.08, s * .44, .74], [.13, s * .64, .77], [.33, s * .69, .81], [.31, s * .56, .81]], .62, s > 0 ? "phare_g" : "phare_d", { r: .02, b: .01 });
  },
};
/* ---- the cabins, read on the user's photos of the two dashboards. K(px, py, u) = the point seen at that pixel, u from the bumper */
const CAM_INTERIEUR = {
  "107": { e: [2.332, -.4245, 1.2666], ya: 2.6214, pi: .4355, ro: -.1407, f: 1337, c: [600, 800], t: [1200, 1600] },
  "panda": { e: [2.30, 0, 1.14], ya: Math.PI - .072, pi: .2217, ro: 0, f: 576, c: [766.5, 575], t: [1533, 1150] },
};
// what both cabins share: seats, bench, doors, pillars, mirror. S = the measures of each car
function habitacle(A, S) {
  const { bloc, plaque, disque, tuyau, trait, boite, tole } = A, mur = { lay: -1 };
  boite(S.av, 2.95, -.66, .66, .24, .28, null, { lay: -2 });
  for (const s of [1, -1]) {
    // front seat: cushion, back, side bolsters, head rest, runners, belt buckle
    const seamB = l => trait(l, "banquette", .8), Y = v => s * ((S.monobloc ? .32 : .365) + v), u0 = S.siege, seam = l => trait(l, "sieges", .8), h = S.assise;
    if (S.monobloc) { // cushion of the 107, outline and seams read on the photo: round front, grey half moon, one seam in the middle
      const bord = [[-.03, 0], [-.015, .11], [.04, .195], [.16, .232], [.56, .228]];
      bloc([...bord.slice(1).reverse().map(([u, v]) => [u0 + u, Y(-v), h - (u > .5 ? .03 : 0)]), [u0 + bord[0][0], Y(0), h], ...bord.slice(1).map(([u, v]) => [u0 + u, Y(v), h - (u > .5 ? .03 : 0)])], h - .20, "sieges", { r: .05, b: .018 });
      seam([...Array(17).keys()].map(i => { const x = -1 + i / 8; return [u0 + .045 + .125 * Math.sqrt(1 - x * x * .98), Y(x * .172), h + .002 - .004 * (1 - x * x)]; }));
      seam([[u0 + .17, Y(0), h - .002], [u0 + .35, Y(0), h - .014], [u0 + .53, Y(0), h - .026]]);
    } else {
      bloc([[u0 + .02, Y(-.17), h], [u0, Y(0), h + .01], [u0 + .02, Y(.17), h], [u0 + .16, Y(.235), h], [u0 + .56, Y(.225), h - .03], [u0 + .56, Y(-.225), h - .03], [u0 + .16, Y(-.235), h]], h - .20, "sieges", { r: .06, b: .035 });
    seam([[u0 + .035, Y(-.12), h - .008], [u0 + .06, Y(-.125), h + .002], [u0 + .54, Y(-.12), h - .024]]); seam([[u0 + .035, Y(.12), h - .008], [u0 + .06, Y(.125), h + .002], [u0 + .54, Y(.12), h - .024]]);
    for (let i = 1; i < 9; i++) trait([[u0 + .05 + i * .054, Y(-.12), h + .003 - i * .003], [u0 + .05 + i * .054, Y(.12), h + .003 - i * .003]], "sieges", .35);
    }
    const D = (k, v, e) => [u0 + .52 + k * .27 - e, Y(v), h - .02 + k * .62]; // point of the leaning back, e = towards the front
    // the front seats of the 107 are one piece, back and head rest together (said by the user)
    const dos = S.monobloc ? [[0, .215], [.3, .235], [.6, .222], [.85, .188], [1.08, .145], [1.23, .105], [1.31, .06]] : [[0, .22], [.35, .245], [.75, .215], [1, .15]];
    plaque([...dos.map(([k, v]) => D(k, -v, 0)), ...dos.slice().reverse().map(([k, v]) => D(k, v, 0))], [.10, 0, -.043], "sieges", { r: S.monobloc ? .05 : .07, b: .03, dos: 1 });
    if (!S.monobloc) { seam([D(.03, -.12, .001), D(.5, -.125, .001), D(.93, -.105, .001)]); seam([D(.03, .12, .001), D(.5, .125, .001), D(.93, .105, .001)]); for (let i = 1; i < 9; i++) trait([D(i * .105, -.12, .001), D(i * .105, .12, .001)], "sieges", .35); }
    if (!S.monobloc) {
      plaque([D(1.06, -.115, 0), D(1.18, -.125, 0), D(1.31, -.10, 0), D(1.31, .10, 0), D(1.18, .125, 0), D(1.06, .115, 0)], [.075, 0, -.03], "sieges", { r: .04, b: .022, dos: 1 });
      for (const v of [-.055, .055]) tuyau([D(.97, v, -.05), D(1.1, v, -.045)], .006, "sieges", { n: 8, nu: 1 });
    }
    for (const v of [-.17, .17]) boite(u0 + .02, u0 + .56, Y(v) - .015, Y(v) + .015, .28, h - .19, "sieges");
    const bk = S.monobloc ? .02 : 0; tuyau([[u0 + .50, s * (.115 - bk), .40], [u0 + .47, s * (.11 - bk), .53]], .010, "sieges", { n: 8 }); bloc([[u0 + .45, s * (.095 - bk), .60], [u0 + .45, s * (.125 - bk), .60], [u0 + .485, s * (.125 - bk), .60], [u0 + .485, s * (.095 - bk), .60]], .52, "sieges", { r: .005 });
    A.zone("ar"); // rear bench
    if (s > 0) bloc([[S.banc, -.58, .56], [S.banc, 0, .562], [S.banc, .58, .56], [S.banc + .44, .58, .53], [S.banc + .44, 0, .532], [S.banc + .44, -.58, .53]], .36, "banquette", { r: .06, b: .035 });
    if (S.encastre) { // 107: head rests pushed down into the back (low position of the handbook)
      const B = (v, z) => [S.banc + .58 - (1.04 - z) * .36, v, z];
      if (s > 0) plaque([B(-.58, .54), B(.58, .54), B(.56, 1.04), B(.425, 1.04), B(.415, .925), B(.205, .925), B(.195, 1.04), B(-.195, 1.04), B(-.205, .925), B(-.415, .925), B(-.425, 1.04), B(-.56, 1.04)], [.10, 0, -.035], "banquette", { r: .03, b: .012, dos: 1 });
      plaque([B(s * .212, .930), B(s * .408, .930), B(s * .416, 1.055), B(s * .395, 1.085), B(s * .225, 1.085), B(s * .204, 1.055)].map(q => [q[0] - .012, q[1], q[2]]), [.095, 0, -.033], "banquette", { r: .018, b: .010, dos: 1 });
    } else {
      if (s > 0) plaque([[S.banc + .40, -.58, .54], [S.banc + .40, .58, .54], [S.banc + .58, .56, 1.04], [S.banc + .58, -.56, 1.04]], [.10, 0, -.035], "banquette", { r: .05, b: .03, dos: 1 });
      plaque([[S.banc + .585, s * .20, 1.06], [S.banc + .585, s * .42, 1.06], [S.banc + .63, s * .41, 1.18], [S.banc + .63, s * .21, 1.18]], [.07, 0, -.02], "banquette", { r: .035, b: .02, dos: 1 });
    }
    for (const v of [.10, .54]) seamB([[S.banc + .06, s * v, .562], [S.banc + .40, s * v, .545]]); for (const v of [.10, .52]) seamB([[S.banc + .410, s * v, .60], [S.banc + (S.encastre ? .525 : .550), s * v, S.encastre ? .91 : .99]]); for (let i = 1; i < 6; i++) trait([[S.banc + .05 + i * .06, s * .10, .563 - i * .003], [S.banc + .05 + i * .06, s * .54, .563 - i * .003]], "banquette", .35);
    tuyau([[S.banc + .37, s * .13, .53], [S.banc + .34, s * .13, .585]], .010, "ceintures", { n: 8, m: 1 }); bloc([[S.banc + .315, s * .115, .64], [S.banc + .315, s * .145, .64], [S.banc + .35, s * .145, .64], [S.banc + .35, s * .115, .64]], .575, "ceintures", { r: .005 });
    plaque([[S.banc + .52, s * .612, .95], [S.banc + .52, s * .64, .95], [S.banc + .50, s * .64, .55], [S.banc + .50, s * .612, .55]], [.004, 0, 0], "ceintures", { r: .004 }); bloc([[S.banc + .50, s * .60, 1.0], [S.banc + .50, s * .65, 1.0], [S.banc + .56, s * .65, 1.0], [S.banc + .56, s * .60, 1.0]], .94, "ceintures", { r: .010, b: .006 });
    A.zone(null);
    // door panel: arm rest, handle, speaker
    const W = (u, z, e) => [u, s * (.70 - e), z];
    plaque([W(S.porte[0], .36, 0), W(S.porte[0], .96, 0), W(S.porte[1], .98, 0), W(S.porte[1], .36, 0)], [0, s * .03, 0], null, { r: .05, ...mur });
    plaque([W(S.porte[0] + .30, .60, .05), W(S.porte[0] + .30, .66, .05), W(S.porte[1] - .08, .70, .05), W(S.porte[1] - .08, .60, .05)], [0, s * .05, 0], null, { r: .02, b: .01, ...mur });
    if (!S.monobloc) { disque(W(S.porte[0] + .17, .47, .025), [0, -s, 0], [[.075, 0], [.085, .006], [.085, .025]], null, mur); for (const R of [.02, .038, .056]) disque(W(S.porte[0] + .17, .47, .026), [0, -s, 0], [[R, 0], [R, .001]], null, mur); }
    plaque([W(S.porte[0] + .16, .80, .02), W(S.porte[0] + .16, .87, .02), W(S.porte[0] + .38, .87, .02), W(S.porte[0] + .38, .80, .02)], [0, s * .02, 0], null, { r: .03, b: .008, ...mur }); plaque([W(S.porte[0] + .20, .822, .035), W(S.porte[0] + .20, .848, .035), W(S.porte[0] + .30, .848, .035), W(S.porte[0] + .30, .822, .035)], [0, s * .015, 0], null, { r: .008, ...mur });
    if (!A.seul) tuyau(S.montant.map(([u, v, z]) => [u, s * v, z]), .028, null, { ...mur, m: 4 }); // windscreen pillar
    if (S.flanc) { // two rear seats without a door: side panel with its arm rest (107, 3 doors)
      A.zone("ar"); const [a, b] = S.flanc; plaque([W(a, .36, 0), W(a, .96, 0), W(b, .98, 0), W(b, .36, 0)], [0, s * .03, 0], null, { r: .05, ...mur }); plaque([W(a + .06, .62, .045), W(a + .06, .70, .045), W(b - .10, .70, .045), W(b - .10, .62, .045)], [0, s * .045, 0], null, { r: .03, b: .01, ...mur }); A.zone(null); }
    if (S.arriere) { A.zone("ar"); // rear door, window with a crank (Panda)
      const [a, b] = S.arriere, c = a + .20;
      plaque([W(a, .36, 0), W(a, .97, 0), W(b, .98, 0), W(b, .36, 0)], [0, s * .03, 0], null, { r: .05, ...mur });
      plaque([W(a + .06, .82, .02), W(a + .06, .88, .02), W(a + .24, .88, .02), W(a + .24, .82, .02)], [0, s * .02, 0], null, { r: .02, b: .008, ...mur });
      disque(W(c, .68, .045), [0, -s, 0], [[.024, 0], [.028, .005], [.028, .045]], null); tuyau([W(c, .68, .05), W(c + .05, .635, .056), W(c + .085, .60, .058)], .009, null, { n: 8 }); disque(W(c + .088, .597, .088), [0, -s, 0], [[.013, 0], [.016, .004], [.016, .034]], null, { n: 14 });
      A.zone(null); }
    // sun visor
    if (!A.seul) plaque([[S.miroir[0] + .02, s * .13, S.toit], [S.miroir[0] + .02, s * .50, S.toit], [S.miroir[0] + .17, s * .50, S.toit + .02], [S.miroir[0] + .17, s * .13, S.toit + .02]], [0, 0, .015], null, { r: .02, ...mur });
  }
  // mirror
  const [u, z] = S.miroir; plaque([[u, .115, z - .028], [u, .12, z + .026], [u, .09, z + .036], [u, -.09, z + .036], [u, -.12, z + .026], [u, -.115, z - .028], [u, -.08, z - .036], [u, .08, z - .036]], [-.035, 0, 0], null, { r: .015, b: .008 }); tuyau([[u - .03, 0, z + .02], [u - .05, 0, z + .07], [u - .04, 0, S.toit]], .012, null, { n: 8 });
  // hand brake between the seats
  const h = S.frein; boite(h + .10, h + .22, -.035, .035, .28, .45, "frein_main", { r: .02 }); tuyau([[h + .17, 0, .44], [h + .05, 0, .49], [h - .02, 0, .515]], [.016, .015, .020], "frein_main", { n: 12 }); tuyau([[h - .02, 0, .515], [h - .11, 0, .55]], .019, "frein_main", { n: 14 }); tuyau([[h - .11, 0, .55], [h - .122, 0, .555]], .009, "frein_main", { n: 10 });
}
// wheel at c, leaning by a; W(x, y, e) = point of its plane, x to the driver's right, y up, e towards the driver
const planVolant = (c, a) => (x, y, e = 0) => [c[0] - y * Math.sin(a) + e * Math.cos(a), c[1] - x, c[2] + y * Math.cos(a) + e * Math.sin(a)];
function pedales(A, u, z, V) { // clutch, brake, accelerator, from the driver's left
  V.forEach((v, i) => { const id = ["pedale_emb", "pedale_frein", "pedale_acc"][i], w = i === 2 ? .022 : .032, h = i === 2 ? .062 : .032;
    A.plaque([[u, v + w, z - h], [u, v - w, z - h], [u - .03, v - w, z + h], [u - .03, v + w, z + h]], [-.012, 0, -.006], id, { r: .008 }); for (let k = -2; k < 3; k++) A.trait([[u - .014 - k * h * .18, v + w * .75, z + k * h * .36], [u - .014 - k * h * .18, v - w * .75, z + k * h * .36]], id, .6);
    A.tuyau([[u - .03, v, z], [u - .08, v, z + .10], [u - .07, v, z + .26]], .009, id, { n: 8, nu: 1 }); });
}
const INTERIEURS = {
  "panda": (A, { K, Q }) => {
    const { bloc, plaque, disque, couronne, tuyau, tole, boite, trait } = A, k = (l, u) => l.map(p => K(p[0], p[1], p[2] || u)), av = [-1, 0, 0], T = (l, u, id, e) => trait(k(l, u), id, e), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    habitacle(A, { av: 1.0, siege: 1.60, assise: .60, banc: 2.42, porte: [1.32, 2.36], arriere: [2.40, 2.94], montant: [[1.02, .66, 1.0], [1.28, .61, 1.24], [1.62, .54, 1.46]], miroir: [1.60, 1.33], toit: 1.46, frein: 2.06 });
    // dashboard: one section all along, its upper pad and glove box
    const coupe = [[1.0, 1.0], [1.28, .995], [1.37, .965], [1.405, .90], [1.40, .80], [1.37, .785], [1.405, .765], [1.40, .625], [1.25, .57], [1.0, .57]];
    plaque(coupe.map(([u, z]) => [u, -.645, z]), [0, 1.29, 0], null, { r: .02 });
    T([[948, 574], [1124, 574], [1130, 638], [948, 638], [948, 574]], 1.407, null); T([[952, 606], [1126, 606]], 1.407, null, .6);
    plaque(k([[920, 665], [1186, 665], [1166, 738], [920, 735]], 1.412), [-.012, 0, 0], null, { r: .012 }); disque(K(1055, 686, 1.425), [1, 0, 0], [[.028, 0], [.034, .012]], null); T([[918, 744], [1160, 746]], 1.41, null, .6);
    const buse = (x, y, r, u) => { disque(K(x, y, u), [1, 0, .15], [[r * .82, 0], [r * .86, -.004], [r, 0], [r * 1.04, .03]], "facade"); for (const d of [-.45, 0, .45]) { const c = K(x, y, u + .003), w = r * .8 * Math.sqrt(1 - d * d); trait([[c[0], c[1] + w, c[2] + d * r], [c[0], c[1] - w, c[2] + d * r]], "facade", .7); } };
    buse(1167, 611, .042, 1.42); disque(K(438, 556, 1.40), [1, 0, .3], [[.026, 0], [.026, .02]], null); disque(K(1158, 556, 1.40), [1, 0, .3], [[.026, 0], [.026, .02]], null); buse(405, 612, .042, 1.42);
    // instrument hood and its four dials
    plaque(k([[455, 605], [458, 530], [480, 498], [540, 484], [605, 488], [655, 512], [682, 560], [686, 615], [660, 650], [480, 650]], 1.44), [-.20, 0, -.02], "tableau", { r: .03, b: .012 });
    plaque(k([[474, 600], [478, 535], [500, 508], [550, 497], [600, 500], [640, 520], [662, 562], [664, 606], [640, 628], [490, 628]], 1.443), [-.002, 0, 0], "tableau", { r: .02 });
    for (const [x, y, q] of [[517, 562, .036], [560, 535, .018], [594, 537, .018], [628, 568, .036]]) { const c = K(x, y, 1.446); disque(c, [1, 0, 0], [[q, 0], [q, .003]], "tableau"); for (let i = 0; i < 9; i++) { const a = -.6 + i * .54, p = f => [c[0] + .001, c[1] - Math.cos(a) * q * f, c[2] + Math.sin(a) * q * f]; trait([p(.78), p(.95)], "tableau", .6); } trait([[c[0] + .001, c[1], c[2]], [c[0] + .001, c[1] + q * .6, c[2] - q * .4]], "tableau"); }
    // centre pod: upper face, then the console coming towards the seats down to the floor
    plaque(k([[722, 488], [876, 490], [890, 560], [908, 650], [902, 735], [880, 775], [730, 775], [702, 735], [694, 645], [712, 560]], 1.475), [-.16, 0, 0], null, { r: .02, b: .010 });
    const flanc = (y, xl, xr, u, b) => { const a = K(xl, y, u - b), c = K((xl + xr) / 2, y, u), d = K(xr, y, u - b), z = c[2]; return [[1.30, a[1] + .01, z], [u - b, a[1], z], [u - b * .25, a[1] * .55 + c[1] * .45, z], c, [u - b * .25, d[1] * .55 + c[1] * .45, z], [u - b, d[1], z], [1.30, d[1] - .01, z]]; };
    tole([flanc(765, 706, 898, 1.485, .01), flanc(795, 716, 892, 1.54, .04), flanc(845, 736, 880, 1.60, .07), flanc(868, 742, 874, 1.605, .08), flanc(910, 758, 866, 1.58, .08), flanc(960, 775, 855, 1.54, .08)], null);
    // radio
    plaque(k([[730, 502], [871, 503], [880, 568], [722, 567]], 1.482), [-.02, 0, 0], "autoradio", { r: .008, b: .003 }); T([[751, 511], [845, 511], [846, 529], [750, 529], [751, 511]], 1.484, "autoradio"); T([[765, 506], [832, 506]], 1.484, "autoradio", 1.4);
    for (const x of [741, 858]) disque(K(x, 550, 1.496), [1, 0, 0], [[.011, 0], [.013, .003], [.013, .015]], "autoradio"); for (let i = 0; i < 6; i++) T(rect(757 + i * 14.5, 545, 769 + i * 14.5, 560).concat([[757 + i * 14.5, 545]]), 1.484, "autoradio", .7); T([[752, 538], [847, 538]], 1.484, "autoradio", .7);
    // vents, hazard switch, heater rings and knobs, window switches
    buse(728, 614, .036, 1.485); buse(870, 615, .036, 1.485);
    plaque(k([[766, 588], [831, 588], [829, 604], [822, 621], [775, 621], [768, 604]], 1.483), [-.01, 0, 0], "facade", { r: .006 }); plaque(k(rect(782, 589, 814, 606), 1.488), [-.006, 0, 0], "facade", { r: .003 }); T([[798, 592], [805, 603], [791, 603], [798, 592]], 1.489, "facade"); T([[784, 607], [784, 620]], 1.484, "facade", .7); T([[813, 607], [813, 620]], 1.484, "facade", .7);
    for (const [x, y, q, a] of [[733, 681, .038, .6], [772, 651, .025, 0], [865, 681, .038, -.6], [827, 652, .025, .7]]) { const c = K(x, y, 1.482); disque(c, [1, 0, 0], [[q * .86, 0], [q * .9, -.004], [q, -.003], [q, .01]], "facade"); disque([c[0] + .012, c[1], c[2]], [1, 0, 0], [[q * .55, 0], [q * .62, .012]], "facade"); const d = [0, Math.cos(a) * q * .56, Math.sin(a) * q * .56], n = [0, -Math.sin(a) * q * .14, Math.cos(a) * q * .14], f = [c[0] + .022, c[1], c[2]]; plaque([v3.add(v3.add(f, d), n), v3.add(v3.add(f, d), n, -1), v3.add(v3.add(f, d, -1), n, -1), v3.add(v3.add(f, d, -1), n)], [-.012, 0, 0], "facade", { r: .003 }); }
    for (const l of [[[714, 719], [746, 719], [742, 747], [720, 747]], [[854, 718], [886, 718], [881, 747], [858, 747]]]) { plaque(k(l, 1.484), [-.01, 0, 0], "leve_vitre", { r: .004 }); const m = (l[0][0] + l[1][0]) / 2; T([[m, 724], [m + 4, 730], [m - 4, 730], [m, 724]], 1.485, "leve_vitre", .7); T([[m, 743], [m + 4, 737], [m - 4, 737], [m, 743]], 1.485, "leve_vitre", .7); }
    // gear lever: ring, gaiter, knob
    const g = K(800, 822, 1.565), kn = K(811, 730, 1.665); disque([g[0], g[1], g[2] + .012], [.45, 0, 1], [[.066, 0], [.074, .004], [.076, .02]], "levier", { n: 28 }); tuyau([[g[0], g[1], g[2] + .01], v3.mix(g, kn, .3), v3.mix(g, kn, .62)], [.060, .036, .016], "levier", { ann: .022, n: 16 }); tuyau([v3.mix(g, kn, .55), v3.mix(g, kn, .86)], .010, "levier", { n: 10 }); tuyau([v3.mix(g, kn, .78), v3.mix(g, kn, .9), kn, v3.mix(g, kn, 1.09), v3.mix(g, kn, 1.13)], [.013, .019, .025, .021, .008], "levier", { n: 18 });
    // steering wheel, column, stalks, key
    const a = .40, c = K(503, 630, 1.665), W = planVolant(c, a), ax = [Math.cos(a), 0, Math.sin(a)], ar = v3.add([0, 0, 0], ax, -1);
    couronne(c, ax, .178, .0165, "volant"); const P = (l, e, ep, o) => plaque(l.map(p => W(p[0], p[1], e)), ar.map(x => x * ep), "volant", o);
    P([[-.168, .042], [-.07, .05], [-.07, -.02], [-.168, .004]], .004, .018, { r: .008 }); P([[.168, .042], [.07, .05], [.07, -.02], [.168, .004]], .004, .018, { r: .008 }); P([[-.036, -.06], [.036, -.06], [.046, -.166], [-.046, -.166]], .004, .018, { r: .008 });
    P([[-.082, .055], [-.03, .072], [.03, .072], [.082, .055], [.092, -.01], [.055, -.082], [-.055, -.082], [-.092, -.01]], .026, .045, { r: .03, b: .012 }); disque(W(0, .022, .028), ax, [[.017, 0], [.020, .002], [.020, .006]], "volant"); trait([[-.034, -.05], [.034, -.05], [.034, -.066], [-.034, -.066], [-.034, -.05]].map(p => W(p[0], p[1], .027)), "volant", .6);
    tuyau([W(0, 0, -.02), W(0, -.005, -.07), W(0, -.02, -.26)], [.05, .045, .045], null, { n: 16 }); tuyau([W(.05, .01, -.075), W(.14, .03, -.07), W(.205, .045, -.06)], [.010, .009, .012], "essuie_cmd", { n: 10 }); tuyau([W(-.05, .01, -.075), W(-.14, .03, -.07), W(-.205, .045, -.06)], [.010, .009, .012], null, { n: 10 });
    tuyau([W(.05, -.05, -.13), W(.085, -.055, -.12)], .014, null, { n: 12 }); plaque([W(.088, -.045, -.12), W(.115, -.045, -.12), W(.115, -.068, -.12), W(.088, -.068, -.12)], [-.004, 0, 0], null, { r: .005 });
    pedales(A, 1.26, .43, [.46, .33, .215]);
    // under the dashboard, usual place
    boite(1.33, 1.39, .50, .62, .47, .565, "fusibles_hab", { r: .008 }); boite(1.37, 1.40, .30, .36, .53, .565, "diag", { r: .004 }); boite(1.30, 1.38, -.40, -.22, .50, .565, "filtre_hab", { r: .008 });
    // cup holders
    boite(1.74, 2.12, -.095, .095, .28, .395, null, { r: .03 }); for (const v of [.045, -.045]) disque([1.83, v, .405], [0, 0, 1], [[.036, 0], [.042, .004], [.042, .10]], null);
  },
  "107": (A, { K, Q }) => {
    const { bloc, plaque, disque, couronne, tuyau, tole, boite, trait } = A, k = (l, u) => l.map(p => K(p[0], p[1], p[2] || u)), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    habitacle(A, { av: .95, siege: 1.60, assise: .575, monobloc: 1, banc: 2.40, porte: [1.18, 2.24], flanc: [2.30, 2.94], encastre: 1, montant: [[.98, .66, 1.0], [1.24, .61, 1.20], [1.58, .53, 1.40]], miroir: [1.529, 1.27], toit: 1.41, frein: 2.06 });
    // dashboard: soft top, passenger pad with its shelf underneath
    const coupe = [[.92, 1.0], [1.12, 1.01], [1.26, .985], [1.31, .93], [1.31, .80], [1.27, .765], [1.10, .765], [1.10, .64], [1.25, .635], [1.26, .61], [1.05, .58], [.92, .58]];
    plaque(coupe.map(([u, z]) => [u, -.65, z]), [0, .49, 0], null, { r: .015 }); plaque([[.92, 1.0], [1.12, 1.01], [1.25, .98], [1.28, .93], [1.27, .62], [1.05, .58], [.92, .58]].map(([u, z]) => [u, -.16, z]), [0, .81, 0], null, { r: .015 });
    trait([[1.17, -.22, 1.008], [1.17, -.60, 1.008], [1.225, -.60, .998], [1.287, -.60, .963], [1.287, -.22, .963], [1.225, -.22, .998], [1.17, -.22, 1.008]], null); trait([[1.0, -.6, 1.007], [1.0, .6, 1.007]], null); trait([[1.03, -.6, 1.008], [1.03, .6, 1.008]], null, .6);
    // centre stack: housing, round speaker grille on top, screen, slot, switches
    const F = (y, z, e = 0) => [1.335 + (.90 - z) * .30 + e, y, z]; // its leaning front face
    plaque([F(.155, .965), F(-.155, .965), F(-.165, .80), F(-.13, .665), F(-.05, .625), F(.05, .625), F(.13, .665), F(.165, .80)], [-.14, 0, .01], null, { r: .03, b: .010 });
    disque([1.235, -.0, 1.012], [.18, 0, 1], [[.082, 0], [.090, .004], [.090, .04]], null, { n: 30 }); for (let i = -4; i < 5; i++) { const w = Math.sqrt(.08 * .08 - (i * .017) ** 2); trait([[1.235 + i * .017, -w, 1.014 - i * .003], [1.235 + i * .017, w, 1.014 - i * .003]], null, .7); }
    const E = (y, z, e = 0) => [1.334 - (z - .936) * .40 + .022 + e, y, z]; plaque([E(.130, 1.014), E(-.130, 1.014), E(-.130, .858), E(.130, .858)], [-.022, 0, -.006], "autoradio", { r: .005, b: .003 }); trait([[.120, 1.006], [-.122, 1.006], [-.122, .866], [.120, .866], [.120, 1.006]].map(p => E(p[0], p[1], .001)), "autoradio", .8);
    for (let i = 0; i < 6; i++) { const y = .112 - i * .039; trait([[y, .912], [y - .032, .912], [y - .032, .894], [y, .894], [y, .912]].map(p => E(p[0], p[1], .001)), "autoradio", .6); } trait([[.10, .975], [-.10, .975]].map(p => E(p[0], p[1], .001)), "autoradio", .6); trait([[.012, .950], [-.012, .950], [-.012, .930], [.012, .930], [.012, .950]].map(p => E(p[0], p[1], .001)), "autoradio", .6); for (let i = 0; i < 6; i++) disque(E(.126, .99 - i * .018, .002), [1, 0, .4], [[.002, 0], [.002, .002]], "autoradio", { n: 6 });
    plaque([F(.095, .835, .002), F(-.095, .835, .002), F(-.095, .805, .002), F(.095, .805, .002)], [-.004, 0, 0], null, { r: .006 });
    plaque([F(.088, .786, .008), F(-.088, .786, .008), F(-.088, .757, .008), F(.088, .757, .008)], [-.012, 0, 0], "facade", { r: .010, b: .002 }); plaque([F(.030, .788, .011), F(-.030, .788, .011), F(-.027, .755, .011), F(.027, .755, .011)], [-.01, 0, 0], "facade", { r: .003 }); trait([F(0, .782, .013), F(.011, .763, .013), F(-.011, .763, .013), F(0, .782, .013)], "facade");
    // white heater panel: middle knob, one sliding wheel at each end
    tole([[.715, 0], [.700, .012], [.672, .012], [.652, 0]].map(([z, e]) => [.135, .07, 0, -.07, -.135].map(y => F(y, z, .012 + e - y * y * .8))), "facade");
    disque(F(0, .715, .035), [1, 0, .3], [[.018, 0], [.021, .004], [.021, .024]], "facade"); for (const s of [1, -1]) { disque(F(s * .128, .69, .030), [.8, -s * -.6, .2], [[.026, 0], [.032, .006], [.034, .028]], "facade"); plaque([F(s * .10, .683, .046), F(s * .15, .69, .046), F(s * .15, .676, .046), F(s * .10, .670, .046)], [-.02, 0, 0], "facade", { r: .003 }); } for (let i = 0; i < 5; i++) trait([F(-.055 - i * .008, .70, .018), F(-.055 - i * .008, .69, .019)], "facade", .8);
    // lower console: open bin, cup holders, gear lever
    for (const s of [1, -1]) plaque([[1.30, s * .115, .63], [1.40, s * .115, .60], [1.52, s * .10, .46], [1.58, s * .095, .44], [1.58, s * .095, .28], [1.15, s * .115, .28], [1.15, s * .115, .63]], [0, -s * .018, 0], null, { r: .012 });
    bloc([[1.62, .092, .435], [1.62, -.092, .435], [1.32, -.10, .435], [1.32, .10, .435]], .28, null, { r: .01 }); for (const s of [1, -1]) disque([1.385, s * .045, .447], [0, 0, 1], [[.036, 0], [.041, .003], [.041, .02]], null); trait([[1.26, 0, .50], [1.26, .01, .50]], null);
    disque([1.33, -.01, .53], [1, 0, .2], [[.012, 0], [.014, .003], [.014, .03]], null, { n: 14 });
    bloc([[1.50, .062, .468], [1.50, -.062, .468], [1.66, -.075, .468], [1.75, -.045, .468], [1.75, .045, .468], [1.66, .075, .468]], .28, "levier", { r: .02, b: .008 }); tuyau([[1.60, 0, .462], [1.605, 0, .505], [1.615, 0, .545]], [.055, .034, .016], "levier", { ann: .016, n: 14 }); tuyau([[1.612, 0, .53], [1.628, 0, .585]], .009, "levier", { n: 10 }); tuyau([[1.624, 0, .565], [1.632, 0, .592], [1.638, 0, .615], [1.642, 0, .632]], [.014, .022, .024, .008], "levier", { n: 18 });
    // steering wheel, column, stalks, key
    const a = .42, c = [1.509, .331, .881], W = planVolant(c, a), ax = [Math.cos(a), 0, Math.sin(a)], ar = v3.add([0, 0, 0], ax, -1), P = (l, e, ep, o) => plaque(l.map(p => W(p[0], p[1], e)), ar.map(x => x * ep), "volant", o);
    couronne(c, ax, .178, .0165, "volant"); P([[-.168, .030], [-.07, .036], [-.05, -.035], [-.168, -.004]], .004, .018, { r: .008 }); P([[.168, .030], [.07, .036], [.05, -.035], [.168, -.004]], .004, .018, { r: .008 }); P([[-.030, -.05], [.030, -.05], [.030, -.166], [-.030, -.166]], .004, .018, { r: .008 });
    P([[-.098, .040], [-.03, .058], [.03, .058], [.098, .040], [.088, -.002], [.034, -.075], [.030, -.108], [-.030, -.108], [-.034, -.075], [-.088, -.002]], .028, .045, { r: .02, b: .010 }); trait([[-.012, -.006], [-.004, .004], [-.010, .016], [.002, .012], [.008, .026], [.012, .016], [.006, .004], [.012, -.008], [.002, -.002], [-.002, -.016]].map(p => W(p[0], p[1] + .008, .029)), "volant");
    tuyau([W(0, 0, -.02), W(0, -.005, -.06), W(0, -.02, -.22)], [.05, .046, .046], null, { n: 16 }); tuyau([W(.05, .01, -.065), W(.13, .022, -.06), W(.20, .03, -.05)], [.010, .009, .013], "essuie_cmd", { n: 10 }); tuyau([W(-.05, .01, -.065), W(-.13, .022, -.06), W(-.20, .03, -.05)], [.010, .009, .013], null, { n: 10 });
    disque(W(.075, -.06, -.09), [1, -.3, .1], [[.016, 0], [.020, .004], [.020, .05]], null); plaque([W(.066, -.05, -.07), W(.084, -.05, -.07), W(.084, -.082, -.07), W(.066, -.082, -.07)], [-.004, 0, 0], null, { r: .004 });
    // speedometer on the column, rev counter pod, side vent
    disque(W(0, .125, -.055), ax, [[.074, 0], [.082, -.006], [.090, 0], [.094, .05], [.075, .13]], "tableau", { n: 30 }); { const M = (x, y) => W(x, .125 + y, -.053); for (let i = 0; i < 13; i++) { const w = -.7 + i * .378; trait([M(Math.cos(w) * .058, Math.sin(w) * .058), M(Math.cos(w) * .069, Math.sin(w) * .069)], "tableau", .7); } trait([M(0, 0), M(-.045, -.02)], "tableau"); trait([M(-.025, -.03), M(.025, -.03), M(.025, -.045), M(-.025, -.045), M(-.025, -.03)], "tableau", .7); }
    { const p = K(332, 462, 1.27); disque(p, [1, -.28, .15], [[.038, 0], [.043, -.005], [.048, .002], [.048, .05], [.030, .075]], "tableau", { n: 26 }); tuyau([[p[0] - .03, p[1], p[2] - .03], [p[0] - .05, p[1], .985]], .016, "tableau", { n: 10 }); const q = K(286, 572, 1.29); disque(q, [1, 0, .1], [[.038, 0], [.040, -.004], [.048, 0], [.050, .05]], "facade"); for (const d of [-.5, 0, .5]) trait([[q[0] + .005, q[1] + .034 * Math.sqrt(1 - d * d), q[2] + d * .036], [q[0] + .005, q[1] - .034 * Math.sqrt(1 - d * d), q[2] + d * .036]], "facade", .7); const s = [1.33, -.56, .87]; disque(s, [1, 0, .1], [[.038, 0], [.040, -.004], [.048, 0], [.050, .03]], "facade"); }
    pedales(A, 1.12, .42, [.45, .33, .215]);
    { // fuses on both sides of the speedometer, 8 and 8, in one block with it (said by the user; same place in the handbooks, under the trim)
      const e = -.078, B = (x0, y0, x1, y1, e, ep, o) => plaque([W(x0, y0, e), W(x1, y0, e), W(x1, y1, e), W(x0, y1, e)], ar.map(x => x * ep), "fusibles_hab", o);
      B(-.140, .066, .140, .186, e - .032, .022, { r: .012 }); // the common base behind the dial
      for (const s of [1, -1]) { B(s * .096, .060, s * .142, .192, e, .032, { r: .005, b: .002 }); for (let i = 0; i < 8; i++) B(s * .104, .0675 + i * .0152, s * .134, .0780 + i * .0152, e + .008, .010, { r: .002 }); }
    } boite(1.23, 1.26, .43, .49, .54, .578, "diag", { r: .004 }); boite(1.12, 1.22, -.40, -.22, .50, .575, "filtre_hab", { r: .008 });
    // window crank on the door
    { // electric window switch: the round piece of the door, placed on the photo (ray cut at the door panel)
      const a = Q(159, 906, .3), b = Q(159, 906, .8), t = (.655 - a[1]) / (b[1] - a[1]), c = a.map((x, i) => x + (b[i] - x) * t);
      for (const s of [1, -1]) { const P = (u, z, e) => [c[0] + u, s * (.655 - e), c[2] + z];
        disque(P(0, 0, .018), [0, -s, 0], [[.040, 0], [.046, .005], [.050, .022]], "leve_vitre");
        plaque([P(-.012, -.034, .030), P(-.012, .034, .030), P(.014, .034, .030), P(.014, -.034, .030)], [0, s * .014, 0], "leve_vitre", { r: .008, b: .003 });
        trait([P(-.005, -.016, .031), P(-.005, .022, .031), P(.006, .022, .031), P(.006, -.016, .031), P(-.005, -.016, .031)], "leve_vitre", .8); } }
  },
};
// L given: in the car frame of the app (x = L/2 - u)
/* ---- behind a wheel, wheel off: front (disc, caliper, strut, wishbone, driveshaft) or rear (drum, twist beam, spring, damper).
   Built from the exploded drawings of the makers and the wheel sizes of each car, not from photos of these two cars.
   x = distance behind the axle, v outwards, z up; s = 1 on the driver's side, -1 on the other. */
const TRAINS = {
  "107": { ax: 0, disque: .1235, ep: .020, vent: 1, tambour: .100, tour: .80, lien: "triangle", haut: .70 },
  "panda": { ax: 0, disque: .120, ep: .011, vent: 0, tambour: .0925, tour: .84, lien: "jambe", haut: .66 },
};
function trainRoulant(A, id, u, r, s, avant, sansTraverse) {
  const { plaque, disque, tuyau, rond, tole, trait } = A, T = TRAINS[id], p = (x, v, z) => [u + x, s * v, z], out = [0, s, 0], mur = { lay: -1 }, tour = (R, v, k, id, n = 40) => trait([...Array(n + 1).keys()].map(i => { const a = i / n * 2 * Math.PI; return p(Math.cos(a) * R, v, r + Math.sin(a) * R); }), id, k);
  const arc = (R, a0, a1, n) => [...Array(n + 1).keys()].map(i => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * R, Math.sin(a) * R]; });
  const helice = (a, b, R, tours, f, id) => { const d = v3.uni(v3.sub(b, a)), e = v3.uni(v3.cross(d, [0, 1, 0])), g = v3.cross(d, e), n = Math.round(tours * 14), l = [];
    for (let i = 0; i <= n; i++) { const w = i / 14 * 2 * Math.PI, t = i / n; l.push(v3.add(v3.add(v3.mix(a, b, Math.max(0, Math.min(1, (t - .04) / .92))), e, Math.cos(w) * R), g, Math.sin(w) * R)); } tuyau(l, f, id, { n: 7, nu: 1, m: 1 }); };
  // wheel arch, open towards us
  tole([.73, .62, .50].map(v => arc(.335, -.12, Math.PI + .12, 14).map(([x, z]) => p(x, v, r + .02 + z))), null, mur);
  { // the sill next to the wheel, with the two notches of the jacking point
    const a = avant ? .42 : -.62, b = avant ? .72 : -.42; plaque([[a, .19], [b, .19], [b, .165], [(a + b) / 2 + .045, .165], [(a + b) / 2 + .040, .174], [(a + b) / 2 + .030, .165], [(a + b) / 2 - .030, .165], [(a + b) / 2 - .040, .174], [(a + b) / 2 - .045, .165], [a, .165]].map(([x, z]) => p(x, .722, z)), [0, -s * .012, 0], "levage"); plaque([[a, .19], [b, .19], [b, .25], [a, .25]].map(([x, z]) => p(x, .732, z)), [0, -s * .05, 0], "levage", { r: .008 }); }
  if (avant) {
    const R = T.disque, f = .678;
    // hub, disc, its four wheel bolt holes
    disque(p(0, .728, r), out, [[.018, 0], [.026, .004], [.028, .010], [.028, .02]], "roulement"); disque(p(0, .7282, r), out, [[.011, 0], [.012, .001], [.012, .004]], "roulement", { n: 6 });
    disque(p(0, .718, r), out, [[.029, 0], [.064, 0], [.069, .004], [.070, .040], [R - .002, .040], [R, .042], [R, .038 + T.ep], [R - .002, .040 + T.ep], [.05, .040 + T.ep]], "disque", { n: 40 });
    tour(.077, f + .001, .5, "disque"); tour(R - .006, f + .001, .5, "disque");
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, c = [Math.cos(a) * .049, Math.sin(a) * .049]; trait([...Array(11).keys()].map(k => p(c[0] + Math.cos(k * .2 * Math.PI) * .0065, .7185, r + c[1] + Math.sin(k * .2 * Math.PI) * .0065)), "disque", .9); }
    if (T.vent) for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI, c = Math.cos(a) * (R + .0005), d = Math.sin(a) * (R + .0005); trait([p(c, f - .006, r + d), p(c, f - T.ep + .006, r + d)], "disque", .8); }
    disque(p(0, .640, r), out, [[R + .004, 0], [R + .006, .002], [R + .006, .005]], "disque", { n: 36 }); // dust shield
    // caliper on the front of the disc, opposite the steering arm; its two pads
    const c0 = Math.PI - .12, g = (R0, R1, h, v) => [...arc(R1, c0 - h, c0 + h, 8), ...arc(R0, c0 + h, c0 - h, 5)].map(([x, z]) => p(x, v, r + z)), q = (R, da, v) => p(Math.cos(c0 + da) * R, v, r + Math.sin(c0 + da) * R);
    plaque(g(.080, R + .001, .56, .692), [0, -s * .013, 0], "plaquettes", { r: .004 }); plaque(g(.080, R + .001, .56, f - T.ep - .001), [0, -s * .013, 0], "plaquettes", { r: .004 });
    plaque(g(.083, R + .024, .43, .712), [0, -s * .022, 0], "etrier", { r: .010, b: .004 }); plaque(g(R + .004, R + .024, .38, .695), [0, -s * .06, 0], "etrier", { r: .004 }); plaque(g(.078, R + .024, .45, f - T.ep - .014), [0, -s * .040, 0], "etrier", { r: .010, b: .003 });
    trait([q(.095, -.17, .7125), q(R + .010, -.13, .7125), q(R + .010, .13, .7125), q(.095, .17, .7125), q(.095, -.17, .7125)], "etrier", .9);
    disque(q(.103, 0, .612), [0, -s, 0], [[.022, -.034], [.029, -.030], [.031, 0]], "etrier"); for (const a of [-.62, .62]) tuyau([q(.118, a, .640), q(.118, a, .585)], .0095, "etrier", { n: 12 });
    for (const a of [-.62, .62]) disque(q(.118, a, .578), [0, -s, 0], [[.007, -.008], [.008, 0]], "etrier", { n: 6 });
    // knuckle with its steering arm (rear) and the clamp of the strut
    plaque([[-.055, .03], [-.045, .075], [-.02, .13], [.025, .13], [.045, .07], [.13, .012], [.135, -.012], [.05, -.03], [.03, -.085], [-.03, -.085], [-.05, -.03]].map(([x, z]) => p(x, .632, r + z)), [0, -s * .034, 0], "roulement", { r: .014, b: .004 });
    disque(p(0, .600, r), [0, -s, 0], [[.040, -.012], [.044, -.008], [.046, 0]], "roulement");
    // strut: tube, spring seat, spring, bellows, top mount
    const b = p(0, .598, r + .09), h = p(.035, .505, T.tour), J = t => v3.mix(b, h, t);
    tuyau([J(0), J(.52)], .0255, "amort_av", { n: 18, m: 2 }); tuyau([J(.0), J(.13)], .033, "roulement", { n: 16, m: 2 }); tuyau([J(.52), J(.97)], .010, "amort_av", { n: 12, m: 2 });
    const d = v3.uni(v3.sub(h, b)), S0 = J(.44); disque(S0, d, [[.030, -.004], [.070, 0], [.074, .003], [.074, .008], [.03, .016]], "amort_av", { n: 28 });
    tuyau([J(.56), J(.88)], [.026, .030], "amort_av", { ann: .016, creux: .22, n: 14 });
    helice(v3.add(S0, d, .010), J(.93), .061, 4.6, .0062, "ressort_av");
    disque(J(1), d, [[.020, -.012], [.034, 0], [.058, .008], [.070, .016], [.070, .026], [.03, .030]], "ressort_av", { n: 28 }); disque(v3.add(h, d, .026), d, [[.010, 0], [.011, .002], [.011, .014]], "ressort_av", { n: 6 });
    // wishbone, its two bushes, ball joint
    const zt = r - .100; plaque([[-.022, .600], [.022, .600], [.060, .500], [.215, .390], [.262, .372], [.262, .318], [.205, .318], [.110, .385], [.028, .375], [.022, .318], [-.055, .318], [-.055, .372]].map(([x, v]) => p(x, v, zt)), [0, 0, -.026], "triangle", { r: .014, b: .004 });
    trait([p(.012, .53, zt + .001), p(.045, .455, zt + .001), p(.115, .418, zt + .001), p(.02, .405, zt + .001), p(.012, .53, zt + .001)], "triangle", .8);
    tuyau([p(-.062, .335, zt - .013), p(.032, .335, zt - .013)], .026, "triangle", { n: 18, m: 1 }); tuyau([p(-.072, .335, zt - .013), p(.042, .335, zt - .013)], .009, "triangle", { n: 8, m: 1 }); rond(p(.235, .345, zt + .012), [[.010, -.010], [.010, 0], [.026, .001], [.030, .006], [.030, .042], [.026, .048]], "triangle");
    rond(p(0, .598, zt + .044), [[.009, -.008], [.010, .008], [.016, .012], [.024, .030], [.024, .036], [.030, .040], [.030, .066], [.02, .076]], "rotule", { n: 18 });
    // steering: rack boot, rod, ball joint on the arm
    const zd = r + .002; tuyau([p(.128, .20, zd + .012), p(.128, .355, zd + .008)], [.031, .017], "soufflet_dir", { ann: .018, creux: .2, n: 16 }); tuyau([p(.128, .10, zd + .013), p(.128, .20, zd + .012)], .028, "soufflet_dir", { n: 16, m: 1 });
    tuyau([p(.128, .355, zd + .008), p(.124, .545, zd - .020)], .0085, "rotule_dir", { n: 10, m: 1 }); tuyau([p(.125, .49, zd - .013), p(.124, .565, zd - .024)], .013, "rotule_dir", { n: 6, m: 1 }); rond(p(.122, .590, zd + .004), [[.010, -.010], [.012, .006], [.021, .018], [.021, .036], [.015, .042]], "rotule_dir", { n: 16 });
    // driveshaft: outer joint and its boot, shaft, inner boot and tulip
    disque(p(0, .562, r), [0, -s, 0], [[.040, -.030], [.043, -.026], [.044, 0]], "cardan"); tuyau([p(0, .560, r), p(-.004, .470, r)], [.043, .018], "soufflet", { ann: .020, creux: .16, n: 20 });
    tuyau([p(-.004, .470, r), p(-.018, .275, r + .012)], .0125, "cardan", { n: 12, m: 1 }); tuyau([p(-.018, .275, r + .012), p(-.024, .200, r + .016)], [.018, .038], "soufflet", { ann: .020, creux: .14, n: 20 }); tuyau([p(-.024, .200, r + .016), p(-.030, .115, r + .020)], .041, "cardan", { n: 20, m: 1 });
    // anti-roll bar and its link: to the wishbone (107) or to the strut (Panda)
    const jambe = T.lien === "jambe", bz = r - .03, bout = jambe ? p(.070, .515, r - .010) : p(.050, .470, r - .012);
    tuyau([p(.305, .0, bz + .01), p(.300, .30, bz + .01), p(.270, .405, bz), p(.160, .455, bz + .005), bout], .0105, "barre", { n: 12 }); plaque([p(.278, .235, bz + .035), p(.278, .285, bz + .035), p(.278, .285, bz - .018), p(.278, .235, bz - .018)], [.052, 0, 0], "barre", { r: .008, b: .003 });
    if (jambe) { const e = v3.add(J(.36), [.028, s * -.02, 0]); tuyau([v3.add(bout, [0, s * .016, 0]), e], .006, "biellette", { n: 10, m: 1 }); for (const c of [v3.add(bout, [0, s * .016, 0]), e]) disque(v3.add(c, out, .010), out, [[.010, 0], [.014, .004], [.014, .018], [.008, .024]], "biellette", { n: 14 }); }
    else { tuyau([p(.050, .470, r + .024), p(.050, .470, zt - .050)], .0052, "biellette", { n: 10, m: 1 }); for (const z of [r + .014, r - .024, zt + .022, zt - .028]) rond(p(.050, .470, z), [[.012, 0], [.017, .003], [.017, .011], [.012, .014]], "biellette", { n: 14 }); }
    // brake hose: caliper, clip on the strut, body
    const pl = J(.22); tuyau([q(.103, .05, .578), p(-.120, .555, r + .075), [pl[0] - .036, pl[1] - s * .012, pl[2]], p(-.055, .470, r + .215), p(-.030, .400, r + .225)], .0055, "flexible", { n: 9 }); plaque([v3.add(pl, [-.050, 0, .006]), v3.add(pl, [-.018, 0, .006]), v3.add(pl, [-.018, 0, -.006]), v3.add(pl, [-.050, 0, -.006])], [0, -s * .02, 0], "flexible", { r: .002 });
    // subframe
    plaque([p(-.075, .0, zt - .002), p(-.075, .318, zt - .002), p(.30, .318, zt - .002), p(.30, .0, zt - .002)], [0, 0, -.05], null, { r: .02, ...mur });
  } else {
    const R = T.tambour + .012;
    disque(p(0, .742, r), out, [[.016, 0], [.024, .003], [.026, .008], [.026, .026]], "roulement_ar"); // grease cap, bearing
    disque(p(0, .720, r), out, [[.030, 0], [.066, 0], [.072, .005], [.073, .012], [R - .008, .016], [R - .002, .021], [R, .028], [R, .062], [R + .005, .063], [R + .005, .070]], "tambour", { n: 40 }); tour(R - .014, .7045, .5, "tambour");
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, c = [Math.cos(a) * .049, Math.sin(a) * .049]; trait([...Array(11).keys()].map(k => p(c[0] + Math.cos(k * .2 * Math.PI) * .0065, .7205, r + c[1] + Math.sin(k * .2 * Math.PI) * .0065)), "tambour", .9); }
    disque(p(0, .648, r), out, [[R + .006, 0], [R + .008, .002], [R + .008, .006], [.06, .014]], "machoires", { n: 40 }); // back plate that carries the shoes
    disque(p(0, .632, r + .070), [0, -s, 0], [[.012, -.012], [.020, -.008], [.021, 0]], "machoires", { n: 14 }); tuyau([p(.014, .622, r + .078), p(.016, .600, r + .080)], .0045, "machoires", { n: 6, m: 1 });
    // twist beam: arm, cross beam, bush and its bracket under the body
    const px = -.375, pz = r + .040; plaque([[.055, .045], [.055, -.045], [-.02, -.050], [-.16, -.030], [px, -.002], [px - .020, .040], [px, .078], [-.16, .045], [-.03, .052]].map(([x, z]) => p(x, .612, r + z)), [0, -s * .050, 0], "essieu", { r: .014, b: .005 });
    if (!sansTraverse) plaque([[-.330, -.020], [-.330, .055], [-.318, .062], [-.250, .062], [-.250, .048], [-.312, .046], [-.312, -.020]].map(([x, z]) => p(x, .562, r + z)), [0, -s * 1.124, 0], "essieu", { r: .003 });
    disque(p(px, .628, pz), out, [[.012, 0], [.013, .001], [.030, .002], [.034, .006], [.034, .066]], "silentbloc", { n: 24 }); disque(p(px, .640, pz), out, [[.009, 0], [.010, .002], [.010, .012]], "silentbloc", { n: 6 });
    plaque([[px - .045, .175], [px + .050, .175], [px + .030, .030], [px, .015], [px - .028, .030]].map(([x, z]) => p(x, .648, r + z)), [0, -s * .005, 0], "silentbloc", { r: .010, ds: true });
    // spring on the arm, ahead of the wheel; damper behind it
    const sz = r + .052, sh = r + .265; rond(p(-.150, .500, sz + .004), [[.050, 0], [.058, .004], [.058, .014], [.03, .020]], "ressort_ar"); plaque([[-.205, .570], [-.095, .570], [-.095, .445], [-.205, .445]].map(([x, v]) => p(x, v, sz - .014)), [0, 0, -.020], "essieu", { r: .020 });
    helice(p(-.150, .500, sz + .008), p(-.150, .500, sh - .006), .050, 5, .0060, "ressort_ar"); rond(p(-.150, .500, sh + .014), [[.030, 0], [.056, .006], [.058, .010], [.058, .020]], "ressort_ar"); rond(p(-.150, .500, sh - .004), [[.020, 0], [.024, .010], [.022, .050], [.014, .064]], "ressort_ar", { n: 14 });
    const b = p(.085, .575, r - .030), h = p(.040, .530, T.haut), J = t => v3.mix(b, h, t);
    disque(v3.add(b, out, .022), out, [[.010, 0], [.019, .002], [.019, .044]], "amort_ar", { n: 18 }); disque(v3.add(b, out, .034), out, [[.009, 0], [.010, .002], [.010, .012]], "amort_ar", { n: 6 }); plaque([[.030, .010], [.075, .000], [.105, -.022], [.100, -.050], [.070, -.052], [.030, -.040]].map(([x, z]) => p(x, .604, r + z)), [0, -s * .008, 0], "essieu", { r: .008 });
    tuyau([J(.05), J(.56)], .0215, "amort_ar", { n: 16, m: 1 }); tuyau([J(.50), J(.88)], .0265, "amort_ar", { n: 16, m: 1 }); tuyau([J(.88), J(1.03)], .0075, "amort_ar", { n: 10, m: 1 }); const d = v3.uni(v3.sub(h, b)); disque(J(.95), d, [[.018, -.012], [.030, -.010], [.032, 0], [.032, .010], [.022, .016]], "amort_ar", { n: 18 });
    // hand brake cable and brake hose, along the arm
    tuyau([p(-.045, .632, r - .035), p(-.090, .598, r - .062), p(-.230, .545, r - .040), p(-.420, .480, r + .020), p(-.560, .360, r + .050)], .0062, "frein_main_ar", { n: 8 }); tuyau([p(-.045, .634, r - .035), p(-.075, .612, r - .055)], .010, "frein_main_ar", { n: 10, m: 1 });
    tuyau([p(.004, .630, r + .072), p(-.040, .600, r + .086), p(-.200, .555, r + .066), p(-.290, .545, r + .075)], .0032, "flexible", { n: 6 }); tuyau([p(-.290, .545, r + .075), p(-.345, .530, r + .060), p(-.400, .505, r + .105), p(-.440, .490, r + .150)], .0062, "flexible", { n: 9 });
  }
}
function moteurFil(id, L, dedans) {
  const A = atelier(dedans === "ar" ? "ar" : null), C = camMoteur(dedans ? CAM_INTERIEUR[id] : id); (dedans ? INTERIEURS : MOTEURS)[id](A, dedans ? C : C.Q);
  const m = versAppli(A, id, L); if (dedans === true) m.fantome = new Set(["sieges", "banquette"]); // seats barely drawn: they hid the rest of the cabin (asked by the user)
  return m;
}
// what is behind one wheel: F = car of filModel (its axles and wheel radius)
function roueFil(id, F, avant, s) {
  const A = atelier(), x = F.ax.reduce((a, b) => (avant ? b > a : b < a) ? b : a); trainRoulant(A, id, F.L / 2 - x, F.r, s, avant);
  return versAppli(A, id, F.L);
}
/* ---- the exhaust, as on the exploded drawings of the makers. 107 (Toyota 17-02): long front pipe, jog to the right before the axle, over it, muffler
   across the car, tail pipe on the same end as the inlet. Panda (Fiat 10258): long pipe with a front silencer, over the axle, box muffler along the car. */
function echappement(A, id, L, uF, uR, complet) {
  const { tuyau, disque, plaque, bloc, trait } = A, zm = .285;
  const caout = (u, v, z) => { trait([[u, v, z - .024], [u, v, z + .006]], "support_ech", 2); plaque([[u - .004, v - .020, z], [u - .004, v + .020, z], [u - .004, v + .020, z + .060], [u - .004, v - .020, z + .060]], [.022, 0, 0], "support_ech", { r: .012, b: .003, dos: 1 }); for (const h of [.013, .046]) disque([u + .0185, v, z + h], [1, 0, 0], [[.006, 0], [.007, .003]], "support_ech", { n: 10 }); };
  if (id === "panda") {
    const u0 = L - .40, u1 = L - .125, v = -.27; // box muffler
    plaque([[v - .125, zm - .075], [v + .125, zm - .075], [v + .125, zm + .075], [v - .125, zm + .075]].map(([y, z]) => [u0, y, z]), [u1 - u0, 0, 0], "silencieux", { r: .045, b: .014, dos: 1 });
    tuyau([[uR - .42, .02, .235], [uR - .30, -.06, .30], [uR - .12, -.22, .385], [uR - .02, -.27, .36], [u0 + .02, v, zm + .01]], .021, "ligne", { n: 14 }); tuyau([[u1 - .01, v, zm], [u1 + .04, v, zm - .005], [L - .045, v, zm - .03]], .021, "silencieux", { n: 14 }); disque([L - .043, v, zm - .031], [1, 0, -.1], [[.016, .001], [.0195, 0], [.022, .004], [.022, .05]], "silencieux", { n: 16 });
    caout(u0 + .04, v + .155, zm + .02); caout(u1 - .06, v - .155, zm + .02); for (const [u, d] of [[u0 + .05, 1], [u1 - .05, -1]]) trait([[u, v + d * .124, zm + .01], [u, v + d * .155, zm + .01]], "support_ech", 2);
  } else {
    const um = L - .29; tuyau([[um, -.29, zm], [um, -.27, zm], [um, .27, zm], [um, .29, zm]], [.070, .088, .088, .070], "silencieux", { n: 22, m: 1 }); for (const v of [-.25, .25]) disque([um, v + .006, zm], [0, 1, 0], [[.0895, 0], [.0915, .003], [.0915, .010], [.0895, .013]], "silencieux", { n: 22 });
    tuyau([[uR - .42, .02, .235], [uR - .36, -.04, .27], [uR - .30, -.22, .375], [uR - .14, -.33, .385], [um - .10, -.385, .33], [um - .03, -.36, zm + .005], [um - .012, -.285, zm]], .021, "ligne", { n: 14 });
    tuyau([[um + .025, -.285, zm - .01], [um + .045, -.345, zm - .01], [um + .12, -.375, zm - .02], [L - .045, -.375, zm - .035]], .020, "silencieux", { n: 14 }); disque([L - .043, -.375, zm - .035], [1, 0, -.1], [[.016, .001], [.0195, 0], [.021, .004], [.021, .05]], "silencieux", { n: 16 });
    for (const v of [-.18, .20]) caout(um, v, zm + .112);
  }
  if (!complet) return;
  const vp = .08, z = .222; // catalyser in front of the engine, down pipe under it, then the long straight pipe
  tuyau([[uF - .42, vp - .09, .46], [uF - .425, vp - .06, .43], [uF - .43, vp - .02, .31], [uF - .425, vp, .28]], [.040, .056, .056, .034], "catalyseur", { n: 20, m: 1 }); tuyau([[uF - .425, vp, .285], [uF - .40, vp, .225], [uF - .30, vp, .205], [uF + .02, vp, .205]], .024, "ligne", { n: 14 });
  disque([uF + .02, vp, .205], [1, 0, 0], [[.030, -.008], [.040, -.006], [.040, .006], [.030, .008]], "ligne", { n: 18 });
  tuyau([[uF + .03, vp, .205], [uF + .06, vp, .205], [uF + .30, vp - .01, .207], [uF + .33, vp - .01, .208]], [.024, .040, .040, .024], "ligne", { n: 18, m: 1 }); tuyau([[uF + .33, vp - .01, .208], [uF + .80, .05, z], [uR - .60, .03, z], [uR - .42, .02, .235]], .021, "ligne", { n: 14 });
  caout(uF + .62, .125, .222); trait([[uF + .62, .06, .222], [uF + .62, .125, .222]], "support_ech", 2);
  if (id === "panda") { const p = [uF - .43, vp + .035, .37]; disque(v3.add(p, [-.055, .02, 0]), [-1, .4, 0], [[.007, -.035], [.009, -.012], [.011, -.010], [.011, 0], [.006, .012]], "lambda", { n: 10 }); tuyau([v3.add(p, [-.09, .034, 0]), v3.add(p, [-.12, .10, .05]), v3.add(p, [-.06, .18, .14])], .0035, "lambda", { n: 6 }); }
}
/* ---- the car seen from below. Shapes from the exploded drawings (exhaust, tank, rear axle, cables) and the same wheel systems as above;
   the places of the tank, of the pipes and of the subframe are the usual ones for this kind of car, not measured. roues: with the tyres (car still closed) */
function dessousFil(id, F, roues) {
  const A = atelier(), { bloc, plaque, disque, tuyau, boite, trait } = A, L = F.L, panda = id === "panda", uF = L / 2 - Math.max(...F.ax), uR = L / 2 - Math.min(...F.ax), r = F.r, vm = .73;
  // bottom plate: outline v of [u, half width], seen from below, z of the face looking down; b = rounded lower edge
  const fond = (pts, z, h, ident, o = {}) => plaque(pts.map(([u, v]) => [u, v, z]), [0, 0, h], ident, o);
  // floor panel and its pressings (never hides a part)
  boite(uF + .33, uR - .80, -.70, .70, .285, .30, null, { lay: -1 }); boite(uR - .80, L - .13, -.46, .46, .42, .44, null, { lay: -1 });
  for (const s of [1, -1]) {
    trainRoulant(A, id, uF, r, s, true); trainRoulant(A, id, uR, r, s, false, s < 0);
    if (roues) for (const u of [uF, uR]) disque([u, s * F.yw, r], [0, s, 0], [[.18, .012], [.185, 0], [r - .014, 0], [r, .014], [r, .151], [r - .014, .165], [.185, .165], [.18, .153]], null, { n: 36 });
    boite(uF + .72, uR - .62, s * vm - .022, s * vm + .005, .165, .25, null); boite(uF + .36, uR - .86, s * .47 - .035, s * .47 + .035, .245, .284, null, { r: .012 }); // sill, floor rail
    boite(.23, uF - .04, s * .47 - .030, s * .47 + .030, .40, .47, null); // front side member
    trait([[uF + .36, s * .13, .284], [uR - .82, s * .13, .284]], null, .7); for (let i = 0; i < 5; i++) { const u = uF + .45 + i * .135; trait([[u, s * .19, .284], [u, s * .41, .284]], null, .5); }
    // brake pipe of each side and the hand brake cable up to the lever
    tuyau([[uF + .10, s * .40, .30], [uF + .34, s * .395, .262], [uR - .80, s * .395, .262], [uR - .60, s * .52, .275], [uR - .44, s * .49, r + .15]], .0045, "tuyaux", { n: 7, m: 3 });
    tuyau([[uR - .56, s * .36, r + .05], [uR - .80, s * .30, .262], [uR - 1.02, s * .16, .262], [uR - 1.22, s * .035, .268]], .0065, "frein_main_ar", { n: 8 });
  }
  plaque([[uR - 1.24, -.055, .258], [uR - 1.24, .055, .258], [uR - 1.21, .055, .258], [uR - 1.21, -.055, .258]], [0, 0, .012], "frein_main_ar", { r: .006 }); // the yoke pulling both cables
  tuyau([[uF + .20, .34, .32], [uF + .36, .36, .262], [uR - .84, .36, .262], [uR - .76, .30, .29]], .005, "tuyaux", { n: 7, m: 3 }); // fuel pipe
  // front: bumper beam, radiator, engine and gearbox from below, subframe, rack
  const pou = (u, e, dir, h0, h1, v, ident) => { const l = [...Array(9).keys()].map(i => { const t = -1 + i / 4; return [u + dir * .07 * t * t, t * v]; }); bloc([...l.map(p => [p[0], p[1], h1]), ...l.slice().reverse().map(p => [p[0] + dir * e, p[1], h1])], h0, ident, { lisse: 1 }); };
  pou(.085, .032, 1, .44, .535, .56, "traverse"); pou(L - .085, .032, -1, .42, .515, .54, "traverse_ar"); const w = panda ? .36 : .40; boite(.205, .245, -w, w, .27, .64, "radiateur", { r: .008 }); for (const s of [1, -1]) boite(.195, .255, s * (w - .02) - .022, s * (w - .02) + .022, .265, .65, "radiateur", { r: .008 });
  const e0 = uF - .37, e1 = uF - .08; boite(e0, e1, -.36, .13, .33, .60, "moteur", { r: .02 });
  fond([[e0 + .01, -.345], [e1 - .01, -.345], [e1 - .01, .03], [e0 + .01, .03]], .325, .012, "carter", { r: .02 }); // flange of the sump and its screws, then the sump
  for (let i = 0; i < 5; i++) for (const u of [e0 + .018, e1 - .018]) disque([u, -.31 + i * .078, .3245], [0, 0, -1], [[.005, 0], [.006, .003]], "carter", { n: 6 });
  fond([[e0 + .035, -.32], [e1 - .035, -.32], [e1 - .035, .0], [e0 + .035, .0]], .195, .132, "carter", { r: .035, b: .016 }); disque([e1 - .033, -.20, .222], [1, 0, 0], [[.010, -.010], [.011, -.008], [.011, 0], [.016, .001], [.016, .004]], "carter", { n: 6 });
  for (const v of [-.24, -.16, -.08]) trait([[e0 + .07, v, .1945], [e1 - .07, v, .1945]], "carter", .6);
  disque([e0 + .17, -.435, .36], [0, -1, 0], [[.018, -.004], [.022, 0], [.060, .002], [.072, .006], [.072, .030], [.05, .034]], "courroie", { n: 28 }); // crank pulley
  const cb = [uF - .20, .14, .40]; disque(cb, [0, -1, 0], [[.150, 0], [.155, .004], [.152, .05], [.120, .11], [.105, .24], [.085, .34], [.05, .355]], "boite", { n: 26 }); // bell housing and gear case (axis across the car)
  disque([uF - .03, -.105, r + .020], [0, -1, 0], [[.046, 0], [.052, .010], [.088, .040], [.092, .10], [.088, .20], [.052, .225], [.046, .235]], "boite", { n: 24 }); disque([uF - .03, .02, r - .073], [0, 0, -1], [[.009, 0], [.010, .003], [.014, .004], [.014, .012]], "boite", { n: 6 }); // differential, drain plug
  tuyau([[uF - .11, .05, .40], [uF - .11, .20, .40]], .036, "demarreur", { n: 16, m: 1 });
  const zb = r - .165; fond([[uF + .055, -.36], [uF + .30, -.36], [uF + .30, .36], [uF + .055, .36], [uF + .055, .27], [uF + .17, .20], [uF + .17, -.20], [uF + .055, -.27]], zb, .045, "berceau", { r: .025, b: .008 }); for (const s of [1, -1]) for (const [u, v] of [[.085, .325], [.27, .325]]) disque([uF + u, s * v, zb - .004], [0, 0, -1], [[.011, 0], [.012, .002], [.018, .003], [.018, .007]], "berceau", { n: 6 });
  tuyau([[uF + .128, -.11, r + .015], [uF + .128, .11, r + .015]], .026, "soufflet_dir", { n: 16, m: 1 }); // steering rack
  // lower engine mount: rod from the gearbox to the subframe
  plaque([[uF + .045, -.055, r - .085], [uF + .19, -.045, r - .085], [uF + .19, .005, r - .085], [uF + .045, .015, r - .085]], [0, 0, .032], "support", { r: .018, b: .005 }); disque([uF + .185, -.02, r - .087], [0, 0, -1], [[.010, 0], [.012, .002], [.020, .003], [.034, .004], [.036, .008], [.036, .036]], "support", { n: 20 });
  // tank in two humps with the exhaust passing between them, two straps
  const t0 = uR - .80, t1 = uR - .41, zt = .185; for (const [a, b] of [[-.52, -.055], [.115, .50]]) fond([[t0 + .03, a], [t1 - .02, a], [t1, a + .06], [t1, b], [t0, b], [t0, a + .06]], zt, .15, "reservoir", { r: .05, b: .022 });
  boite(t0 + .02, t1 - .02, -.09, .14, .29, .33, "reservoir"); for (const v of [-.36, .31]) { fond([[t0 - .035, v - .014], [t1 + .035, v - .014], [t1 + .035, v + .014], [t0 - .035, v + .014]], zt - .004, .003, "reservoir"); for (const u of [t0 - .022, t1 + .022]) disque([u, v, zt - .006], [0, 0, -1], [[.006, 0], [.007, .004]], "reservoir", { n: 6 }); }
  echappement(A, id, L, uF, uR, true);
  const m = versAppli(A, id, L); if (!roues) return m;
  // under the closed car: nothing above the floor, it would show through the body
  const haut = m.F.map(f => f.P.some(p => p[2] > .46) || (f.lay && f.ds)); m.F.forEach((f, i) => { if (haut[i]) f.t = []; }); m.AR = m.AR.filter(e => !haut[e[2]] && !(e[3] >= 0 && haut[e[3]])); return m;
}
/* ---- behind the bumpers. Front: the engine bay as read on the photos, plus the beam and the cooling pack; rear: both rear wheels' systems,
   the exhaust and the lights. The beams, the muffler and the lights are at their usual place, not measured. */
function chocFil(id, F, avant) {
  const A = atelier(), { bloc, plaque, disque, tuyau, boite, trait } = A, L = F.L, feu = FIL_REPERES[id].feu, panda = id === "panda";
  const poutre = (u, e, dir, h0, h1, v, id) => { const l = [...Array(9).keys()].map(i => { const t = -1 + i / 4; return [u + dir * .07 * t * t, t * v]; }); bloc([...l.map(p => [p[0], p[1], h1]), ...l.slice().reverse().map(p => [p[0] + dir * e, p[1], h1])], h0, id, { lisse: 1 }); };
  if (avant) {
    MOTEURS[id](A, camMoteur(id).Q);
    poutre(.085, .032, 1, .44, .535, .56, "traverse"); poutre(.062, .024, 1, .465, .512, .50, "absorbeur");
    for (const s of [1, -1]) { boite(.155, .23, s * .52 - .035, s * .52 + .035, .45, .525, "traverse"); }
    disque([.078, -.36, .488], [-1, 0, 0], [[.016, 0], [.024, .002], [.024, .02]], "crochet"); // tow eye thread
    // cooling pack seen from the front: tanks and fins
    const u = panda ? .199 : .209, w = panda ? .36 : .40; for (const s of [1, -1]) boite(u - .012, u + .03, s * (w - .022) - .022, s * (w - .022) + .022, .27, .67, "radiateur", { r: .008 });
    for (let i = 0; i < 25; i++) trait([[u - .0005, -w + .046, .295 + i * .0145], [u - .0005, w - .046, .295 + i * .0145]], "radiateur", .45); for (let i = 1; i < 6; i++) trait([[u - .0006, -w + i * w / 3, .29], [u - .0006, -w + i * w / 3, .65]], "radiateur", .7);
    // horn bracket
    plaque([[.145, .285, .53], [.145, .315, .53], [.145, .315, .42], [.145, .285, .42]], [.004, 0, 0], "klaxon", { r: .004 });
  } else {
    const x = F.ax.reduce((a, b) => Math.min(a, b)), ua = L / 2 - x;
    trainRoulant(A, id, ua, F.r, 1, false); trainRoulant(A, id, ua, F.r, -1, false, true);
    poutre(L - .085, .032, -1, .42, .515, .54, "traverse_ar"); for (const s of [1, -1]) boite(L - .30, L - .16, s * .47 - .035, s * .47 + .035, .43, .505, "traverse_ar");
    disque([L - .080, -.33, .467], [1, 0, 0], [[.016, 0], [.024, .002], [.024, .02]], "crochet");
    // muffler across the car behind the axle, its pipe going forward, the tail pipe, two rubber hangers
    echappement(A, id, L, ua, ua, false);
    // rear lights: housing and its three bulbs; number plate light
    const h = panda ? .17 : .105, b = panda ? .052 : .062; for (const s of [1, -1]) { const c = [Math.min(feu[0], L - .10), s * (feu[1] - .03), feu[2] - (panda ? .02 : 0)];
      plaque([[c[0], c[1] - b, c[2] - h], [c[0], c[1] + b, c[2] - h], [c[0], c[1] + b, c[2] + h], [c[0], c[1] - b, c[2] + h]], [-.075, 0, 0], "feux_ar", { r: .03, b: .008 }); for (const t of [-.62, 0, .62]) disque([c[0] + .010, c[1], c[2] + t * h], [1, 0, 0], [[.018, 0], [b * .62, .003], [b * .66, .008]], "feux_ar", { n: 18 }); }
    for (const v of [-.10, .10]) plaque([[L - .065, v - .028, .765], [L - .065, v + .028, .765], [L - .065, v + .028, .785], [L - .065, v - .028, .785]], [-.02, 0, 0], "immat", { r: .004, b: .002 }); plaque([[L - .052, -.26, .635], [L - .052, .26, .635], [L - .052, .26, .745], [L - .052, -.26, .745]], [-.006, 0, 0], "immat", { r: .008 });
    boite(ua + .22, L - .13, -.50, .50, .40, .43, null, { lay: -1 });
  }
  return versAppli(A, id, L);
}
function versAppli(A, id, L) {
  if (L !== undefined) { const M = p => [L / 2 - p[0], p[1], p[2]]; A.V = A.V.map(M); for (const f of A.F) { f.c = M(f.c); f.n = [-f.n[0], f.n[1], f.n[2]]; } for (const l of A.L) l.p = l.p.map(M); }
  for (const f of A.F) f.P = f.i.map(i => A.V[i]);
  return { id, V: A.V, F: A.F, L: A.L, AR: A.AR };
}
/* Exact hidden lines: white faces and lines go through the depth buffer of a WebGL canvas, copied onto the page's canvas. */
let GLM = null;
function glMoteur() {
  if (GLM) return GLM;
  const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: true }); if (!gl) return GLM = { gl: null };
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec3 p;attribute float c;uniform vec2 t;varying float k;void main(){k=c;gl_Position=vec4(p.x/t.x*2.-1.,1.-p.y/t.y*2.,p.z,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying float k;void main(){float i=floor(k+.5);vec3 c=i<.5?vec3(1.):i<1.5?vec3(.95,.957,.965):i<2.5?vec3(.80,.87,.97):i<3.5?vec3(.75,.785,.825):i<4.5?vec3(.55,.58,.62):vec3(.07);gl_FragColor=vec4(c,1.);}"));
  gl.linkProgram(pr); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  for (const [n, s, o] of [["p", 3, 0], ["c", 1, 12]]) { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 16, o); }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  return GLM = { cv, gl, t: gl.getUniformLocation(pr, "t"), buf: new Float32Array(1 << 20) };
}
function drawMoteur(ctx, m, P, eye, W, H, o = {}) {
  const G = glMoteur(), gl = G.gl, k = o.k || 1; if (!gl) return false;
  const d = o.dpr || 1, w = Math.round(W * d), h = Math.round(H * d); if (G.cv.width !== w || G.cv.height !== h) { G.cv.width = w; G.cv.height = h; }
  const S = m.V.map(P), vu = m.F.map(f => v3.dot(f.n, v3.sub(eye, f.c)) > 0), zz = S.map(p => p[2]), z0 = Math.max(.11, zz.reduce((a, b) => Math.min(a, b)) - .05), z1 = zz.reduce((a, b) => Math.max(a, b)) + .05, prof = z => 1 - 2 * (1 / Math.max(z0, z) - 1 / z1) / (1 / z0 - 1 / z1); let B = G.buf, n = 0;
  const pt = (x, y, z, c) => { if (n + 4 > B.length) { const x2 = new Float32Array(B.length * 2); x2.set(B); B = G.buf = x2; } B[n++] = x; B[n++] = y; B[n++] = z; B[n++] = c; };
  const PRES = .12, coupe = (a, b) => { const f = (PRES - a[2]) / (b[2] - a[2]), m = k => (a[k] * a[2] + (b[k] * b[2] - a[k] * a[2]) * f) / PRES; return [m(0), m(1), PRES]; }; // cut at the viewer's eye
  const seg = (a, b, l, c, av) => { if (a[2] < PRES && b[2] < PRES) return; if (a[2] < PRES) a = coupe(a, b); else if (b[2] < PRES) b = coupe(a, b); let x = b[0] - a[0], y = b[1] - a[1]; const q = Math.hypot(x, y) || 1; x *= l / 2 / q; y *= l / 2 / q; const za = prof(a[2] - av), zb = prof(b[2] - av);
    const A1 = [a[0] - x - y, a[1] - y + x, za], A2 = [a[0] - x + y, a[1] - y - x, za], B1 = [b[0] + x - y, b[1] + y + x, zb], B2 = [b[0] + x + y, b[1] + y - x, zb]; for (const p of [A1, A2, B1, B1, A2, B2]) pt(p[0], p[1], p[2], c); };
  const pale = id => m.fantome && m.fantome.has(id) && o.sel !== id; // only a light outline, and what is behind shows
  const faces = lay => { m.F.forEach((f, i) => { if (!!f.lay !== lay || (!vu[i] && !f.ds) || pale(f.id)) return; const c = o.sel && f.id === o.sel ? 2 : lay ? 1 : 0; for (const t of f.t) { let q = t.map(j => S[j]); if (q.some(p => p[2] < PRES)) { const o = []; q.forEach((p, k) => { const s = q[(k + 1) % 3]; if (p[2] >= PRES) o.push(p); if ((p[2] >= PRES) !== (s[2] >= PRES)) o.push(coupe(p, s)); }); q = o; }
        for (let k = 1; k < q.length - 1; k++) for (const p of [q[0], q[k], q[k + 1]]) pt(p[0], p[1], prof(p[2]), c); } });
    for (const [a, b, f, g, t] of m.AR) { const F = m.F[f]; if (!!F.lay !== lay) continue; const x = vu[f] || F.ds, y = g >= 0 && (vu[g] || F.ds); if (!x && !y) continue; const e = t === 2 || x !== y || (F.ds && g >= 0 && vu[f] !== vu[g]);
      if (pale(F.id)) { if (e || t === 1) seg(S[a], S[b], (e ? 1 : .5) * k, e ? 4 : 3, .004); } else if (e) seg(S[a], S[b], (lay ? .8 : 1.15) * k * (o.sel && F.id === o.sel ? 1.7 : 1), lay ? 4 : 5, .004); else if (t === 1) seg(S[a], S[b], .55 * k, 3, .003); } };
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(G.t, W, H);
  const envoi = () => { gl.bufferData(gl.ARRAY_BUFFER, B.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 4); n = 0; };
  faces(true); envoi(); gl.clear(gl.DEPTH_BUFFER_BIT); // floor and walls never hide a part
  faces(false); for (const l of m.L) { const q = l.p.map(P), g = pale(l.id); for (let i = 1; i < q.length; i++) seg(q[i - 1], q[i], .9 * l.k * k, g ? 3 : 5, .006); } envoi();
  ctx.save(); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha; ctx.drawImage(G.cv, 0, 0, W, H); ctx.restore(); return true; // P gives [x, y, distance to the eye]
}
// the part under the finger: nearest visible face at that point (null = decor, undefined = nothing)
function pieceMoteur(m, P, eye, x, y) {
  let best = 1e9, id; const S = m.V.map(P);
  for (const f of m.F) { if (!f.ds && v3.dot(f.n, v3.sub(eye, f.c)) <= 0) continue;
    for (const t of f.t) { const [a, b, c] = t.map(i => S[i]), D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (!D) continue;
      const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D, v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D; if (u < 0 || v < 0 || u + v > 1) continue;
      const z = 1 / ((1 - u - v) / a[2] + u / b[2] + v / c[2]) + (f.lay ? 100 : m.fantome && m.fantome.has(f.id) ? 50 : 0); if (z < best) { best = z; id = f.id; } } }
  return id;
}
// every part that shows in a picture W x H, looked at every "pas" pixels (self test)
function piecesVues(m, P, eye, W, H, pas) {
  const S = m.V.map(P), nx = Math.ceil(W / pas), ny = Math.ceil(H / pas), Z = new Float64Array(nx * ny).fill(1e9), I = new Array(nx * ny);
  for (const f of m.F) { if (!f.ds && v3.dot(f.n, v3.sub(eye, f.c)) <= 0) continue;
    for (const t of f.t) { const [a, b, c] = t.map(i => S[i]), D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (!D) continue;
      const lim = (k, n) => [Math.max(0, Math.ceil(Math.min(a[k], b[k], c[k]) / pas)), Math.min(n - 1, Math.floor(Math.max(a[k], b[k], c[k]) / pas))], [i0, i1] = lim(0, nx), [j0, j1] = lim(1, ny);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * pas, y = j * pas, u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D, v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D; if (u < 0 || v < 0 || u + v > 1) continue;
        const z = 1 / ((1 - u - v) / a[2] + u / b[2] + v / c[2]) + (f.lay ? 100 : m.fantome && m.fantome.has(f.id) ? 50 : 0), k = j * nx + i; if (z < Z[k]) { Z[k] = z; I[k] = f.id; } } } }
  return new Set(I);
}
if (typeof window !== "undefined") Object.assign(window, { piecesVues, moteurFil, roueFil, chocFil, dessousFil, drawMoteur, pieceMoteur, camMoteur, CAM_INTERIEUR });
