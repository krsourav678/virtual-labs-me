VLab.lab({
  id: "creep-test", no: "9", title: "Creep Test: Stages, Minimum Creep Rate and Larson–Miller", unit: "Unit 5 · Mechanical behaviour",
  blurb: "Hold a lead (or steel) specimen under constant load at temperature and record its extension. Find the minimum creep rate, the stress exponent and the activation energy.",
  aim: "To obtain <b>creep curves</b> at different stresses and temperatures, determine the <b>minimum (steady-state) creep rate</b>, and evaluate the <b>stress exponent</b> n and <b>activation energy</b> Q.",
  theory: `<p>Under constant load at high homologous temperature (T &gt; 0.4T<sub>m</sub>), strain grows with time: primary (decelerating), secondary (steady) and tertiary (accelerating) creep, ending in rupture.</p>
  <div class="eq">Steady-state creep rate: ε̇<sub>s</sub> = Aσⁿ exp(−Q/RT)</div>
  <div class="eq">Larson–Miller parameter: LMP = T(C + log₁₀ t<sub>r</sub>), C ≈ 20 (T in K, t<sub>r</sub> in hours)</div>
  <p>Lead creeps at room temperature (T<sub>m</sub> = 600 K, so 300 K is 0.5T<sub>m</sub>), which makes it ideal for a teaching rig.</p>`,
  procedure: ["Set the stress and temperature. Start loading and record the strain at regular time intervals.", "Plot strain against time. Find the slope of the steady stage.", "Repeat at three stresses (same T): plot log ε̇ vs log σ; the slope is n.", "Repeat at three temperatures (same σ): plot ln ε̇ vs 1/T; the slope is −Q/R."],
  hidden: r => ({ n: r.range(4.5, 5.5), Q: r.range(100e3, 115e3) }),
  params: [{ id: "s", label: "Stress σ", unit: "MPa", min: 4, max: 12, step: 0.5, value: 8, reset: true }, { id: "T", label: "Temperature", unit: "°C", min: 20, max: 120, step: 5, value: 40, reset: true }],
  speeds: [600, 3600, 36000], speed: 3600,
  reset(S) { S.t = 0; S.e = 0; S.hist = [[0, 0]]; S.broken = false; },
  rate(S) { const T = S.p.T + 273.15; return 2e-3 * Math.pow(S.p.s / 8, S.h.n) * Math.exp(-S.h.Q / 8.314 * (1 / T - 1 / 313.15)) / 3600; },
  compute(S) { if (S.e === undefined) this.reset(S); const r = this.rate(S); S.res = { r, rh: r * 3600, tr: 0.25 / r / 3600 }; },
  step(S, dt) { if (S.broken) return; const r = S.res.r, e0 = 0.02 * Math.pow(S.p.s / 8, 1.2), tau = 0.01 / r; S.t += dt; const prim = e0 * (1 - Math.exp(-S.t / tau)), sec = r * S.t, ter = sec > 0.12 ? 0.3 * (sec - 0.12) ** 2 / 0.05 * 10 : 0; S.e = prim + sec + ter; if (S.e > 0.35) { S.broken = true; S.stop && S.stop(); } if (S.hist.length < 2000 && (S.t - S.hist.at(-1)[0]) > dt * 0.9) S.hist.push([S.t / 3600, S.e]); },
  draw(ctx, w, h, S) { const D = VLab.draw, cx = w * 0.3, y0 = 20, L = h * 0.5 * (1 + S.e); D.box(ctx, cx - 60, 8, 120, 12, "#334155"); D.box(ctx, cx - 8, y0, 16, L, "#94a3b8", "#475569"); D.box(ctx, cx - 30, y0 + L, 60, 40, "#334155"); D.text(ctx, "load", cx, y0 + L + 20, { align: "center", size: 11, color: "#fff" }); if (S.broken) D.text(ctx, "RUPTURE", cx, y0 + L / 2, { align: "center", size: 14, bold: true, color: "#b91c1c" });
    D.text(ctx, "elapsed " + (S.t / 3600).toFixed(2) + " h", w * 0.6, 40, { size: 14, bold: true }); D.text(ctx, "strain " + (S.e * 100).toFixed(3) + " %", w * 0.6, 68, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, "lead specimen, " + S.p.T + " °C, " + S.p.s + " MPa", w * 0.6, 94, { size: 12 }); },
  canvasH: 220,
  readouts: S => [["Time", (S.t / 3600).toFixed(2), "h"], ["Strain", (S.e * 100).toFixed(3), "%"]],
  plots: [{ id: "c", title: "Creep curve", make: S => ({ xlabel: "t (h)", ylabel: "strain", series: [{ name: "ε", pts: S.hist }] }) }],
  record: { cols: ["σ (MPa)", "T (°C)", "t (h)", "strain"], dp: [1, 0, 3, 5], row: S => [S.p.s, S.p.T, S.t / 3600, VLab.meas(S.e, .00005, .00002)] },
  checks: [{ label: "Minimum creep rate at the current σ and T", unit: "1/h", answer: S => S.res.rh, tol: .08 }, { label: "Stress exponent n", unit: "", answer: S => S.h.n, tol: .06 }, { label: "Activation energy Q", unit: "kJ/mol", answer: S => S.h.Q / 1000, tol: .06 }],
  viva: [["Why does creep matter in turbines and boilers?", "Parts are held at high stress and temperature for years; slow creep strain can cause failure or loss of clearance."],
    ["What controls the steady stage?", "A balance between strain hardening and recovery (dislocation climb)."],
    ["Why are single-crystal turbine blades used?", "No grain boundaries means no grain-boundary sliding or cavitation, greatly improving creep resistance."],
    ["What is the Larson–Miller parameter for?", "Extrapolating short, hot tests to long service lives at lower temperature."]]
});
