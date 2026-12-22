VLab.lab({
  id: "open-channel-manning", no: "22", title: "Uniform Flow in Open Channels: Manning's n and Specific Energy", unit: "Unit 7 · Open-channel flow",
  blurb: "Tilting flume with a smooth or roughened bed. Measure normal depths, back out Manning's n and locate critical depth on the specific-energy curve.",
  aim: "To determine <b>Manning's roughness coefficient</b> for a flume bed from uniform-flow measurements, and to study <b>specific energy</b> and critical depth.",
  theory: `<p>A tilting flume (b = 300 mm) is set to bed slope S₀. Once the flow is uniform, its depth is the normal depth y<sub>n</sub>:</p>
  <div class="eq">Manning: Q = (1/n) A R<sup>2/3</sup> S₀<sup>1/2</sup>, &nbsp; A = b y, &nbsp; R = b y/(b + 2y)</div>
  <div class="eq">Specific energy E = y + q²/(2g y²), &nbsp; critical depth y<sub>c</sub> = (q²/g)<sup>1/3</sup>, &nbsp; E<sub>min</sub> = 1.5 y<sub>c</sub></div>
  <p>If y<sub>n</sub> &gt; y<sub>c</sub> the slope is mild (subcritical flow); if y<sub>n</sub> &lt; y<sub>c</sub> it is steep (supercritical). The critical slope makes y<sub>n</sub> = y<sub>c</sub>.</p>
  <p><b>Choices:</b> a narrower channel runs deeper for the same flow; its hydraulic radius R = by/(b + 2y) is smaller relative to its depth, so wall friction matters more. A vegetated (grass) bed has n about three times that of glass, so the flow is much deeper and slower — use your own b in R.</p>`,
  procedure: ["Choose the bed. Set the slope and the flow.", "Read the uniform depth with the point gauge in the middle of the flume.", "Repeat for 3 slopes and 3 flows.", "Compute n from each reading and average. Plot the E–y curve for one flow, marking your readings."],
  hidden: r => ({ n: { glass: r.range(0.009, 0.011), rough: r.range(0.018, 0.024), weed: r.range(0.03, 0.038) } }),
  params: [{ id: "bed", label: "Bed", type: "seg", options: [["glass", "Smooth (glass/perspex)"], ["rough", "Roughened (gravel glued)"], ["weed", "Artificial grass"]], value: "glass" },
    { id: "bw", label: "Channel width", type: "seg", options: [["0.2", "200 mm"], ["0.3", "300 mm"], ["0.4", "400 mm"]], value: "0.3" },
    { id: "S", label: "Bed slope S₀", min: 0.0005, max: 0.02, step: 0.0005, value: 0.003, fmt: v => v.toFixed(4) },
    { id: "Q", label: "Flow Q", unit: "L/s", min: 2, max: 20, step: 0.5, value: 10 }],
  init(S) { S.b = 0.3; },
  yn(S, n, Sl, Q) { const b = S.b; return VLab.bisect(y => (1 / n) * b * y * Math.pow(b * y / (b + 2 * y), 2 / 3) * Math.sqrt(Sl) - Q, 1e-4, 2); },
  compute(S) { S.b = +S.p.bw; const Q = S.p.Q / 1000, n = S.h.n[S.p.bed], yn = this.yn(S, n, S.p.S, Q), q = Q / S.b, yc = Math.pow(q * q / 9.81, 1 / 3), V = q / yn, Sc = VLab.bisect(s => this.yn(S, n, s, Q) - yc, 1e-6, 0.5); S.res = { yn, yc, q, V, Fr: V / Math.sqrt(9.81 * yn), E: yn + V * V / 19.62, Sc }; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, ang = Math.atan(S.p.S) * 8, x0 = 20, x1 = w - 20, sc = Math.min(2000, (h - 80) / 0.12);
    ctx.save(); ctx.translate(x0, h / 2 - 10); ctx.rotate(ang); const L = x1 - x0;
    ctx.fillStyle = "rgba(59,130,246,.45)"; ctx.fillRect(0, -r.yn * sc, L, r.yn * sc); ctx.fillStyle = S.p.bed === "rough" ? "#78716c" : "#94a3b8"; ctx.fillRect(0, 0, L, 8);
    if (S.p.bed === "rough") for (let i = 0; i < 80; i++) { ctx.fillStyle = "#57534e"; ctx.beginPath(); ctx.arc((i * 37) % L, -1, 2, 0, 7); ctx.fill(); }
    ctx.setLineDash([5, 4]); ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(0, -r.yc * sc); ctx.lineTo(L, -r.yc * sc); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 0; k < 6; k++) { const X = (S.t * r.V * 80 + k * L / 6) % (L - 20); D.arrow(ctx, X, -r.yn * sc / 2, X + 16, -r.yn * sc / 2, "rgba(255,255,255,.8)", 1.5, 5); }
    ctx.restore();
    D.text(ctx, "red dashed: critical depth  ·  slope drawn ×8", 20, 16, { size: 11 });
    D.text(ctx, "point gauge y = " + (r.yn * 1000).toFixed(1) + " mm   ·   " + (r.yn > r.yc ? "subcritical (mild slope)" : "supercritical (steep slope)"), w - 20, h - 12, { align: "right", size: 13, bold: true, color: "#c2410c" });
  },
  readouts: S => [["Bed slope", S.p.S.toFixed(4)], ["Flow", S.p.Q, "L/s"], ["Uniform depth", (S.res.yn * 1000).toFixed(1), "mm"], ["Fr", S.res.Fr.toFixed(3)]],
  plots: [{ id: "e", title: "Specific energy curve (current q)", make(S) { const q = S.res.q, ys = VLab.logspace(S.res.yc * 0.3, S.res.yc * 5, 150); return { xlabel: "E (mm)", ylabel: "y (mm)", series: [{ name: "E–y", pts: ys.map(y => [(y + q * q / (19.62 * y * y)) * 1000, y * 1000]) }, { name: "45° line", dash: true, color: "#9ca3af", pts: [[0, 0], [S.res.yc * 5000, S.res.yc * 5000]] }], marks: [{ x: S.res.E * 1000, y: S.res.yn * 1000, color: "#c2410c", label: "uniform flow" }, { x: 1.5 * S.res.yc * 1000, y: S.res.yc * 1000, color: "#dc2626", label: "critical" }], xlim: [0, S.res.yc * 5000] }; } }],
  record: { cols: ["bed", "S₀", "Q (L/s)", "y (mm)", "b (m)"], dp: [null, 4, 1, 1, 1], row: S => [S.p.bed, S.p.S, S.p.Q, VLab.meas(S.res.yn * 1000, .3, .1), S.b] },
  checks: [{ label: "Manning's n of the current bed", unit: "", answer: S => S.h.n[S.p.bed], tol: .06 }, { label: "Critical depth y<sub>c</sub>", unit: "mm", answer: S => S.res.yc * 1000, tol: .02 }, { label: "Critical slope for this flow and bed", unit: "", answer: S => S.res.Sc, tol: .08 }],
  viva: [["Why does flow become uniform in a long channel?", "Gravity along the slope is balanced by bed shear. The depth adjusts until they're equal."],
    ["What is the physical meaning of critical depth?", "The depth at which specific energy is a minimum for a given discharge, and the flow speed equals the shallow-water wave speed (Fr = 1)."],
    ["Why are two depths possible for one specific energy?", "One subcritical and one supercritical alternate depth share the same E; the flow picks one depending on control conditions."],
    ["How does vegetation affect n?", "It raises n considerably (0.03–0.1), slowing the flow and raising the depth for a given discharge."]]
});
