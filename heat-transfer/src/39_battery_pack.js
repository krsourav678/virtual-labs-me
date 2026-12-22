VLab.lab({
  id: "battery-pack-cooling", no: "39", title: "Air-Cooled Battery Pack Thermal Management", unit: "Unit 10 · Applications",
  blurb: "Six Li-ion cells in a duct during a high-C discharge. Joule heating, air warming down the row, maximum temperature and cell-to-cell spread.",
  aim: "To study the temperature rise of cylindrical Li-ion cells cooled by air during discharge, to estimate cell <b>internal resistance</b> from the initial heating rate, and to see how air velocity and discharge rate affect the <b>maximum temperature</b> and the <b>temperature non-uniformity</b>.",
  theory: `<p>Six 18650 cells (D 18 mm, L 65 mm, m 45 g, c<sub>p</sub> ≈ 900 J/kg·K, 2.5 Ah) sit in a row in a duct, with air flowing across them in series. Each cell generates Joule heat and loses heat to the air:</p>
  <div class="eq">m c<sub>p</sub> dT<sub>i</sub>/dt = I²R<sub>int</sub> − hA(T<sub>i</sub> − T<sub>air,i</sub>) &nbsp;&nbsp; T<sub>air,i+1</sub> = T<sub>air,i</sub> + hA(T<sub>i</sub> − T<sub>air,i</sub>)/(ṁc<sub>p,air</sub>)</div>
  <div class="eq">h from Zukauskas for a cylinder in cross-flow: Nu = 0.26 Re<sup>0.6</sup>Pr<sup>0.37</sup> (×1.3 for a tube-row enhancement) &nbsp;&nbsp; I = C-rate × 2.5 A</div>
  <div class="eq">At t = 0 the cells are at the air temperature: (dT/dt)<sub>0</sub> = I²R<sub>int</sub>/(m c<sub>p</sub>) &nbsp;⇒&nbsp; R<sub>int</sub> = m c<sub>p</sub>(dT/dt)<sub>0</sub>/I²</div>
  <p class="note">Li-ion cells should stay below about 45 °C and within about 5 K of each other. Downstream cells always run hotter because the air has already warmed. This is the core design problem in EV and BTMS work, and the subject of spoiler, PCM and liquid-cooling research.</p>
  <p><b>Pack design choices:</b> closer cell spacing (smaller pitch P/D) speeds the air between cells (V<sub>max</sub> = V·P/(P−D)), raising h, but the air also heats up faster because less of it flows past each cell. A longer row (more cells in series) makes the last cell hotter. Aged cells have roughly double the internal resistance, so they generate nearly twice the heat at the same current.</p>`,
  procedure: ["Choose the discharge C-rate and air velocity. Press Start: the discharge begins.", "Record the cell 1 temperature over the first minute to find (dT/dt)<sub>0</sub>, then R<sub>int</sub>.", "Let the discharge finish. Note T<sub>max</sub> and ΔT<sub>max</sub> = T<sub>6</sub> − T<sub>1</sub>.", "Find the minimum air velocity that keeps T<sub>max</sub> &lt; 45 °C at 3C."],
  hidden: r => ({ R: r.range(0.025, 0.045) }),
  Rint(S) { return S.h.R * (S.p.age === "o" ? 1.8 : 1) * (S.p.Tin < 10 ? 1.4 : 1); },
  params: [{ id: "C", label: "Discharge rate", unit: "C", min: 0.5, max: 5, step: 0.5, value: 3, reset: true },
    { id: "V", label: "Air velocity", unit: "m/s", min: 0.2, max: 10, step: 0.1, value: 2, reset: true },
    { id: "Tin", label: "Air inlet temperature", unit: "°C", min: 15, max: 45, step: 1, value: 30, reset: true },
    { id: "pt", label: "Cell pitch / diameter (duct width per cell)", min: 1.2, max: 3, step: 0.1, value: 2, reset: true },
    { id: "age", label: "Cells", type: "seg", options: [["n", "New"], ["o", "Aged (R ×1.8)"]], value: "n", reset: true },
    { id: "N", label: "Cells in the row", type: "seg", options: [["4", "4"], ["6", "6"], ["10", "10"]], value: "6", reset: true }],
  speeds: [10, 30, 100], speed: 30,
  init(S) { S.n = 6; S.m = 0.045; S.cp = 900; S.D = 0.018; S.Lc = 0.065; S.A = Math.PI * S.D * S.Lc; },
  reset(S) { S.n = +S.p.N; S.t = 0; S.T = Array(S.n).fill(S.p.Tin); S.Ta = Array(S.n + 1).fill(S.p.Tin); S.hist = []; this.setup(S); },
  setup(S) { const a = VLab.air(VLab.K(S.p.Tin + 5)), P = S.p.pt, Vmax = S.p.V * P / (P - 1), Re = Vmax * S.D / a.nu, h = 1.3 * 0.26 * Re ** 0.6 * a.Pr ** 0.37 * a.k / S.D, md = a.rho * S.p.V * (S.D * P) * S.Lc; S.res = { h, md, Re, Vmax, I: S.p.C * 2.5, tEnd: 3600 / S.p.C, Rint: this.Rint(S) }; },
  compute(S) { if (!S.T) this.reset(S); },
  step(S, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.5)), hh = dt / n, r = S.res;
    for (let k = 0; k < n; k++) { if (S.t >= r.tEnd) { S.stop(); break; } let Tair = S.p.Tin; S.Ta[0] = Tair; for (let i = 0; i < S.n; i++) { const q = r.h * S.A * (S.T[i] - Tair); S.T[i] += hh * (r.I * r.I * r.Rint - q) / (S.m * S.cp); Tair += q / (r.md * 1007); S.Ta[i + 1] = Tair; } S.t += hh; }
    if (!S.hist.length || S.t - S.hist.at(-1)[0] > Math.max(1, r.tEnd / 300)) S.hist.push([S.t, ...S.T]);
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 40, x1 = w - 40, cy = h / 2, R = Math.min(28, (x1 - x0) / (S.n * 2.8)), lo = S.p.Tin, hi = Math.max(50, ...S.T);
    D.box(ctx, x0 - 20, cy - R - 26, x1 - x0 + 40, 2 * R + 52, "#f8fafc", "#94a3b8", 2);
    for (let i = 0; i <= S.n; i++) { const X = x0 + (x1 - x0) * i / S.n; ctx.fillStyle = VLab.heatT(S.Ta[i] ?? S.p.Tin, lo, hi); ctx.globalAlpha = .35; ctx.fillRect(X - (x1 - x0) / S.n / 2, cy - R - 24, (x1 - x0) / S.n, 2 * R + 48); ctx.globalAlpha = 1; }
    const sp = 20 + S.p.V * 15; for (let k = 0; k < 8; k++) { const X = x0 - 18 + ((S.t * sp + k * (x1 - x0) / 8) % (x1 - x0 + 30)); D.arrow(ctx, X, cy - R - 14, X + 14, cy - R - 14, "rgba(37,99,235,.5)", 1.5, 5); D.arrow(ctx, X, cy + R + 14, X + 14, cy + R + 14, "rgba(37,99,235,.5)", 1.5, 5); }
    S.T.forEach((T, i) => { const X = x0 + (x1 - x0) * (i + .5) / S.n; ctx.fillStyle = VLab.heatT(T, lo, hi); ctx.beginPath(); ctx.arc(X, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = T > 45 ? "#b91c1c" : "#374151"; ctx.lineWidth = T > 45 ? 3 : 1; ctx.stroke(); ctx.lineWidth = 1; D.text(ctx, T.toFixed(1), X, cy, { align: "center", size: 11, bold: true }); D.text(ctx, "#" + (i + 1), X, cy + R + 36, { align: "center", size: 10.5, color: "#6b7280" }); });
    const soc = Math.max(0, 1 - S.t / S.res.tEnd);
    D.text(ctx, "I = " + S.res.I.toFixed(1) + " A (" + S.p.C + "C)   SOC " + (100 * soc).toFixed(0) + "%   air " + S.p.Tin + " → " + (S.Ta[S.n] ?? S.p.Tin).toFixed(1) + " °C", 10, 14, { size: 12, bold: true });
    const Tm = Math.max(...S.T); D.text(ctx, "T_max " + Tm.toFixed(1) + " °C   ΔT " + (Tm - Math.min(...S.T)).toFixed(1) + " K", w - 10, h - 10, { align: "right", size: 13, bold: true, color: Tm > 45 ? "#b91c1c" : "#047857" });
  },
  readouts: S => [["Current", S.res.I.toFixed(2), "A"], ["Elapsed", (S.t / 60).toFixed(1), "min"], ["Cell 1 T", S.T[0].toFixed(2), "°C"], ["Cell 6 T", S.T[S.n - 1].toFixed(2), "°C"], ["Re (cell)", S.res.Re.toFixed(0)], ["Air outlet", (S.Ta[S.n] ?? S.p.Tin).toFixed(2), "°C"]],
  plots: [{ id: "t", title: "Cell temperatures during discharge", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "right", series: [0, Math.floor((S.n - 1) / 2), S.n - 1].map(i => ({ name: "cell " + (i + 1), pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })).concat([{ name: "readings", type: "scatter", pts: S.rows.map(r => [r[0] / 60, r[1]]) }]), hlines: [{ y: 45, label: "45 °C", color: "#b91c1c" }] }) },
    { id: "v", title: "End-of-discharge T_max vs air velocity", make(S) { const out = []; for (let V = 0.4; V <= 10; V += 0.4) { const a = VLab.air(VLab.K(S.p.Tin + 5)), P = S.p.pt, Re = V * P / (P - 1) * S.D / a.nu, h = 1.3 * 0.26 * Re ** 0.6 * a.Pr ** 0.37 * a.k / S.D, md = a.rho * V * S.D * P * S.Lc, I = S.p.C * 2.5, tE = 3600 / S.p.C; const T = Array(S.n).fill(S.p.Tin); for (let t = 0; t < tE; t += 2) { let Ta = S.p.Tin; for (let i = 0; i < S.n; i++) { const q = h * S.A * (T[i] - Ta); T[i] += 2 * (I * I * S.cfg.Rint(S) - q) / (S.m * S.cp); Ta += q / (md * 1007); } } out.push([V, Math.max(...T)]); } return { xlabel: "air velocity (m/s)", ylabel: "T_max (°C)", series: [{ name: S.p.C + "C", pts: out }], hlines: [{ y: 45, label: "45 °C", color: "#b91c1c" }], vlines: [{ x: S.p.V, label: "now" }] }; } }],
  record: { cols: ["t (s)", "T first cell", "T middle cell", "T last cell", "T<sub>max</sub>", "set-up"], dp: [0, 2, 2, 2, 2, null], button: "Record temperatures", row: S => { const n = S.T.length, m = S.T.map(T => VLab.meas(T, .03, .01)); return [Math.round(S.t), m[0], m[Math.floor((n - 1) / 2)], m[n - 1], Math.max(...m), n + " cells, P/D " + S.p.pt + (S.p.age === "o" ? ", aged" : "")]; } },
  checks: [{ label: "Heat generated per cell I²R<sub>int</sub>", unit: "W", answer: S => S.res.I ** 2 * S.res.Rint, tol: .12 }, { label: "Internal resistance R<sub>int</sub>", unit: "mΩ", answer: S => S.res.Rint * 1000, tol: .12 }, { label: "Maximum air velocity between cells V<sub>max</sub> = V·P/(P − D)", unit: "m/s", answer: S => S.res.Vmax, tol: .03 }],
  checkNote: "Use the first 30–60 s of the cell-1 record, before convection becomes significant.",
  viva: [["Why do downstream cells run hotter?", "The air picks up heat from upstream cells, so the driving temperature difference shrinks along the row."],
    ["Name three ways to reduce cell-to-cell non-uniformity.", "Reverse the flow periodically, use parallel (U- or Z-type) manifolds, add spoilers or vortex generators, or use PCM or liquid cold plates."],
    ["Why is heat generation proportional to I²?", "Ohmic loss in the internal resistance. Real cells also have reversible entropic heat proportional to I·T·dU/dT."],
    ["Why does high temperature matter for Li-ion cells?", "It accelerates SEI growth and capacity fade, and above about 80 °C it risks thermal runaway."]]
});
