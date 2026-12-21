VLab.lab({
  id: "lvdt-calibration", no: "10", title: "Calibration of an LVDT Displacement Transducer", unit: "Unit 6 · Transducers and calibration", std: true,
  blurb: "Move the core with a micrometer head and read the demodulated output. Find the sensitivity, the linear range, the non-linearity and the null offset.",
  aim: "To calibrate a <b>linear variable differential transformer</b> (LVDT) and determine its <b>sensitivity</b>, <b>linear range</b> and <b>percentage non-linearity</b>.",
  theory: `<p>The primary coil is excited with AC. The two secondaries are connected in opposition, so the output is zero (except a small residual) when the core is central, and grows with core displacement with a phase that shows the direction. A phase-sensitive demodulator gives a DC output of signed magnitude.</p>
  <div class="eq">Sensitivity = slope of output vs displacement (mV/mm) in the linear range</div>
  <div class="eq">% non-linearity = max deviation from the best-fit straight line / full-scale output × 100</div>`,
  procedure: ["Centre the core for minimum output (null). Note the residual voltage.", "Move the core in 1 mm steps from −20 to +20 mm with the micrometer head. Record the output.", "Plot output vs displacement and fit a line over the linear range.", "Find the sensitivity, the linear range for ±1% non-linearity and the null offset."],
  hidden: r => ({ S: r.range(45, 60), r0: r.range(2, 6), z: r.range(-0.3, 0.3) }),
  params: [{ id: "x", label: "Core displacement (micrometer)", unit: "mm", min: -20, max: 20, step: 0.05, value: 0 }],
  out(S, x) { const xx = x - S.h.z, Lr = 12, v = S.h.S * Lr * Math.tanh(xx / Lr) * (1 + 0.02 * (xx / Lr) ** 2); return Math.sign(v) * Math.sqrt(v * v + S.h.r0 * S.h.r0) * (Math.abs(xx) < 1e-9 ? 1 : 1); },
  compute(S) { const xs = VLab.linspace(-5, 5, 41), f = VLab.linfit(xs, xs.map(x => this.out(S, x))); let lin = 0; for (let x = 0; x <= 20; x += 0.1) { const dev = Math.max(Math.abs(this.out(S, x) - (f.m * x + f.c)), Math.abs(this.out(S, -x) - (f.m * -x + f.c))); if (dev / (f.m * x || 1) > 0.01 && x > 1) { lin = x; break; } lin = x; } S.res = { V: this.out(S, S.p.x), sens: f.m, lin }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, cy = h / 2, sc = 5; D.box(ctx, cx - 110, cy - 40, 220, 80, "#f1f5f9", "#475569");
    [[-1, "S1"], [0, "P"], [1, "S2"]].forEach(([k, l]) => { D.box(ctx, cx + k * 72 - 32, cy - 34, 64, 68, k ? "#fde68a" : "#fecaca", "#92400e"); D.text(ctx, l, cx + k * 72, cy - 42, { align: "center", size: 11, bold: true }); });
    D.box(ctx, cx - 60 + S.p.x * sc, cy - 10, 120, 20, "#475569", "#111"); D.link(ctx, cx + 60 + S.p.x * sc, cy, cx + 160 + S.p.x * sc, cy, "#111", 3);
    D.text(ctx, "DVM: " + S.res.V.toFixed(1) + " mV", w * 0.7, 40, { size: 18, bold: true, color: "#c2410c" }); D.text(ctx, "core at " + S.p.x.toFixed(1) + " mm", w * 0.7, 70, { size: 13 });
  },
  canvasH: 200,
  readouts: S => [["Displacement", S.p.x, "mm"], ["Output", S.res.V.toFixed(1), "mV"]],
  plots: [{ id: "c", title: "Calibration curve (your readings)", make(S) { const pts = S.rows.map(r => [r[0], r[1]]); return { xlabel: "displacement (mm)", ylabel: "output (mV)", series: [{ name: "readings", type: "scatter", pts }] }; } }],
  record: { cols: ["x (mm)", "output (mV)"], dp: [1, 1], row: S => [S.p.x, VLab.meas(S.res.V, .3, .5)] },
  checks: [{ label: "Sensitivity in the linear range", unit: "mV/mm", answer: S => S.res.sens, tol: .03 }, { label: "Residual (null) voltage", unit: "mV", answer: S => S.h.r0, tol: .3 }, { label: "Linear range (±, for 1% non-linearity)", unit: "mm", answer: S => S.res.lin, tol: .2 }],
  viva: [["Why doesn't the output fall exactly to zero at the null?", "Harmonics in the excitation and stray capacitive coupling leave a residual voltage."],
    ["How does the LVDT show direction?", "The phase of the output flips by 180° as the core passes the null; a phase-sensitive demodulator converts this to a sign."],
    ["Why is the LVDT frictionless and long-lived?", "The core doesn't touch the coils, so there is no wear."],
    ["What limits its frequency response?", "The excitation frequency: it should be about ten times the highest displacement frequency."]]
});
