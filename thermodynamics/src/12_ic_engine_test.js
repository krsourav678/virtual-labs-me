VLab.lab({
  id: "ic-engine-performance", no: "12", title: "Performance Test of a Four-Stroke Diesel Engine", unit: "Unit 4 · Power cycles and IC engines", std: true,
  blurb: "Single-cylinder diesel on an eddy-current dynamometer: load test, fuel burette, air box. BP, BSFC, efficiencies and frictional power from Willan's line.",
  aim: "To conduct a <b>load test</b> on a single-cylinder four-stroke diesel engine at constant speed, and to determine brake power, BSFC, brake thermal efficiency, volumetric efficiency, and frictional power by <b>Willan's line</b>.",
  theory: `<p>Engine: bore 80 mm, stroke 110 mm, rated 3.7 kW at 1500 rpm (governed). The dynamometer torque arm is 0.185 m and the load cell reads W (kg). Fuel: diesel (ρ = 830 kg/m³, CV = 42 000 kJ/kg). Time is measured for 10 cc of fuel. Air enters through an air box with a 20 mm orifice (C<sub>d</sub> = 0.64); a water manometer reads h<sub>w</sub>.</p>
  <div class="eq">BP = 2πNT/60 000 (kW), &nbsp; T = W·9.81·0.185 &nbsp;&nbsp; ṁ<sub>f</sub> = 10×10⁻⁶ × 830 / t (kg/s)</div>
  <div class="eq">BSFC = 3600 ṁ<sub>f</sub>/BP (kg/kWh) &nbsp;&nbsp; η<sub>bth</sub> = BP/(ṁ<sub>f</sub> CV)</div>
  <div class="eq">Air: V̇<sub>a</sub> = C<sub>d</sub>A√(2g h<sub>w</sub> ρ<sub>w</sub>/ρ<sub>a</sub>) &nbsp;&nbsp; η<sub>vol</sub> = V̇<sub>a</sub>/V̇<sub>swept</sub>, V̇<sub>swept</sub> = (π/4)D²L·N/(2×60)</div>
  <p><b>Willan's line:</b> plot fuel consumption against BP and extrapolate to zero fuel. The negative BP intercept is the frictional power FP. Then IP = BP + FP and η<sub>mech</sub> = BP/IP.</p>
  <p><b>Choices:</b> biodiesel has a lower calorific value (B100 ≈ 37 500 kJ/kg, ρ ≈ 880 kg/m³), so the fuel flow rises for the same power while the thermal efficiency changes little; use the CV and density of the fuel you selected. Retarding the injection burns more fuel after TDC and lowers efficiency; slight advance helps up to a point. A clogged air filter starves the engine of air (lower volumetric efficiency, more smoke, lower efficiency).</p>`,
  procedure: ["Start the engine at no load and let it warm up.", "Apply load in 5–6 steps up to full load. At each step record W, N, the time for 10 cc of fuel and h<sub>w</sub>.", "Compute BP, ṁ<sub>f</sub>, BSFC, η<sub>bth</sub> and η<sub>vol</sub>.", "Draw Willan's line to find FP, then η<sub>mech</sub> and η<sub>ith</sub>."],
  hidden: r => ({ FP: r.range(0.8, 1.1), eti: r.range(0.33, 0.38), ev: r.range(0.76, 0.86) }),
  params: [{ id: "W", label: "Dynamometer load W", unit: "kg", min: 0, max: 14, step: 0.5, value: 6 },
    { id: "fu", label: "Fuel", type: "seg", options: [["d", "Diesel"], ["b20", "Biodiesel B20"], ["b100", "Biodiesel B100"]], value: "d" },
    { id: "inj", label: "Injection timing", type: "seg", options: [["r", "Retarded"], ["s", "Standard (23° bTDC)"], ["a", "Advanced"]], value: "s" },
    { id: "af", label: "Air filter", type: "seg", options: [["c", "Clean"], ["k", "Clogged"]], value: "c" }],
  speeds: [1], timeLabel: false,
  init(S) { S.D = 0.08; S.L = 0.11; S.CV = 42000; },
  F: { d: [42000, 830], b20: [40800, 840], b100: [37500, 880] },
  compute(S) { [S.CV, S.rf] = this.F[S.p.fu]; const N = 1500 - 4 * S.p.W, T = S.p.W * 9.81 * 0.185, BP = 2 * Math.PI * N * T / 60000, IP = BP + S.h.FP * (N / 1500), eti = S.h.eti * (1 - 0.06 * Math.max(0, 1 - IP / 2.5) ** 2) * ({ r: 0.955, s: 1, a: 0.985 })[S.p.inj] * (S.p.af === "k" ? 0.97 : 1) * (S.p.fu === "b100" ? 1.01 : 1), mf = IP / (eti * S.CV), t10 = 10e-6 * S.rf / mf;
    const Vs = Math.PI / 4 * S.D ** 2 * S.L * N / 120, Va = S.h.ev * (S.p.af === "k" ? 0.86 : 1) * (1 - 0.01 * S.p.W / 14) * Vs, rhoa = 1.17, Ao = Math.PI * 0.02 ** 2 / 4, hw = (Va / (0.64 * Ao)) ** 2 * rhoa / (2 * 9.81 * 1000); S.res = { N, T, BP, IP, mf, t10, Vs, Va, hw }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cx = w * 0.25, cy = h / 2, a = S.t * r.N / 60 * 2 * Math.PI * 0.03, crank = 22, rod = 70, px = cx, py = cy + 20 - crank * Math.cos(a) - Math.sqrt(rod * rod - (crank * Math.sin(a)) ** 2);
    D.box(ctx, cx - 32, cy - 110, 64, 130, "#e2e8f0", "#475569", 2); D.box(ctx, cx - 28, py - 24, 56, 24, "#64748b", "#111");
    ctx.strokeStyle = "#111"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx + crank * Math.sin(a), cy + 20 - crank * Math.cos(a)); ctx.stroke(); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy + 20, crank + 8, 0, 7); ctx.stroke(); if (S.p.W > 0 || true) D.flame(ctx, cx, cy - 92, 5 + r.mf * 4000, S.t);
    D.box(ctx, cx + 80, cy, 70, 50, "#334155"); D.text(ctx, "dynamometer", cx + 115, cy + 62, { align: "center", size: 10.5 }); ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx + 80, cy + 25); ctx.stroke(); ctx.lineWidth = 1;
    const x = w * 0.6; [["Speed", r.N.toFixed(0) + " rpm"], ["Load cell W", S.p.W.toFixed(1) + " kg"], ["Fuel 10 cc in", r.t10.toFixed(1) + " s"], ["Air-box manometer", (r.hw * 1000).toFixed(1) + " mm H₂O"]].forEach(([k, v], i) => { D.text(ctx, k, x, 34 + i * 30, { size: 12, color: "#6b7280" }); D.text(ctx, v, x + 130, 34 + i * 30, { size: 14, bold: true, color: "#c2410c" }); });
  },
  readouts: S => [["Speed", S.res.N.toFixed(0), "rpm"], ["Load", S.p.W, "kg"], ["Time for 10 cc", S.res.t10.toFixed(1), "s"], ["Manometer h<sub>w</sub>", (S.res.hw * 1000).toFixed(1), "mm"]],
  plots: [{ id: "w", title: "Willan's line: fuel consumption vs BP", make(S) { const pts = S.rows.map(r => { const BP = 2 * Math.PI * r[1] * r[0] * 9.81 * 0.185 / 60000; return [BP, 10e-6 * 830 / r[2] * 3600]; }); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "BP (kW)", ylabel: "fuel (kg/h)", xlim: [-1.5, 4], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "extrapolated: FP ≈ " + (f.c / f.m).toFixed(2) + " kW", dash: true, pts: [[-f.c / f.m, 0], [4, f.c + 4 * f.m]] } : null], vlines: [{ x: 0 }] }; } },
    { id: "e", title: "Efficiency and BSFC vs BP", make(S) { const pts = S.rows.filter(r => r[0] > 0).map(r => { const BP = 2 * Math.PI * r[1] * r[0] * 9.81 * 0.185 / 60000, mf = 10e-6 * 830 / r[2]; return [BP, BP / (mf * 42000) * 100, mf * 3600 / BP * 100]; }); return { xlabel: "BP (kW)", ylabel: "η_bth (%) · BSFC ×100", series: [{ name: "η_bth %", type: "scatter", pts: pts.map(p => [p[0], p[1]]) }, { name: "BSFC×100 kg/kWh", type: "scatter", marker: "square", pts: pts.map(p => [p[0], p[2]]) }] }; } }],
  record: { cols: ["W (kg)", "N (rpm)", "t<sub>10cc</sub> (s)", "h<sub>w</sub> (mm)", "fuel", "inj./filter"], dp: [1, 0, 1, 1, null, null], row: S => [S.p.W, VLab.meas(S.res.N, 2, 1), VLab.meas(S.res.t10, .2, .1), VLab.meas(S.res.hw * 1000, .3, .5), S.p.fu, S.p.inj + "/" + S.p.af] },
  red(r) { const fu = this.F[r[4] || "d"], BP = 2 * Math.PI * r[1] * r[0] * 9.81 * 0.185 / 60000, mf = 10e-6 * fu[1] / r[2], Va = 0.64 * Math.PI * 0.0001 * Math.sqrt(2 * 9.81 * r[3] / 1000 * 1000 / 1.17), Vs = Math.PI / 4 * 0.0064 * 0.11 * r[1] / 120; return { BP, mf, bsfc: mf * 3600 / BP, eta: BP / (mf * fu[0]), ev: Va / Vs }; },
  checks: [{ label: "Brake power (last reading)", unit: "kW", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).BP : NaN, tol: .02 },
    { label: "Brake thermal efficiency (last reading)", unit: "", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).eta : NaN, tol: .03 },
    { label: "Volumetric efficiency (last reading)", unit: "", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)).ev : NaN, tol: .04 },
    { label: "Frictional power at 1500 rpm (Willan's line)", unit: "kW", answer: S => S.h.FP, tol: .12 }],
  viva: [["Why is Willan's line applicable only to CI engines?", "At constant speed, a diesel's fuel consumption is nearly linear in BP. Throttled SI engines have pumping losses that change with load."],
    ["Why does brake thermal efficiency rise with load?", "Friction power is roughly constant, so it becomes a smaller fraction of the output at high load."],
    ["What does BSFC tell you?", "Fuel used per kWh of output. Lower is better; modern diesels reach about 0.2 kg/kWh."],
    ["Why is the volumetric efficiency below 1?", "Intake restrictions, heating of the charge by hot walls, and residual exhaust gases."]]
});
