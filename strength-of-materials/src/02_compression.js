VLab.lab({
  id: "compression-test", no: "2", title: "Compression Test: Cast Iron, Concrete and Timber", unit: "Unit 1 · Material testing", std: true,
  blurb: "Crush specimens between the UTM platens. Brittle cast iron fails on an inclined shear plane, concrete cubes crack in hourglass cones, and timber behaves very differently along and across the grain.",
  aim: "To determine the <b>compressive strength</b> of brittle and anisotropic materials, and to observe their characteristic <b>failure modes</b>.",
  theory: `<div class="eq">Compressive strength σ<sub>c</sub> = P<sub>max</sub>/A₀</div>
  <p>Specimens: cast iron cylinder Ø20 × 40 mm (h/d = 2), concrete cube 150 mm, timber block 50 × 50 × 100 mm loaded parallel or perpendicular to the grain. Brittle materials fail in shear on planes at about 45–55° to the load because their shear strength is lower than their compressive strength. Timber is strong along the grain but crushes at low stress across it.</p>
  <p><b>Test conditions matter:</b> friction at dry platens restrains the specimen ends (confinement) and raises the apparent strength, most for short specimens (h/d = 1); lubricated or packed ends give lower, truer values. Slender cast-iron specimens (h/d = 3) fail at slightly lower stress. Concrete gains strength with curing: roughly 67% of its 28-day strength at 7 days and 90% at 14 days — that is why acceptance tests are done at 28 days.</p>`,
  procedure: ["Measure the specimen and place it centrally between the platens.", "Load at a steady rate. Record load and deformation.", "Note the maximum load and sketch the failure pattern.", "Compute the compressive strength."],
  hidden: r => ({ k: r.range(0.92, 1.08) }),
  params: [{ id: "mat", label: "Specimen", type: "select", options: [["ci", "Cast iron cylinder Ø20 × 40"], ["con", "Concrete cube 150 mm (M25)"], ["wpar", "Timber, load parallel to grain"], ["wper", "Timber, load perpendicular to grain"]], value: "ci", reset: true },
    { id: "hd", label: "Height/diameter ratio (cast iron)", type: "seg", options: [["1", "1"], ["2", "2"], ["3", "3"]], value: "2", reset: true },
    { id: "pl", label: "Platen contact", type: "seg", options: [["d", "Dry (friction)"], ["l", "Lubricated / packing"]], value: "d", reset: true },
    { id: "ag", label: "Concrete age", type: "seg", options: [["7", "7 days"], ["14", "14 days"], ["28", "28 days"]], value: "28", reset: true }],
  speeds: [1, 3, 10], speed: 3,
  M: { ci: { A: Math.PI * 100, H: 40, E: 100e3, sc: 720, ef: 0.012, brittle: 1 }, con: { A: 22500, H: 150, E: 25e3, sc: 31, ef: 0.0025, brittle: 1 }, wpar: { A: 2500, H: 100, E: 11e3, sc: 42, ef: 0.006, brittle: 0 }, wper: { A: 2500, H: 100, E: 0.7e3, sc: 6, ef: 0.03, brittle: 0, crush: 1 } },
  reset(S) { S.t = 0; S.e = 0; S.failed = false; S.Pmax = 0; },
  sig(m, k, e) { const sc = m.sc * k; if (m.crush) return e < sc / m.E ? m.E * e : sc * (1 + 3 * (e - sc / m.E)); const e0 = 2 * sc / m.E; if (e <= e0) return sc * (2 * e / e0 - (e / e0) ** 2); return sc * Math.max(0, 1 - 6 * (e - e0) / e0); },
  fac(S) { const m = this.M[S.p.mat], hd = S.p.mat === "ci" ? +S.p.hd : m.H / Math.sqrt(m.A * 4 / Math.PI), fr = S.p.pl === "d" ? 1 + 0.12 / hd : 1, age = S.p.mat === "con" ? ({ 7: 0.67, 14: 0.9, 28: 1 })[S.p.ag] : 1, sl = S.p.mat === "ci" ? 1 - 0.04 * (hd - 2) : 1; return fr * age * sl; },
  mm(S) { const m = Object.assign({}, this.M[S.p.mat]); if (S.p.mat === "ci") m.H = 20 * +S.p.hd; return m; },
  compute(S) { if (S.e === undefined) this.reset(S); const m = this.mm(S), K = S.h.k * this.fac(S); S.res = { m, K, P: this.sig(m, K, S.e) * m.A / 1000, sc: m.sc * K }; },
  step(S, dt) { if (S.failed) return; const m = this.mm(S), K = S.res.K; S.e += m.ef / 60 * dt; const P = this.sig(m, K, S.e) * m.A / 1000; S.Pmax = Math.max(S.Pmax, P); if ((m.brittle && S.e > 2 * m.sc * K / m.E * 1.12) || S.e > m.ef * 1.5) { S.failed = true; S.stop && S.stop(); } S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, m = S.res.m, cx = w * 0.27, top = 40, sz = Math.min(110, h * 0.5), bot = h - 40, comp = S.e * sz * 3, yT = bot - sz + comp;
    D.box(ctx, cx - 80, yT - 18, 160, 18, "#334155"); D.box(ctx, cx - 80, bot, 160, 18, "#334155");
    const col = { ci: "#64748b", con: "#a8a29e", wpar: "#d97706", wper: "#d97706" }[S.p.mat], wd = S.p.mat === "ci" ? sz * 0.5 : sz * (S.p.mat === "con" ? 1 : 0.55); D.box(ctx, cx - wd / 2, yT, wd, bot - yT, col, "#111");
    if (S.p.mat.startsWith("w")) for (let i = 1; i < 6; i++) { ctx.strokeStyle = "rgba(120,53,15,.6)"; ctx.beginPath(); if (S.p.mat === "wpar") { ctx.moveTo(cx - wd / 2 + i * wd / 6, yT); ctx.lineTo(cx - wd / 2 + i * wd / 6, bot); } else { ctx.moveTo(cx - wd / 2, yT + i * (bot - yT) / 6); ctx.lineTo(cx + wd / 2, yT + i * (bot - yT) / 6); } ctx.stroke(); }
    if (S.failed) { ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 2.5; ctx.beginPath(); if (S.p.mat === "ci") { ctx.moveTo(cx - wd / 2, yT + (bot - yT) * 0.2); ctx.lineTo(cx + wd / 2, bot - (bot - yT) * 0.15); } else if (S.p.mat === "con") { ctx.moveTo(cx - wd / 2, yT); ctx.lineTo(cx - wd / 5, (yT + bot) / 2); ctx.lineTo(cx - wd / 2, bot); ctx.moveTo(cx + wd / 2, yT); ctx.lineTo(cx + wd / 5, (yT + bot) / 2); ctx.lineTo(cx + wd / 2, bot); } else if (S.p.mat === "wpar") { ctx.moveTo(cx - wd / 2, (yT + bot) / 2 - 8); ctx.lineTo(cx + wd / 2, (yT + bot) / 2 + 8); } ctx.stroke(); ctx.lineWidth = 1; }
    const x = w * 0.55; D.text(ctx, "Load", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.res.P.toFixed(1) + " kN", x, 56, { size: 22, bold: true, color: "#c2410c" }); D.text(ctx, "max pointer " + S.Pmax.toFixed(1) + " kN", x, 82, { size: 12 }); D.text(ctx, "compression " + (S.e * m.H).toFixed(3) + " mm", x, 106, { size: 12 });
    if (S.failed) D.text(ctx, { ci: "Shear failure on an inclined plane", con: "Hourglass (double-cone) failure", wpar: "Wedge split / buckling of fibres", wper: "Crushed: no clear failure load" }[S.p.mat], x, 140, { size: 12.5, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["Load", S.res.P.toFixed(1), "kN"], ["Compression", (S.e * S.res.m.H).toFixed(3), "mm"], ["Max load", S.Pmax.toFixed(1), "kN"]],
  plots: [{ id: "c", title: "Load vs compression", make(S) { const m = S.res.m, es = VLab.linspace(0, S.e, 200); return { xlabel: "compression (mm)", ylabel: "load (kN)", y0zero: true, series: [{ name: "curve", pts: es.map(e => [e * m.H, S.cfg.sig(m, S.h.k, e) * m.A / 1000]) }] }; } }],
  record: { cols: ["specimen", "max load (kN)", "area (mm²)", "set-up"], dp: [null, 1, 0, null], row: S => S.failed || S.p.mat === "wper" ? [S.p.mat, VLab.meas(S.Pmax, .1, .2), S.res.m.A, (S.p.mat === "ci" ? "h/d " + S.p.hd + ", " : "") + (S.p.mat === "con" ? S.p.ag + " d, " : "") + (S.p.pl === "d" ? "dry" : "lubricated")] : null, note: "Record after failure (for timber across the grain, at 2.5 mm compression)." },
  checks: [{ label: "Apparent compressive strength for this set-up (or crushing stress across grain)", unit: "MPa", answer: S => S.res.sc, tol: .03 }],
  viva: [["Why does cast iron fail on an inclined plane in compression?", "It is weaker in shear than in compression, and the maximum shear stress acts on planes near 45° to the load."],
    ["Why are concrete cubes tested at 28 days?", "Concrete gains most of its design strength by then; the standard allows comparison."],
    ["Why is timber stronger along the grain?", "The long cellulose fibres carry the load along their length; across the grain the cell walls simply crush."],
    ["Why should h/d not be too large for a compression specimen?", "A long specimen buckles before crushing."]]
});
