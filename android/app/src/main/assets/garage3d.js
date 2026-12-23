/* Garage: plain painter's drawing of the engine bay and cabin (moteur3d.js), used only when the phone has no WebGL,
   and the label point of every part. */
"use strict";
/* ---- drawing: painter's order, shaded like the car body; returns the touch areas */
function drawFaces(ctx, faces, cam, W, H, alpha, sel) {
  const P = p => project(p, cam, W, H), light = [.45, .55, .7], ll = Math.hypot(...light);
  const vis = [];
  for (const f of faces) {
    if (facing(f.n, cam) <= 0) continue;
    const q = f.P.map(P);
    vis.push([q.reduce((t, p) => t + p[2], 0) / q.length, f, q]);
  }
  vis.sort((a, b) => (a[1].lay || 0) - (b[1].lay || 0) || b[0] - a[0]);
  const hits = [];
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.lineJoin = "round";
  for (const [, f, q] of vis) {
    const d = Math.max(0, (f.n[0] * light[0] + f.n[1] * light[1] + f.n[2] * light[2]) / ll), k = .55 + .45 * d, on = sel && f.id === sel;
    // the touched part: lighter, with a thick outline
    const col = on ? f.col.map(v => v + (255 - v) * .45) : f.col;
    const c = `rgb(${Math.round(col[0] * k)},${Math.round(col[1] * k)},${Math.round(col[2] * k)})`;
    ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = on ? "#111" : f.id ? "rgba(17,17,17,.55)" : c; ctx.lineWidth = on ? 2.2 : f.id ? .7 : .5; ctx.stroke();
    hits.push([q, f.id]);
  }
  ctx.restore();
  return hits;
}
// one label point per part: the top of the part, in its middle
function pointsDesPieces(faces) {
  const box = {};
  for (const f of faces) {
    if (!f.id) continue;
    const b = box[f.id] || (box[f.id] = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
    for (const p of f.P) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[k]); b[k + 3] = Math.max(b[k + 3], p[k]); }
  }
  const out = {};
  for (const [id, b] of Object.entries(box)) out[id] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[5]];
  return out;
}
window.G3D = { drawFaces, pointsDesPieces };
