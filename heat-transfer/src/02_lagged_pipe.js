VLab.lab({
  id: "lagged-pipe", no: "2", title: "Thermal Conductivity of Lagging Materials (Lagged Pipe)", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Radial conduction through two insulation layers on a heated pipe. Choose layer thicknesses, pipe length, end guards and dry or damp sawdust. Find k of asbestos-magnesia and sawdust and see what end losses and moisture do.",
  aim: "To determine the thermal conductivity of two lagging materials, <b>asbestos magnesia</b> and <b>sawdust</b>, applied as concentric layers on a heated pipe, and to verify the logarithmic temperature profile in a cylinder.",
  theory: `<p>An electric heater runs along the axis of a 0.5 m long pipe. The pipe (r₁ = 20 mm) is lagged with asbestos magnesia out to r₂ and then sawdust out to r₃; you choose both thicknesses and the pipe length L. Thermocouples are fixed in pairs at each radius. In steady radial conduction Q is the same at every radius, but the area 2πrL grows, so the temperature profile is <b>logarithmic</b>, not linear.</p>
  <div class="eq">Q = V·I = 2πkL (T<sub>i</sub> − T<sub>o</sub>) / ln(r<sub>o</sub>/r<sub>i</sub>)</div>
  <div class="eq">k = Q·ln(r<sub>o</sub>/r<sub>i</sub>) / [2πL (T<sub>i</sub> − T<sub>o</sub>)] &nbsp;&nbsp; R<sub>cyl</sub> = ln(r<sub>o</sub>/r<sub>i</sub>)/(2πkL)</div>
  <p><b>End losses:</b> with guard heaters at both ends all of VI flows radially. Without them part of the heat leaks axially out of the ends (more for a short pipe), so the radial Q is less than VI and the k you calculate comes out too high. <b>Moisture:</b> damp sawdust conducts far better than dry, because water (k ≈ 0.6) replaces air (k ≈ 0.026) in the pores.</p>
  <p class="note">Plot T against ln r. Each layer becomes a straight line, and its slope is −Q/(2πkL).</p>`,
  procedure: ["Load your apparatus, set the heater voltage and press Start (×60).", "Wait until the six thermocouples are steady.",
    "Record V, I and T1…T6. Average each pair: T(r₁) = (T1+T2)/2, and so on.", "Repeat at another voltage.",
    "Calculate k of asbestos magnesia and sawdust from your last reading.", "Switch off the end guards (or use damp sawdust, or a shorter pipe) and compare your apparent k values."],
  hidden: r => ({ kA: r.range(0.14, 0.2), kS: r.range(0.06, 0.09), h: r.range(8, 12), Rh: r.range(90, 110), fe: r.range(0.06, 0.1), wet: r.range(1.6, 1.9), e: [0, 1, 2, 3, 4, 5].map(() => r.range(-0.012, 0.012)) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 120, step: 1, value: 70 }, { id: "r2", label: "Asbestos-magnesia outer radius r₂", unit: "mm", min: 30, max: 50, step: 1, value: 40, reset: true }, { id: "t3", label: "Sawdust thickness r₃ − r₂", unit: "mm", min: 10, max: 40, step: 1, value: 20, reset: true }, { id: "Lp", label: "Pipe length L", unit: "m", min: 0.3, max: 1, step: 0.05, value: 0.5, reset: true }, { id: "gd", label: "End guard heaters", type: "seg", options: [["g", "On (guarded)"], ["u", "Off (end losses)"]], value: "g", reset: true }, { id: "wt", label: "Sawdust", type: "seg", options: [["d", "Dry"], ["w", "Damp"]], value: "d", reset: true }, { id: "Ta", label: "Room temperature", unit: "°C", min: 15, max: 40, step: 1, value: 27, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.L = 0.5; S.r = [0.02, 0.04, 0.06]; S.Ta = 27; },
  geo(S) { S.L = S.p.Lp; S.r = [0.02, S.p.r2 / 1000, (S.p.r2 + S.p.t3) / 1000]; S.Ta = S.p.Ta; },
  reset(S) { this.geo(S); S.t = 0; S.T = [S.Ta, S.Ta, S.Ta]; S.hist = []; },
  compute(S) {
    this.geo(S); const h = S.h, L = S.L, [r1, r2, r3] = S.r, I = S.p.V / h.Rh, Qe = S.p.V * I, fl = S.p.gd === "u" ? h.fe * 0.5 / L : 0, Q = Qe * (1 - fl), kS = h.kS * (S.p.wt === "w" ? h.wet : 1);
    const RA = Math.log(r2 / r1) / (2 * Math.PI * h.kA * L), RS = Math.log(r3 / r2) / (2 * Math.PI * kS * L), Rc = 1 / (h.h * 2 * Math.PI * r3 * L);
    const T3 = S.Ta + Q * Rc, T2 = T3 + Q * RS, T1 = T2 + Q * RA;
    S.res = { I, Q, Qe, fl, kS, RA, RS, Rc, Tss: [T1, T2, T3] };
    if (!S.T) this.reset(S);
  },
  step(S, dt) {
    const tau = [800, 1000, 1200];
    S.T = S.T.map((T, i) => T + (S.res.Tss[i] - T) * (1 - Math.exp(-dt / tau[i]))); S.t += dt;
    if (!S.hist.length || S.t - S.hist[S.hist.length - 1][0] > 20) S.hist.push([S.t, ...S.T]);
  },
  tcs(S) { return [0, 0, 1, 1, 2, 2].map((j, i) => S.Ta + (S.T[j] - S.Ta) * (1 + S.h.e[i])); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = Math.min(w * 0.3, 150), cy = h / 2, sc = (Math.min(cx - 10, h / 2 - 20)) / 0.06;
    const lo = S.Ta, hi = Math.max(50, S.res.Tss[0] + 5);
    const Tr = r => r <= S.r[1] ? S.T[0] + (S.T[1] - S.T[0]) * Math.log(r / S.r[0]) / Math.log(S.r[1] / S.r[0]) : S.T[1] + (S.T[2] - S.T[1]) * Math.log(r / S.r[1]) / Math.log(S.r[2] / S.r[1]);
    const g = ctx.createRadialGradient(cx, cy, S.r[0] * sc, cx, cy, S.r[2] * sc);
    for (let i = 0; i <= 10; i++) { const r = S.r[0] + (S.r[2] - S.r[0]) * i / 10; g.addColorStop(i / 10, VLab.heatT(Tr(r), lo, hi)); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, S.r[2] * sc, 0, 7); ctx.fill();
    ctx.strokeStyle = "#374151"; [S.r[1], S.r[2]].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r * sc, 0, 7); ctx.stroke(); });
    ctx.fillStyle = "#6b7280"; ctx.beginPath(); ctx.arc(cx, cy, S.r[0] * sc, 0, 7); ctx.fill();
    ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.arc(cx, cy, S.r[0] * sc * 0.45, 0, 7); ctx.fill();
    D.text(ctx, "cross-section", cx, h - 8, { align: "center", size: 11, color: "#6b7280" });
    // side view
    const x0 = cx * 2 + 20, x1 = w - 20, ys = [S.r[2], S.r[1], S.r[0]].map(r => r * sc);
    if (x1 - x0 > 120) {
      [[S.r[2], "#d6c7a1", "Sawdust"], [S.r[1], "#e5e7eb", "Asbestos magnesia"], [S.r[0], "#9ca3af", "Pipe"]].forEach(([r, c, n], i) => {
        D.box(ctx, x0, cy - r * sc, x1 - x0, 2 * r * sc, c, "#6b7280");
        D.text(ctx, n, x1 - 6, cy - r * sc + 9, { align: "right", size: 10.5, color: "#374151" });
      });
      D.coil(ctx, x0 + 10, cy, x1 - 10, 4);
      const tc = this.tcs(S); const xs = [0.3, 0.7];
      [0, 1, 2].forEach(j => xs.forEach((f, k) => D.tc(ctx, x0 + (x1 - x0) * f, cy - S.r[j] * sc, "T" + (2 * j + k + 1), tc[2 * j + k])));
      D.text(ctx, "VI = " + S.res.Qe.toFixed(1) + " W" + (S.res.fl > 0 ? "  (≈" + (100 * S.res.fl).toFixed(0) + "% lost through unguarded ends)" : ""), x0, 14, { size: 12, bold: true, color: S.res.fl > 0 ? "#b45309" : "#111" });
    }
    D.colorbar(ctx, w - 130, h - 24, 120, 8, lo, hi);
  },
  readouts(S) { const t = this.tcs(S); return [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(2), "A"]].concat(t.map((T, i) => ["T" + (i + 1) + " (r=" + (S.r[Math.floor(i / 2)] * 1000).toFixed(0) + " mm)", T.toFixed(1), "°C"])); },
  plots: [
    { id: "tt", title: "Readings vs time", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: ["r₁", "r₂", "r₃"].map((n, i) => ({ name: "T at " + n, pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })) }) },
    { id: "tr", title: "T vs ln(r): straight lines per layer", make: S => ({ xlabel: "ln(r / mm)", ylabel: "T (°C)", series: [{ name: "profile", pts: (() => { const [a, b, c] = S.r.map(v => v * 1000); return VLab.linspace(a, c, 40).map(r => [Math.log(r), r <= b ? S.T[0] + (S.T[1] - S.T[0]) * Math.log(r / a) / Math.log(b / a) : S.T[1] + (S.T[2] - S.T[1]) * Math.log(r / b) / Math.log(c / b)]); })() }, { name: "thermocouples", type: "scatter", pts: S.r.map((r, i) => [Math.log(r * 1000), S.T[i]]) }] }) }
  ],
  record: { cols: ["V (V)", "I (A)", "T1", "T2", "T3", "T4", "T5", "T6", "set-up"], dp: [0, 2, 1, 1, 1, 1, 1, 1, null], note: "All temperatures in °C. The check uses your last row.",
    row(S) { return [VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .004, .01), ...S.cfg.tcs(S).map(T => VLab.meas(T, .15, .1)), "r₂ " + S.p.r2 + ", r₃ " + (S.p.r2 + S.p.t3) + ", L " + S.p.Lp + (S.p.gd === "u" ? ", unguarded" : "") + (S.p.wt === "w" ? ", damp" : "")]; } },
  checks: [
    { label: "Heat input Q", unit: "W", answer: S => S.rows.length ? S.rows.at(-1)[0] * S.rows.at(-1)[1] : NaN, tol: .04 },
    { label: "Apparent k of asbestos magnesia from your last row (all VI radial)", unit: "W/m·K", answer: S => { if (!S.rows.length) return NaN; const r = S.rows.at(-1); return r[0] * r[1] * Math.log(S.r[1] / S.r[0]) / (2 * Math.PI * S.L * ((r[2] + r[3]) / 2 - (r[4] + r[5]) / 2)); }, tol: .06 },
    { label: "True k of your asbestos magnesia", unit: "W/m·K", answer: S => S.h.kA, tol: .08 },
    { label: "True k of your sawdust (in its current dry/damp state)", unit: "W/m·K", answer: S => S.res.kS, tol: .08 }
  ],
  checkNote: "The apparent k uses your own last row. The true values only match it if you recorded at steady state, averaged each thermocouple pair, and had the end guards on.",
  viva: [
    ["Why is the profile in a cylinder logarithmic and not linear?", "Q is constant, but the conduction area 2πrL grows with r, so dT/dr must fall as 1/r. Integrating gives T ∝ ln r."],
    ["Why does an unguarded short pipe give too high a k?", "Some heat leaves axially through the ends, so the radial heat is less than VI. Using VI overstates Q and hence k; the error grows as L shrinks."],
    ["Why must lagging be kept dry?", "Water fills the pores and is about 25 times more conductive than air, so wet insulation loses much of its value."],
    ["Why are two thermocouples used at each radius?", "End losses and imperfect lagging make the temperature vary slightly along the pipe. Averaging the pair reduces that error."],
    ["What is the thermal resistance of a cylindrical layer?", "R = ln(r<sub>o</sub>/r<sub>i</sub>)/(2πkL)."],
    ["Why is the pipe long compared to its diameter?", "So that heat flow is purely radial over the measuring section. Axial end losses then become negligible."],
    ["Does adding lagging always reduce heat loss?", "Not always. For thin pipes and wires there is a critical radius r<sub>c</sub> = k/h, and below it extra insulation increases the heat loss (see Exp 5)."]
  ]
});
