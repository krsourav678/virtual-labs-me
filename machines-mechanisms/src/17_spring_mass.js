VLab.lab({
  id: "spring-mass-vibration", no: "17", title: "Free Vibration of a Spring–Mass System", unit: "Unit 6 · Vibrations", std: true,
  blurb: "Load a helical spring, measure its stiffness from static deflection, then time oscillations and find the natural frequency and the spring's effective mass.",
  aim: "To determine the <b>stiffness</b> of a helical spring and verify the <b>natural frequency</b> of an undamped spring–mass system, including the effect of the spring's own mass.",
  theory: `<div class="eq">Static: k = mg/δ &nbsp;&nbsp; Dynamic: T = 2π√[(m + m<sub>s</sub>/3)/k], &nbsp; f<sub>n</sub> = 1/T</div>
  <p>where m<sub>s</sub> is the spring's own mass (a third of it acts as though it moved with the load). Plotting T² against m gives a straight line: slope 4π²/k, intercept 4π²(m<sub>s</sub>/3)/k.</p>
  <p><b>Choices:</b> two identical springs in series halve the stiffness (1/k<sub>eq</sub> = 1/k₁ + 1/k₂); in parallel they double it. The frequency changes by √2 either way. With the disc in an oil pot the oscillation dies out within a few cycles — count fewer cycles and note that the damped period is slightly longer than the undamped one.</p>`,
  procedure: ["Hang masses on the spring in steps and record the static deflection for each. Plot load vs deflection to find k.", "For each mass, pull it down slightly and release. Time 20 oscillations.", "Plot T² against m. Find k from the slope and the effective spring mass from the intercept.", "Compare the two values of k."],
  hidden: r => ({ k: r.range(900, 1400), ms: r.range(0.18, 0.3) }),
  params: [{ id: "m", label: "Hanging mass", unit: "kg", min: 0.5, max: 5, step: 0.5, value: 2, reset: true },
    { id: "sp", label: "Spring arrangement", type: "seg", options: [["1", "Single spring"], ["s", "Two in series"], ["p", "Two in parallel"]], value: "1", reset: true },
    { id: "dp", label: "Damping", type: "seg", options: [["a", "Air only"], ["o", "Disc in oil pot"]], value: "a", reset: true }],
  speeds: [0.5, 1], speed: 1,
  reset(S) { S.t = 0; S.x = 0.012; S.v = 0; S.hist = []; S.n = 0; S.prev = 0; },
  keq(S) { return S.h.k * ({ 1: 1, s: 0.5, p: 2 })[S.p.sp]; }, mse(S) { return S.h.ms * ({ 1: 1, s: 2, p: 2 })[S.p.sp]; },
  compute(S) { if (S.x === undefined) this.reset(S); const k = this.keq(S), me = +S.p.m + this.mse(S) / 3; S.res = { k, d: S.p.m * 9.81 / k, T: 2 * Math.PI * Math.sqrt(me / k), fn: 1 / (2 * Math.PI) * Math.sqrt(me > 0 ? k / me : 0) }; },
  step(S, dt) { const k = this.keq(S), me = +S.p.m + this.mse(S) / 3, c = S.p.dp === "o" ? 4 : 0.02, n = Math.ceil(dt / 0.002), hh = dt / n; for (let i = 0; i < n; i++) { const a = (-k * S.x - c * S.v) / me; S.v += a * hh; const old = S.x; S.x += S.v * hh; if (old < 0 && S.x >= 0) S.n++; S.t += hh; } S.hist.push([S.t, S.x * 1000]); if (S.hist.length > 400) S.hist.shift(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, top = 14, rest = h * 0.45 + S.res.d * 900, y = rest + S.x * 1500;
    D.box(ctx, cx - 60, top - 6, 120, 8, "#334155"); D.spring(ctx, cx, top, cx, y, 12, 12); const bh = 18 + S.p.m * 6; D.box(ctx, cx - 26, y, 52, bh, "#64748b", "#111"); D.text(ctx, S.p.m + " kg", cx, y + bh / 2, { align: "center", size: 11, color: "#fff" });
    for (let i = 0; i <= 10; i++) { const yy = h * 0.3 + i * (h * 0.6) / 10; ctx.strokeStyle = "#9ca3af"; ctx.beginPath(); ctx.moveTo(cx + 50, yy); ctx.lineTo(cx + 60, yy); ctx.stroke(); }
    const x = w * 0.6; D.text(ctx, "Stopwatch", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(2) + " s", x, 54, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "oscillations counted: " + S.n, x, 84, { size: 13 }); D.text(ctx, "static deflection scale: " + (S.res.d * 1000).toFixed(2) + " mm", x, 110, { size: 13 });
  },
  readouts: S => [["Mass", S.p.m, "kg"], ["Static deflection", (S.res.d * 1000).toFixed(2), "mm"], ["Time", S.t.toFixed(2), "s"], ["Oscillations", S.n]],
  plots: [{ id: "x", title: "Displacement vs time", make: S => ({ xlabel: "t (s)", ylabel: "x (mm)", series: [{ name: "x", pts: S.hist }] }) }, { id: "t2", title: "T² vs m (your readings)", make(S) { const pts = S.rows.filter(r => r[3] === S.p.sp).map(r => [r[0], (r[2] / 20) ** 2]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "m (kg)", ylabel: "T² (s²)", xlim: [-0.5, 5.5], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "fit", dash: true, pts: [[-0.5, f.c - 0.5 * f.m], [5.5, f.c + 5.5 * f.m]] } : null] }; } }],
  record: { cols: ["m (kg)", "δ (mm)", "t<sub>20</sub> (s)", "springs"], dp: [1, 2, 2, null], button: "Record (static + 20 osc.)", row: S => [+S.p.m, VLab.meas(S.res.d * 1000, .05, .1), VLab.meas(20 * S.res.T, .1, .3), S.p.sp] },
  checks: [{ label: "Equivalent stiffness k<sub>eq</sub> of the arrangement", unit: "N/m", answer: S => S.cfg.keq(S), tol: .03 }, { label: "Natural frequency with the current mass", unit: "Hz", answer: S => S.res.fn, tol: .03 }, { label: "Effective spring mass (from the T² intercept)", unit: "kg", answer: S => S.cfg.mse(S), tol: .35 }],
  viva: [["Why is one-third of the spring mass added?", "Spring coils move with velocities rising linearly from the fixed end; their kinetic energy equals that of m<sub>s</sub>/3 moving with the load."],
    ["Does amplitude affect the period?", "No, for a linear spring the period is independent of amplitude."],
    ["Relate natural frequency to static deflection.", "f<sub>n</sub> = (1/2π)√(g/δ)."],
    ["Why time 20 oscillations rather than one?", "It reduces the relative error from human reaction time."]]
});
