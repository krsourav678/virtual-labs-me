VLab.lab({
  id: "centroid-moment-of-inertia", no: "10", title: "Centroid and Moment of Inertia of Composite Sections", unit: "Unit 4 · Centroids and moments of inertia",
  blurb: "T, I, L, channel and box sections with adjustable dimensions. Find the centroid, I<sub>xx</sub> and I<sub>yy</sub> by the parallel-axis theorem; verify the centroid by hanging the lamina.",
  aim: "To determine the <b>centroid</b> and the <b>second moments of area</b> about the centroidal axes of composite plane sections, and to verify the centroid of a lamina by the <b>plumb-line (suspension) method</b>.",
  theory: `<div class="eq">x̄ = ΣA<sub>i</sub>x<sub>i</sub>/ΣA<sub>i</sub>, &nbsp; ȳ = ΣA<sub>i</sub>y<sub>i</sub>/ΣA<sub>i</sub></div>
  <div class="eq">Rectangle: I = bh³/12 about its own centroid &nbsp;&nbsp; Parallel axis: I<sub>xx</sub> = Σ[I<sub>i</sub> + A<sub>i</sub>(y<sub>i</sub> − ȳ)²]</div>
  <p>Hollow parts (the box) are treated as negative areas. A lamina hung freely from any point settles with its centroid vertically below the suspension point, so two plumb lines cross at the centroid.</p>`,
  procedure: ["Choose a section and set its dimensions (mm). Split it into rectangles.", "Compute x̄ and ȳ from the bottom-left corner. Compute I<sub>xx</sub> and I<sub>yy</sub> about the centroidal axes.", "Hang the cardboard lamina from hole 1 and then hole 2, and see where the plumb lines cross.", "Compare the plumb-line centroid with your calculation."],
  params: [{ id: "s", label: "Section", type: "select", options: [["T", "T-section"], ["I", "Unequal I-section"], ["L", "L (angle) section"], ["C", "Channel"], ["box", "Hollow box"]], value: "T", reset: true },
    { id: "B", label: "Flange width B", unit: "mm", min: 40, max: 200, step: 5, value: 120 }, { id: "tf", label: "Flange thickness t<sub>f</sub>", unit: "mm", min: 5, max: 40, step: 1, value: 20 },
    { id: "H", label: "Overall depth H", unit: "mm", min: 60, max: 250, step: 5, value: 150 }, { id: "tw", label: "Web thickness t<sub>w</sub>", unit: "mm", min: 5, max: 40, step: 1, value: 20 },
    { id: "hang", label: "Plumb-line test: suspend from", type: "seg", options: [["0", "Not hung"], ["1", "Hole 1"], ["2", "Hole 2"]], value: "0" }],
  rects(S) { const { B, tf, H, tw } = S.p, s = S.p.s, r = []; // [x, y, w, h, sign]
    if (s === "T") { r.push([0, H - tf, B, tf, 1], [(B - tw) / 2, 0, tw, H - tf, 1]); }
    else if (s === "I") { const b2 = B * 0.6; r.push([0, H - tf, B, tf, 1], [(B - tw) / 2, tf, tw, H - 2 * tf, 1], [(B - b2) / 2, 0, b2, tf, 1]); }
    else if (s === "L") { r.push([0, 0, B, tf, 1], [0, tf, tw, H - tf, 1]); }
    else if (s === "C") { r.push([0, 0, tw, H, 1], [tw, H - tf, B - tw, tf, 1], [tw, 0, B - tw, tf, 1]); }
    else { r.push([0, 0, B, H, 1], [tw, tf, B - 2 * tw, H - 2 * tf, -1]); } return r.filter(q => q[2] > 0 && q[3] > 0); },
  compute(S) { const R = this.rects(S); let A = 0, Ax = 0, Ay = 0; R.forEach(([x, y, w, h, s]) => { const a = s * w * h; A += a; Ax += a * (x + w / 2); Ay += a * (y + h / 2); }); const xb = Ax / A, yb = Ay / A; let Ixx = 0, Iyy = 0;
    R.forEach(([x, y, w, h, s]) => { Ixx += s * (w * h ** 3 / 12 + w * h * (y + h / 2 - yb) ** 2); Iyy += s * (h * w ** 3 / 12 + w * h * (x + w / 2 - xb) ** 2); }); S.res = { R, A, xb, yb, Ixx, Iyy }; },
  holes(S) { const W = Math.max(...this.rects(S).map(r => r[0] + r[2])); return [[S.p.s === "L" ? S.p.tw / 2 : 4, S.p.H - 4], [W - 4, S.p.s === "L" || S.p.s === "C" ? 4 : S.p.H - 4]]; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, W = Math.max(...q.R.map(r => r[0] + r[2])), sc = Math.min((w - 80) / W, (h - 60) / S.p.H) * 0.8, hang = +S.p.hang;
    let ang = 0, px = 0, py = 0; const H = this.holes(S); if (hang) { [px, py] = H[hang - 1]; ang = Math.atan2(q.xb - px, -(q.yb - py)) ; }
    const cx = w / 2, cy = hang ? 40 : h / 2, tf = (x, y) => { const dx = (x - (hang ? px : q.xb)) * sc, dy = -(y - (hang ? py : q.yb)) * sc, c = Math.cos(-ang), s2 = Math.sin(-ang); return [cx + dx * c - dy * s2, cy + dx * s2 + dy * c]; };
    q.R.forEach(([x, y, rw, rh, s]) => { ctx.fillStyle = s > 0 ? "#fcd34d" : "#fff"; ctx.strokeStyle = "#92400e"; ctx.beginPath(); [[x, y], [x + rw, y], [x + rw, y + rh], [x, y + rh]].forEach((p, i) => { const [X, Y] = tf(...p); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    H.forEach((p, i) => { const [X, Y] = tf(...p); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(X, Y, 3.5, 0, 7); ctx.fill(); ctx.stroke(); D.text(ctx, String(i + 1), X + 6, Y - 6, { size: 10 }); });
    if (hang) { ctx.strokeStyle = "#dc2626"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, h - 6); ctx.stroke(); ctx.setLineDash([]); D.pin(ctx, cx, cy, 4); D.text(ctx, "plumb line", cx + 6, h - 14, { size: 10.5, color: "#dc2626" }); }
    else { const [X, Y] = tf(q.xb, q.yb); ctx.strokeStyle = "#2563eb"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X - 120, Y); ctx.lineTo(X + 120, Y); ctx.moveTo(X, Y - 100); ctx.lineTo(X, Y + 100); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "x–x", X + 120, Y - 8, { size: 10.5, color: "#2563eb" }); }
  },
  readouts: S => [["Area A", S.res.A.toFixed(0), "mm²"], ["Hole 1 position (x, y)", S.cfg.holes(S)[0].map(v => v.toFixed(0)).join(", "), "mm"], ["Hole 2 position (x, y)", S.cfg.holes(S)[1].map(v => v.toFixed(0)).join(", "), "mm"]],
  record: { cols: ["section", "B", "t<sub>f</sub>", "H", "t<sub>w</sub>"], dp: [null, 0, 0, 0, 0], row: S => [S.p.s, S.p.B, S.p.tf, S.p.H, S.p.tw] },
  checks: [{ label: "x̄ from the left edge", unit: "mm", answer: S => S.res.xb, tol: .01 }, { label: "ȳ from the bottom edge", unit: "mm", answer: S => S.res.yb, tol: .01 }, { label: "I<sub>xx</sub> about the centroidal axis", unit: "×10⁴ mm⁴", answer: S => S.res.Ixx / 1e4, tol: .02 }, { label: "I<sub>yy</sub> about the centroidal axis", unit: "×10⁴ mm⁴", answer: S => S.res.Iyy / 1e4, tol: .02 }],
  viva: [["State the parallel-axis theorem.", "I = I<sub>G</sub> + Ad², where d is the distance between the parallel axes."],
    ["Why does an I-section beam resist bending well?", "Most of its area is far from the neutral axis, giving a large I for little material."],
    ["Why does a suspended lamina hang with its centroid below the support?", "Only then does gravity exert no moment about the support."],
    ["What is the difference between centroid and centre of gravity?", "The centroid is a geometric property of a shape; the centre of gravity depends on mass distribution. They coincide for a uniform body."]]
});
