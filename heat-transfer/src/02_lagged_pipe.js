VLab.lab({
  id: "lagged-pipe", no: "2", title: "Thermal Conductivity of Lagging Materials (Lagged Pipe)", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Radial conduction through two insulation layers on a heated pipe. Find k of asbestos-magnesia and sawdust.",
  aim: "To determine the thermal conductivity of two lagging materials, <b>asbestos magnesia</b> and <b>sawdust</b>, applied as concentric layers on a heated pipe, and to verify the logarithmic temperature profile in a cylinder.",
  theory: `<p>An electric heater runs along the axis of a 0.5 m long pipe. The pipe is lagged with asbestos magnesia (r₁ = 20 → r₂ = 40 mm) and then sawdust (r₂ → r₃ = 60 mm). Thermocouples are fixed in pairs at each radius. In steady radial conduction Q is the same at every radius, but the area 2πrL grows, so the temperature profile is <b>logarithmic</b>, not linear.</p>
  <div class="eq">Q = V·I = 2πkL (T<sub>i</sub> − T<sub>o</sub>) / ln(r<sub>o</sub>/r<sub>i</sub>)</div>
  <div class="eq">k = Q·ln(r<sub>o</sub>/r<sub>i</sub>) / [2πL (T<sub>i</sub> − T<sub>o</sub>)] &nbsp;&nbsp; R<sub>cyl</sub> = ln(r<sub>o</sub>/r<sub>i</sub>)/(2πkL)</div>
  <p class="note">Plot T against ln r. Each layer becomes a straight line, and its slope is −Q/(2πkL).</p>`,
  procedure: ["Load your apparatus, set the heater voltage and press Start (×60).", "Wait until the six thermocouples are steady.",
    "Record V, I and T1…T6. Average each pair: T(r₁) = (T1+T2)/2, and so on.", "Repeat at another voltage.",
    "Calculate k of asbestos magnesia and sawdust from your last reading."],
  hidden: r => ({ kA: r.range(0.14, 0.2), kS: r.range(0.06, 0.09), h: r.range(8, 12), Rh: r.range(90, 110), e: [0, 1, 2, 3, 4, 5].map(() => r.range(-0.012, 0.012)) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 120, step: 1, value: 70 }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.L = 0.5; S.r = [0.02, 0.04, 0.06]; S.Ta = 27; },
  reset(S) { S.t = 0; S.T = [S.Ta, S.Ta, S.Ta]; S.hist = []; },
  compute(S) {
    const h = S.h, L = S.L, [r1, r2, r3] = S.r, I = S.p.V / h.Rh, Q = S.p.V * I;
    const RA = Math.log(r2 / r1) / (2 * Math.PI * h.kA * L), RS = Math.log(r3 / r2) / (2 * Math.PI * h.kS * L), Rc = 1 / (h.h * 2 * Math.PI * r3 * L);
    const T3 = S.Ta + Q * Rc, T2 = T3 + Q * RS, T1 = T2 + Q * RA;
    S.res = { I, Q, RA, RS, Rc, Tss: [T1, T2, T3] };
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
      D.text(ctx, "Q = " + S.res.Q.toFixed(1) + " W", x0, 14, { size: 12, bold: true });
    }
    D.colorbar(ctx, w - 130, h - 24, 120, 8, lo, hi);
  },
  readouts(S) { const t = this.tcs(S); return [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(2), "A"]].concat(t.map((T, i) => ["T" + (i + 1) + " (r=" + [20, 20, 40, 40, 60, 60][i] + " mm)", T.toFixed(1), "°C"])); },
  plots: [
    { id: "tt", title: "Readings vs time", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: ["r₁", "r₂", "r₃"].map((n, i) => ({ name: "T at " + n, pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })) }) },
    { id: "tr", title: "T vs ln(r): straight lines per layer", make: S => ({ xlabel: "ln(r / mm)", ylabel: "T (°C)", series: [{ name: "profile", pts: VLab.linspace(20, 60, 40).map(r => [Math.log(r), r <= 40 ? S.T[0] + (S.T[1] - S.T[0]) * Math.log(r / 20) / Math.log(2) : S.T[1] + (S.T[2] - S.T[1]) * Math.log(r / 40) / Math.log(1.5)]) }, { name: "thermocouples", type: "scatter", pts: [20, 40, 60].map((r, i) => [Math.log(r), S.T[i]]) }] }) }
  ],
  record: { cols: ["V (V)", "I (A)", "T1", "T2", "T3", "T4", "T5", "T6"], dp: [0, 2, 1, 1, 1, 1, 1, 1], note: "All temperatures in °C. The check uses your last row.",
    row(S) { return [VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .004, .01), ...S.cfg.tcs(S).map(T => VLab.meas(T, .15, .1))]; } },
  checks: [
    { label: "Heat input Q", unit: "W", answer: S => S.rows.length ? S.rows.at(-1)[0] * S.rows.at(-1)[1] : NaN, tol: .04 },
    { label: "k of asbestos magnesia", unit: "W/m·K", answer: S => S.h.kA, tol: .08 },
    { label: "k of sawdust", unit: "W/m·K", answer: S => S.h.kS, tol: .08 }
  ],
  checkNote: "k values are checked against the <b>true</b> properties of your specimen, so they only pass if you recorded at steady state and averaged each thermocouple pair.",
  viva: [
    ["Why is the profile in a cylinder logarithmic and not linear?", "Q is constant, but the conduction area 2πrL grows with r, so dT/dr must fall as 1/r. Integrating gives T ∝ ln r."],
    ["Why are two thermocouples used at each radius?", "End losses and imperfect lagging make the temperature vary slightly along the pipe. Averaging the pair reduces that error."],
    ["What is the thermal resistance of a cylindrical layer?", "R = ln(r<sub>o</sub>/r<sub>i</sub>)/(2πkL)."],
    ["Why is the pipe long compared to its diameter?", "So that heat flow is purely radial over the measuring section. Axial end losses then become negligible."],
    ["Does adding lagging always reduce heat loss?", "Not always. For thin pipes and wires there is a critical radius r<sub>c</sub> = k/h, and below it extra insulation increases the heat loss (see Exp 5)."]
  ]
});
