VLab.lab({
  id: "lumped-capacitance", no: "13", title: "Transient Cooling: Lumped Capacitance (Quenching)", unit: "Unit 4 · Transient conduction",
  blurb: "Quench a hot metal sphere in air, oil or water. Find h from the ln θ–t slope and test the Bi < 0.1 rule.",
  aim: "To record the cooling curve of a hot metal sphere quenched in a fluid, find the <b>time constant</b> and the <b>heat transfer coefficient</b>, and check when the lumped-capacitance model is valid.",
  theory: `<p>If the internal resistance is small compared with the surface resistance (Biot number Bi = hL<sub>c</sub>/k &lt; 0.1, with L<sub>c</sub> = V/A = D/6 for a sphere), the body stays nearly uniform in temperature:</p>
  <div class="eq">θ/θ<sub>i</sub> = (T − T<sub>∞</sub>)/(T<sub>i</sub> − T<sub>∞</sub>) = exp(−t/τ), &nbsp; τ = ρcV/(hA)</div>
  <div class="eq">ln θ = ln θ<sub>i</sub> − t/τ &nbsp; ⇒ &nbsp; h = ρcV / (A·τ) = ρcD / (6τ)</div>
  <p class="note">The thermocouple here is at the <b>centre</b> of the sphere, and the simulation uses the exact series solution, not the lumped formula. For large Bi (a steel ball in agitated water) the centre lags, the ln θ plot curves at first, and the lumped estimate of h is wrong. Try it.</p>`,
  procedure: ["Choose the sphere material, diameter, oven temperature and quench medium.", "Press Start. The sphere drops into the bath at t = 0.",
    "Record the centre temperature every few seconds (×10 speed for air).", "Plot ln[(T − T<sub>∞</sub>)/(T<sub>i</sub> − T<sub>∞</sub>)] against t. The slope is −1/τ.",
    "Compute h, then Bi. Is the lumped model justified?"],
  hidden: r => ({ f: { air: r.range(.85, 1.15), blast: r.range(.85, 1.15), oil: r.range(.85, 1.15), water: r.range(.85, 1.15), agit: r.range(.85, 1.15) } }),
  params: [
    { id: "mat", label: "Sphere material", type: "select", options: VLab.matOptions(["copper", "aluminium", "brass", "steel", "ss"]), value: "copper", reset: true },
    { id: "D", label: "Diameter", unit: "mm", min: 5, max: 80, step: 1, value: 25, reset: true },
    { id: "Ti", label: "Initial (oven) temperature", unit: "°C", min: 80, max: 400, step: 5, value: 200, reset: true },
    { id: "med", label: "Quench medium", type: "select", options: [["air", "Still air (h≈10)"], ["blast", "Air blast (h≈80)"], ["oil", "Quench oil (h≈250)"], ["water", "Still water (h≈600)"], ["agit", "Agitated water (h≈3000)"]], value: "blast", reset: true }],
  speeds: [1, 10, 60], speed: 10,
  H: { air: 10, blast: 80, oil: 250, water: 600, agit: 3000 },
  init(S) { S.Tf = 30; },
  reset(S) { S.t = 0; S.hist = [[0, S.p.Ti, S.p.Ti]]; this.setup(S); },
  setup(S) {
    const m = VLab.materials[S.p.mat], R = S.p.D / 2000, h = this.H[S.p.med] * S.h.f[S.p.med];
    S.res = { m, R, h, Bi: h * R / m.k, Bil: h * (R / 3) / m.k, alpha: m.k / (m.rho * m.cp), tau: m.rho * m.cp * (R / 3) / h };
    S.eig = VLab.eigen("sphere", S.res.Bi, 15);
  },
  compute(S) { if (!S.eig) this.setup(S); },
  Tat(S, t, rs) { const Fo = S.res.alpha * t / (S.res.R * S.res.R); return S.Tf + (S.p.Ti - S.Tf) * VLab.theta("sphere", S.eig, Fo, rs); },
  step(S, dt) { S.t += dt; const last = S.hist.at(-1); if (S.t - last[0] > Math.max(0.05, S.res.tau / 150)) S.hist.push([S.t, this.Tat(S, S.t, 0), this.Tat(S, S.t, 1)]); if (S.t > S.res.tau * 6) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, bx = w * 0.15, bw = w * 0.4, by = 60, bh = h - 80, cx = bx + bw / 2, cy = by + bh * 0.55, R = Math.min(bw / 2 - 20, bh / 2 - 15, 20 + S.p.D * 1.2);
    const liq = S.p.med === "air" || S.p.med === "blast" ? "rgba(224,242,254,.6)" : S.p.med === "oil" ? "rgba(234,179,8,.35)" : "rgba(59,130,246,.3)";
    ctx.fillStyle = liq; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by - 10); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by - 10); ctx.stroke(); ctx.lineWidth = 1;
    const lo = S.Tf, hi = S.p.Ti;
    for (let i = 20; i >= 1; i--) { ctx.fillStyle = VLab.heatT(this.Tat(S, S.t, i / 20), lo, hi); ctx.beginPath(); ctx.arc(cx, cy, R * i / 20, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#6b7280"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, 10); ctx.stroke(); D.tc(ctx, cx, cy, "");
    if (S.p.med === "blast") for (let i = 0; i < 6; i++) D.arrow(ctx, bx + 4, by + 20 + i * (bh - 30) / 5, bx + 4 + 30 + ((S.t * 50 + i * 20) % 30), by + 20 + i * (bh - 30) / 5, "rgba(37,99,235,.5)", 1.5, 5);
    if (S.p.med === "agit") for (let i = 0; i < 12; i++) { const a = S.t * 3 + i; ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(bx + bw / 2 + Math.cos(a) * (R + 15 + i * 2), cy + Math.sin(a * 1.3) * (R + 10), 2.5, 0, 7); ctx.fill(); }
    D.text(ctx, ({ air: "still air", blast: "air blast", oil: "quench oil", water: "water", agit: "agitated water" })[S.p.med] + ", " + S.Tf + "°C", cx, by + bh - 12, { align: "center", size: 11 });
    const x = w * 0.62;
    D.text(ctx, "Centre thermocouple", x, 40, { size: 12, color: "#6b7280" });
    D.text(ctx, this.Tat(S, S.t, 0).toFixed(1) + " °C", x, 66, { size: 24, bold: true, color: "#c2410c" });
    D.text(ctx, "surface: " + this.Tat(S, S.t, 1).toFixed(1) + " °C", x, 96, { size: 12 });
    D.text(ctx, "Bi (L_c = D/6) = " + VLab.fmt(S.res.Bil, 3), x, 124, { size: 12, bold: true, color: S.res.Bil < 0.1 ? "#047857" : "#b91c1c" });
    D.text(ctx, S.res.Bil < 0.1 ? "lumped model valid" : "lumped model NOT valid", x, 144, { size: 12, color: S.res.Bil < 0.1 ? "#047857" : "#b91c1c" });
  },
  readouts: S => [["Time", S.t.toFixed(1), "s"], ["Centre T", S.cfg.Tat(S, S.t, 0).toFixed(1), "°C"], ["Bath T", S.Tf, "°C"], ["Initial T", S.p.Ti, "°C"]],
  plots: [{ id: "T", title: "Cooling curve", make: S => ({ xlabel: "t (s)", ylabel: "T (°C)", legend: "right", series: [{ name: "centre", pts: S.hist.map(p => [p[0], p[1]]) }, { name: "surface", pts: S.hist.map(p => [p[0], p[2]]), dash: true }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [r[0], r[1]]) }] }) },
    { id: "ln", title: "ln θ vs t (straight if lumped)", make(S) { const pts = S.rows.map(r => [r[0], Math.log((r[1] - S.Tf) / (S.p.Ti - S.Tf))]).filter(p => Number.isFinite(p[1])); const fit = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "t (s)", ylabel: "ln θ/θi", series: [{ name: "exact centre", color: "#9ca3af", pts: S.hist.map(p => [p[0], Math.log((p[1] - S.Tf) / (S.p.Ti - S.Tf))]) }, { name: "lumped model", dash: true, pts: S.hist.map(p => [p[0], -p[0] / S.res.tau]) }, { name: "your readings", type: "scatter", pts }, fit ? { name: "fit: τ = " + (-1 / fit.m).toFixed(1) + " s", color: "#c2410c", pts: pts.map(p => [p[0], fit.m * p[0] + fit.c]) } : null] }; } }],
  record: { cols: ["t (s)", "T<sub>centre</sub> (°C)"], dp: [1, 1], button: "Record T now", row: S => [+S.t.toFixed(1), VLab.meas(S.cfg.Tat(S, S.t, 0), .1, .1)] },
  checks: [{ label: "Time constant τ (from your ln θ plot)", unit: "s", answer: S => S.res.tau, tol: .1 },
    { label: "Heat transfer coefficient h", unit: "W/m²K", answer: S => S.res.h, tol: .1 },
    { label: "Biot number hL<sub>c</sub>/k", unit: "", answer: S => S.res.Bil, tol: .12 }],
  checkNote: "h for your apparatus is unknown (the nominal value in the menu is only a rough guide). The τ and h checks apply only when Bi &lt; 0.1. For larger Bi, see how far off the lumped estimate is.",
  viva: [["What does a small Biot number mean physically?", "Conduction inside the body is fast compared with convection at its surface, so internal temperature differences are negligible."],
    ["Why does a thermocouple bead respond faster when it's smaller?", "τ = ρcD/(6h) is proportional to D, and h also rises as D falls."],
    ["Why is ln θ not straight at early times for large Bi?", "The surface cools first and the centre lags. The profile has to develop before a single exponential mode dominates."],
    ["How much has the body cooled after one time constant?", "θ/θ<sub>i</sub> = e⁻¹ = 0.368, so 63.2% of the total temperature change has occurred."]]
});
