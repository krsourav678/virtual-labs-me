VLab.lab({
  id: "damped-forced-vibration", no: "19", title: "Damped Free and Forced Vibration (Universal Vibration Apparatus)", unit: "Unit 6 · Vibrations", std: true,
  blurb: "A beam on a spring with an oil dashpot and an unbalanced-mass exciter. Logarithmic decrement from the decay trace, then the resonance curve and phase.",
  aim: "To determine the <b>damping ratio</b> of a single-degree-of-freedom system from its free-vibration decay (<b>logarithmic decrement</b>), and to obtain the <b>frequency response</b> (amplitude and phase) under harmonic excitation.",
  theory: `<p>Equivalent system: mass m = 8 kg, spring k, viscous damper c (adjustable by the dashpot hole).</p>
  <div class="eq">Free: x(t) = X e<sup>−ζω<sub>n</sub>t</sup> cos(ω<sub>d</sub>t), &nbsp; δ = ln(x<sub>n</sub>/x<sub>n+1</sub>) = 2πζ/√(1 − ζ²)</div>
  <div class="eq">Forced by rotating unbalance m₀e: X = (m₀e/m) r²/√[(1 − r²)² + (2ζr)²], &nbsp; tan ψ = 2ζr/(1 − r²), &nbsp; r = ω/ω<sub>n</sub></div>
  <p>Peak amplitude occurs at r = 1/√(1 − 2ζ²) for unbalance excitation; the phase passes 90° at r = 1.</p>`,
  procedure: ["Free test: set the damper, displace the beam and release. Read successive peak amplitudes on the trace.", "Find δ and ζ. Repeat for other damper settings.", "Forced test: run the exciter at a range of speeds. Record amplitude and phase once steady.", "Plot X vs frequency. Find the resonant frequency and estimate ζ from the half-power bandwidth."],
  hidden: r => ({ k: r.range(28000, 34000), c: [r.range(12, 18), r.range(45, 60), r.range(110, 140)] }),
  params: [{ id: "mode", label: "Test", type: "seg", options: [["free", "Free decay"], ["forced", "Forced (exciter)"]], value: "free", reset: true },
    { id: "dmp", label: "Damper setting", type: "seg", options: [["0", "Light"], ["1", "Medium"], ["2", "Heavy"]], value: "1", reset: true }, { id: "f", label: "Exciter frequency", unit: "Hz", min: 2, max: 20, step: 0.1, value: 8 }],
  speeds: [0.2, 0.5, 1], speed: 0.5,
  init(S) { S.m = 8; S.m0e = 0.002; },
  reset(S) { S.t = 0; S.x = S.p.mode === "free" ? 0.01 : 0; S.v = 0; S.hist = []; S.peaks = []; S.lastv = 0; },
  compute(S) { if (S.x === undefined) this.reset(S); const k = S.h.k, c = S.h.c[+S.p.dmp], wn = Math.sqrt(k / S.m), z = c / (2 * Math.sqrt(k * S.m)), r = 2 * Math.PI * S.p.f / wn, X = (S.m0e / S.m) * r * r / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2), psi = Math.atan2(2 * z * r, 1 - r * r);
    S.res = { wn, fn: wn / (2 * Math.PI), z, X, psi, dlt: 2 * Math.PI * z / Math.sqrt(1 - z * z), fpk: wn / (2 * Math.PI) / Math.sqrt(1 - 2 * z * z) }; },
  step(S, dt) { const k = S.h.k, c = S.h.c[+S.p.dmp], w = 2 * Math.PI * S.p.f, n = Math.ceil(dt / 0.0005), hh = dt / n; for (let i = 0; i < n; i++) { const F = S.p.mode === "forced" ? S.m0e * w * w * Math.cos(w * S.t) : 0, a = (F - k * S.x - c * S.v) / S.m; S.v += a * hh; S.x += S.v * hh; S.t += hh; if (S.lastv > 0 && S.v <= 0 && S.p.mode === "free") S.peaks.push([S.t, S.x]); S.lastv = S.v; } S.hist.push([S.t, S.x * 1000]); while (S.hist.length && S.hist[0][0] < S.t - 1.5) S.hist.shift(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, y = h * 0.5 + S.x * 3000, x0 = 30, x1 = w * 0.62, piv = [x0, h * 0.5];
    D.ground(ctx, x0, h * 0.5); D.link(ctx, x0, h * 0.5, x1, y, "#475569", 8); const sx = x0 + (x1 - x0) * 0.7, sy = h * 0.5 + S.x * 3000 * 0.7; D.spring(ctx, sx, sy, sx, 10, 8, 8); D.box(ctx, sx - 30, 4, 60, 6, "#334155");
    const dx = x0 + (x1 - x0) * 0.4, dy = h * 0.5 + S.x * 3000 * 0.4; D.box(ctx, dx - 12, dy + 10, 24, h * 0.3, "rgba(217,119,6,.35)", "#92400e"); D.link(ctx, dx, dy, dx, dy + h * 0.2, "#111", 3);
    if (S.p.mode === "forced") D.disc(ctx, x1, y, 18, 2 * Math.PI * S.p.f * S.t, "#fde68a"); else D.box(ctx, x1 - 15, y - 10, 30, 20, "#64748b", "#111");
    ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 1.5; ctx.beginPath(); const gx = w * 0.68, gw = w - gx - 10, A = Math.max(5, ...S.hist.map(p => Math.abs(p[1]))); S.hist.forEach((p, i) => { const X = gx + gw * (1 - (S.t - p[0]) / 1.5), Y = h / 2 - p[1] / A * (h * 0.4); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.lineWidth = 1; D.text(ctx, "recorder drum (±" + A.toFixed(1) + " mm)", gx, 14, { size: 11 });
  },
  readouts: S => [["Time", S.t.toFixed(2), "s"], ["Displacement", (S.x * 1000).toFixed(3), "mm"], S.p.mode === "forced" ? ["Steady amplitude (after ~3 s)", (S.res.X * 1000).toFixed(3), "mm"] : ["Last peak", S.peaks.length ? (S.peaks.at(-1)[1] * 1000).toFixed(3) : "–", "mm"], S.p.mode === "forced" ? ["Phase lag ψ", (S.res.psi * 180 / Math.PI).toFixed(1), "°"] : ["Peaks so far", S.peaks.length]],
  plots: [{ id: "fr", title: "Frequency response (your forced readings)", make: S => ({ xlabel: "f (Hz)", ylabel: "X (mm)", y0zero: true, series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === "forced" && r[1] === S.p.dmp).map(r => [r[2], r[3]]) }] }) }],
  record: { cols: ["test", "damper", "f (Hz) / peak #", "X (mm)", "ψ (°)"], dp: [null, null, 1, 3, 1], row: S => S.p.mode === "forced" ? (S.t < 3 ? null : [S.p.mode, S.p.dmp, S.p.f, VLab.meas(S.res.X * 1000, .01, .002), VLab.meas(S.res.psi * 180 / Math.PI, 1, 1)]) : (S.peaks.length ? [S.p.mode, S.p.dmp, S.peaks.length, VLab.meas(S.peaks.at(-1)[1] * 1000, .002, .002), "–"] : null), note: "Free: record each successive peak. Forced: wait until the amplitude is steady (t > 3 s)." },
  checks: [{ label: "Logarithmic decrement δ (current damper)", unit: "", answer: S => S.res.dlt, tol: .08 }, { label: "Damping ratio ζ", unit: "", answer: S => S.res.z, tol: .08 }, { label: "Undamped natural frequency", unit: "Hz", answer: S => S.res.fn, tol: .03 }, { label: "Frequency of peak forced amplitude", unit: "Hz", answer: S => S.res.fpk, tol: .03 }],
  viva: [["Why is the logarithmic decrement useful?", "It gives damping from a simple decay record without knowing m, k or c."],
    ["What happens to the phase at resonance?", "The response lags the excitation by 90°, whatever the damping."],
    ["Why does the response approach m₀e/m at high frequency?", "Above resonance the mass's inertia dominates, and the system's mass centre stays nearly still."],
    ["How does vibration isolation relate to this curve?", "Isolation needs r > √2, where transmissibility drops below 1."]]
});
