VLab.lab({
  id: "bending-stress-strain-gauges", no: "8", title: "Bending Stresses: Strain Gauges across a Beam Section", unit: "Unit 2 · Beams",
  blurb: "Five strain gauges up the depth of a beam in pure bending. Verify that strain varies linearly, find the neutral axis for symmetric and T-sections, and check the flexure formula.",
  aim: "To verify the <b>flexure formula</b> σ = My/I by measuring strains across the depth of a beam in pure bending, and to locate the <b>neutral axis</b> of symmetric and T-sections.",
  theory: `<div class="eq">σ/y = M/I = E/R, &nbsp; ε = σ/E = My/(EI)</div>
  <p>The beam is loaded in four-point bending (two equal loads W at distance a from each support), so the central portion carries a constant moment M = Wa with no shear. Five gauges are fixed at different heights. The strain is zero at the neutral axis, which passes through the centroid of the section.</p>
  <p><b>Choices:</b> the moment in the central span of four-point bending is M = W·a, so moving the loads further from the supports raises the strains. Turning the T-section upside down moves the neutral axis towards the flange, now at the bottom — the largest stress swaps from one fibre to the other. A poorly bonded strain gauge under-reads; it shows up as a point off the straight strain-versus-height line.</p>`,
  procedure: ["Zero the strain indicator. Apply the loads in steps.", "Record the reading of each gauge for every load step.", "Plot strain against height y. Find the neutral axis (zero strain) and the slope.", "Compute E from the slope and compare the stresses with My/I."],
  hidden: r => ({ E: r.range(68e3, 72e3), z: r.range(-2, 2) }),
  params: [{ id: "sec", label: "Section", type: "seg", options: [["rect", "Rectangular 25 × 50 mm"], ["T", "T-section (flange up)"], ["Ti", "T-section inverted"]], value: "rect" }, { id: "W", label: "Each load W", unit: "N", min: 0, max: 2000, step: 100, value: 1000 },
    { id: "a", label: "Load distance from support a (four-point bending)", unit: "mm", min: 100, max: 300, step: 25, value: 200 },
    { id: "bd", label: "Strain gauge G2", type: "seg", options: [["ok", "Well bonded"], ["bad", "Poorly bonded"]], value: "ok" }],
  geo(S) { if (S.p.sec === "rect") return { H: 50, yb: 25, I: 25 * 50 ** 3 / 12 }; const R = [[0, 40, 60, 10], [25, 0, 10, 40]], A = R.reduce((s, r) => s + r[2] * r[3], 0), yb = R.reduce((s, r) => s + r[2] * r[3] * (r[1] + r[3] / 2), 0) / A, I = R.reduce((s, r) => s + r[2] * r[3] ** 3 / 12 + r[2] * r[3] * (r[1] + r[3] / 2 - yb) ** 2, 0); return S.p.sec === "Ti" ? { H: 50, yb: 50 - yb, I } : { H: 50, yb, I }; },
  compute(S) { const g = this.geo(S), M = S.p.W * S.p.a, gauges = [2, 13, 25, 37, 48].map((y, i) => ({ y, e: (-M * (y - g.yb) / (S.h.E * g.I) * 1e6) * (i === 1 && S.p.bd === "bad" ? 0.65 : 1) + S.h.z })); S.res = { ...g, M, gauges }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w * 0.25, cy = h / 2, sc = (h - 60) / q.H, Y = y => cy + (q.H / 2 - y) * sc;
    ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; if (S.p.sec === "rect") { ctx.fillRect(cx - 12.5 * sc, Y(50), 25 * sc, 50 * sc); ctx.strokeRect(cx - 12.5 * sc, Y(50), 25 * sc, 50 * sc); } else if (S.p.sec === "T") { ctx.fillRect(cx - 30 * sc, Y(50), 60 * sc, 10 * sc); ctx.fillRect(cx - 5 * sc, Y(40), 10 * sc, 40 * sc); } else { ctx.fillRect(cx - 30 * sc, Y(10), 60 * sc, 10 * sc); ctx.fillRect(cx - 5 * sc, Y(50), 10 * sc, 40 * sc); }
    ctx.strokeStyle = "#dc2626"; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(cx - 50, Y(q.yb)); ctx.lineTo(cx + 50, Y(q.yb)); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "N.A.", cx + 54, Y(q.yb), { size: 10.5, color: "#dc2626" });
    const gx = w * 0.5, mx = Math.max(1, ...q.gauges.map(g => Math.abs(g.e))), bw = w * 0.2; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(gx, Y(0)); ctx.lineTo(gx, Y(50)); ctx.stroke();
    q.gauges.forEach((g, i) => { D.box(ctx, cx + 30 * sc + 6, Y(g.y) - 3, 10, 6, "#f59e0b"); const len = g.e / mx * bw; D.arrow(ctx, gx, Y(g.y), gx + len, Y(g.y), g.e < 0 ? "#2563eb" : "#dc2626", 2, 5); D.text(ctx, "G" + (i + 1) + ": " + g.e.toFixed(1) + " µε", w - 8, Y(g.y), { align: "right", size: 11.5, bold: true }); });
    D.text(ctx, "M = " + (q.M / 1000).toFixed(0) + " N·m (central portion)", gx - 20, 14, { size: 11 });
  },
  readouts: S => S.res.gauges.map((g, i) => ["Gauge " + (i + 1) + " at y = " + g.y + " mm", g.e.toFixed(1), "µε"]),
  plots: [{ id: "e", title: "Strain vs height", make: S => ({ xlabel: "strain (µε)", ylabel: "y (mm)", ylim: [0, 50], series: [{ name: "gauges", type: "scatter", pts: S.res.gauges.map(g => [g.e, g.y]) }], vlines: [{ x: 0 }] }) }],
  record: { cols: ["section", "W (N)", "G1", "G2", "G3", "G4", "G5", "a (mm)"], dp: [null, 0, 1, 1, 1, 1, 1, 0], row: S => [S.p.sec, S.p.W, ...S.res.gauges.map(g => VLab.meas(g.e, .5, .5)), S.p.a] },
  checks: [{ label: "Height of the neutral axis from the bottom", unit: "mm", answer: S => S.res.yb, tol: .5, abs: true }, { label: "Young's modulus from the strain slope", unit: "GPa", answer: S => S.h.E / 1000, tol: .04 }, { label: "Bending stress at the bottom fibre", unit: "MPa", answer: S => S.res.M * S.res.yb / S.res.I, tol: .03 }],
  checkNote: "Loads W at a = 200 mm from each support (M = W × 200 N·mm). The gauges have a small zero offset.",
  viva: [["Why is four-point bending used?", "The middle portion has a constant moment and zero shear, so pure bending can be studied."],
    ["Why does the neutral axis of a T-section lie closer to the flange?", "It passes through the centroid, which is pulled toward the wide flange."],
    ["Why are T-beams placed flange-up in concrete floors?", "The concrete flange takes compression well, while the steel reinforcement in the web takes tension."],
    ["What assumptions underlie the flexure formula?", "Plane sections remain plane, the material is linear elastic and homogeneous, and E is the same in tension and compression."]]
});
