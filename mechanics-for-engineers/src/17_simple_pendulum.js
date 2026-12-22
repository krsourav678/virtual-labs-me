VLab.lab({
  id: "simple-pendulum", no: "17", title: "Simple Pendulum: Measuring g and the Large-Amplitude Correction", unit: "Unit 7 · Kinetics of rigid bodies", std: true,
  blurb: "Time a pendulum for several lengths and find g from the slope of T² against L. Then swing it wide and see the period grow beyond the small-angle formula.",
  aim: "To determine the <b>acceleration due to gravity</b> with a simple pendulum, and to study the effect of <b>amplitude</b> on its period.",
  theory: `<div class="eq">Small amplitude: T₀ = 2π√(L/g) &nbsp; ⇒ &nbsp; T² = (4π²/g)·L</div>
  <div class="eq">Finite amplitude θ₀: T ≈ T₀ [1 + θ₀²/16 + 11θ₀⁴/3072 + …]</div>
  <p>L is measured from the point of suspension to the centre of the bob (radius 10 mm). The simulation integrates the full nonlinear equation θ'' = −(g/L) sin θ, so the amplitude effect is real, not added.</p>
  <p><b>Choices:</b> g varies with latitude (Earth's rotation and its equatorial bulge): about 9.780 m/s² at the equator, 9.786 at Warangal and 9.832 at the poles. A careful pendulum experiment can detect this difference. A large, light bob is not a point mass: it behaves as a compound pendulum, T = 2π√(L(1 + 2r²/5L²)/g), and air drag damps it faster — use a small, dense bob.</p>`,
  procedure: ["Set L = 0.5 m and an amplitude of 5°. Time 20 oscillations.", "Repeat for L = 0.3 … 1.2 m. Plot T² against L and find g from the slope.", "At L = 1 m, increase the amplitude to 30°, 60° and 90°. Compare T with T₀ and the series correction."],
  hidden: r => ({ g: r.range(9.78, 9.83) }),
  params: [{ id: "L", label: "Length L (to bob centre)", unit: "m", min: 0.2, max: 1.5, step: 0.05, value: 0.8, reset: true }, { id: "a0", label: "Amplitude θ₀", unit: "°", min: 2, max: 120, step: 1, value: 5, reset: true },
    { id: "loc", label: "Location", type: "seg", options: [["eq", "Equator"], ["wgl", "Warangal (18° N)"], ["del", "Delhi (29° N)"], ["pole", "North Pole"]], value: "wgl", reset: true },
    { id: "bob", label: "Bob", type: "seg", options: [["s", "Small steel ball (r = 10 mm)"], ["l", "Large wooden ball (r = 40 mm)"]], value: "s", reset: true }],
  speeds: [0.5, 1, 3], speed: 1,
  reset(S) { S.t = 0; S.th = S.p.a0 * Math.PI / 180; S.w = 0; S.n = 0; S.prev = 0; },
  gl(S) { return ({ eq: 9.7803, wgl: 9.7864, del: 9.7932, pole: 9.8322 })[S.p.loc] + (S.h.g - 9.805) * 0.02; },
  kf(S) { const r = S.p.bob === "l" ? 0.04 : 0.01; return 1 + 0.4 * r * r / (S.p.L * S.p.L); },
  period(S, a0) { const L = S.p.L * this.kf(S), g = this.gl(S); let th = a0, w = 0, t = 0, dt = 1e-4; while (th > 0 || t === 0) { w -= g / L * Math.sin(th) * dt; th += w * dt; t += dt; if (t > 20) break; } return 4 * t; },
  compute(S) { if (S.th === undefined) this.reset(S); const T0 = 2 * Math.PI * Math.sqrt(S.p.L * this.kf(S) / this.gl(S)), a = S.p.a0 * Math.PI / 180; S.res = { T0, T: this.period(S, a), Ts: T0 * (1 + a * a / 16 + 11 * a ** 4 / 3072) }; },
  step(S, dt) { const n = Math.ceil(dt / 0.0005), hh = dt / n; for (let i = 0; i < n; i++) { const a = -this.gl(S) / (S.p.L * this.kf(S)) * Math.sin(S.th) - (S.p.bob === "l" ? 0.02 : 0.002) * S.w; S.w += a * hh; const o = S.th; S.th += S.w * hh; if (o < 0 && S.th >= 0) S.n++; S.t += hh; } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, top = 16, sc = (h - 50) / 1.6, L = S.p.L * sc, bx = cx + L * Math.sin(S.th), by = top + L * Math.cos(S.th);
    D.box(ctx, cx - 50, 6, 100, 10, "#334155"); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = "#b45309"; ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill(); ctx.strokeStyle = "#111"; ctx.stroke();
    ctx.strokeStyle = "#cbd5e1"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top + L + 20); ctx.stroke(); ctx.setLineDash([]);
    const x = w * 0.6; D.text(ctx, "Stopwatch", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(2) + " s", x, 54, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "oscillations: " + S.n, x, 84, { size: 13 }); D.text(ctx, "θ = " + (S.th * 180 / Math.PI).toFixed(1) + "°", x, 108, { size: 12 });
  },
  readouts: S => [["L", S.p.L, "m"], ["Amplitude", S.p.a0, "°"], ["Time", S.t.toFixed(2), "s"], ["Oscillations", S.n]],
  plots: [{ id: "t2", title: "T² vs L (your small-amplitude readings)", make(S) { const pts = S.rows.filter(r => r[1] <= 10).map(r => [r[0], (r[2] / 20) ** 2]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "L (m)", ylabel: "T² (s²)", xlim: [0, 1.6], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "g = 4π²/slope = " + (4 * Math.PI ** 2 / f.m).toFixed(3), dash: true, pts: [[0, f.c], [1.6, f.c + 1.6 * f.m]] } : null] }; } },
    { id: "a", title: "T/T₀ vs amplitude", make(S) { const as = VLab.linspace(1, 120, 40); return { xlabel: "θ₀ (°)", ylabel: "T/T₀", series: [{ name: "exact (numerical)", pts: as.map(a => [a, S.cfg.period(S, a * Math.PI / 180) / (2 * Math.PI * Math.sqrt(S.p.L / S.h.g))]) }, { name: "series (2 terms)", dash: true, pts: as.map(a => { const r = a * Math.PI / 180; return [a, 1 + r * r / 16 + 11 * r ** 4 / 3072]; }) }] }; } }],
  record: { cols: ["L (m)", "θ₀ (°)", "t<sub>20</sub> (s)", "place/bob"], dp: [2, 0, 2, null], button: "Record (time 20 osc.)", row: S => [S.p.L, S.p.a0, VLab.meas(20 * S.res.T, .1, .2), S.p.loc + "/" + S.p.bob] },
  checks: [{ label: "Local g at this location (from your T² vs L slope)", unit: "m/s²", answer: S => S.cfg.gl(S), tol: .01 }, { label: "Period at the current length and amplitude", unit: "s", answer: S => S.res.T, tol: .01 }, { label: "Percentage increase in period over T₀ at this amplitude", unit: "%", answer: S => 100 * (S.res.T / S.res.T0 - 1), tol: .3, abs: true }],
  viva: [["Why must the amplitude be small to use T = 2π√(L/g)?", "The derivation assumes sin θ ≈ θ; beyond about 10° the period grows noticeably."],
    ["Does the bob's mass affect the period?", "No, for a simple pendulum (mass cancels in the equation of motion)."],
    ["Why plot T² against L instead of calculating g from one reading?", "The slope averages several readings and removes the error in measuring L to the bob centre."],
    ["Why does g vary slightly with location?", "Earth's rotation, shape (oblateness) and local altitude and geology."]]
});
