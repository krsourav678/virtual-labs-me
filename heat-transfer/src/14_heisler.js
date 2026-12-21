VLab.lab({
  id: "heisler", no: "14", title: "Transient Conduction in Slab, Cylinder and Sphere (Heisler Charts)", unit: "Unit 4 · Transient conduction",
  blurb: "Exact series solutions animated: watch profiles develop, compare the one-term approximation and read Heisler-style charts.",
  aim: "To study one-dimensional transient conduction with surface convection in a plane wall, a long cylinder and a sphere, and to use the <b>one-term approximation</b> (Heisler charts) to predict centre temperatures.",
  theory: `<p>For a body suddenly exposed to a fluid at T<sub>∞</sub>, the solution depends only on Bi = hL/k and Fo = αt/L², where L is the half-thickness or the radius.</p>
  <div class="eq">θ*(r*,Fo) = Σ C<sub>n</sub> exp(−ζ<sub>n</sub>² Fo) · f(ζ<sub>n</sub> r*)</div>
  <div class="eq">Slab: ζ tan ζ = Bi, f = cos(ζx*) &nbsp;&nbsp; Cylinder: ζJ₁(ζ)/J₀(ζ) = Bi, f = J₀(ζr*) &nbsp;&nbsp; Sphere: 1 − ζcot ζ = Bi, f = sin(ζr*)/(ζr*)</div>
  <div class="eq">One-term (Fo &gt; 0.2): θ₀* ≈ C₁ exp(−ζ₁² Fo) &nbsp;&nbsp; Q/Q₀ = 1 − (θ₀*) · {sin ζ₁/ζ₁ (slab), 2J₁(ζ₁)/ζ₁ (cyl), 3[sin ζ₁ − ζ₁cos ζ₁]/ζ₁³ (sph)}</div>
  <p class="note">This is the same physics as the Heisler and Gröber charts in your data book. Here the curves are computed exactly, so you can check how good the one-term approximation is at small Fo.</p>`,
  procedure: ["Choose the geometry, material, size, h and temperatures.", "Press Start and watch the temperature profile flatten.", "Record the centre and surface temperatures at several times.",
    "For one reading, calculate Bi and Fo, then predict T<sub>centre</sub> with the one-term formula (or a Heisler chart) and compare."],
  params: [
    { id: "geo", label: "Geometry", type: "seg", options: [["slab", "Plane wall"], ["cyl", "Long cylinder"], ["sphere", "Sphere"]], value: "cyl", reset: true },
    { id: "mat", label: "Material", type: "select", options: VLab.matOptions(["aluminium", "steel", "ss", "brick", "concrete", "glass", "wood"]).concat([["potato", "Potato / food (k=0.55)"]]), value: "steel", reset: true },
    { id: "L", label: "Half-thickness or radius L", unit: "mm", min: 2, max: 200, step: 1, value: 50, reset: true },
    { id: "h", label: "h", unit: "W/m²K", min: 5, max: 2000, step: 5, value: 300, reset: true },
    { id: "Ti", label: "Initial T", unit: "°C", min: 0, max: 600, step: 5, value: 500, reset: true },
    { id: "Tinf", label: "Fluid T∞", unit: "°C", min: 0, max: 600, step: 5, value: 30, reset: true }],
  speeds: [10, 60, 600], speed: 60,
  prop(S) { return S.p.mat === "potato" ? { k: .55, rho: 1050, cp: 3600 } : VLab.materials[S.p.mat]; },
  reset(S) { const m = this.prop(S), L = S.p.L / 1000; S.res = { m, L, alpha: m.k / (m.rho * m.cp), Bi: S.p.h * L / m.k }; S.eig = VLab.eigen(S.p.geo === "cyl" ? "cyl" : S.p.geo, S.res.Bi, S.p.geo === "cyl" ? 10 : 14); S.t = 0; S.hist = []; S.snaps = []; },
  compute(S) { if (!S.eig) this.reset(S); S.res.Fo = S.res.alpha * S.t / (S.res.L * S.res.L); },
  T(S, rs, t) { const Fo = S.res.alpha * (t ?? S.t) / (S.res.L * S.res.L); return S.p.Tinf + (S.p.Ti - S.p.Tinf) * VLab.theta(S.p.geo === "cyl" ? "cyl" : S.p.geo, S.eig, Fo, rs); },
  one(S, Fo) { const e = S.eig[0]; return e.C * Math.exp(-e.z * e.z * Fo); },
  Qfrac(S, Fo) { const z = S.eig[0].z, th = this.one(S, Fo); const g = S.p.geo === "slab" ? Math.sin(z) / z : S.p.geo === "cyl" ? 2 * VLab.besselJ(1, z) / z : 3 * (Math.sin(z) - z * Math.cos(z)) / (z * z * z); return 1 - th * g; },
  step(S, dt) { S.t += dt; const Fo = S.res.alpha * S.t / (S.res.L ** 2); if (!S.hist.length || S.t - S.hist.at(-1)[0] > S.res.L ** 2 / S.res.alpha / 200) S.hist.push([S.t, this.T(S, 0), this.T(S, 1)]); const marks = [0.05, 0.1, 0.2, 0.5, 1]; marks.forEach(m => { if (Fo >= m && !S.snaps.find(s => s.Fo === m)) S.snaps.push({ Fo: m, pts: VLab.linspace(0, 1, 30).map(r => [r, this.T(S, r)]) }); }); if (Fo > 2.5) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, lo = Math.min(S.p.Ti, S.p.Tinf), hi = Math.max(S.p.Ti, S.p.Tinf) + 1e-6, cy = h / 2;
    if (S.p.geo === "slab") { const x0 = w * .12, x1 = w * .5, n = 60; for (let i = 0; i < n; i++) { const xs = -1 + 2 * i / n; ctx.fillStyle = VLab.heatT(this.T(S, Math.abs(xs)), lo, hi); ctx.fillRect(x0 + (x1 - x0) * i / n, 30, (x1 - x0) / n + 1, h - 60); } ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, 30, x1 - x0, h - 60); D.arrow(ctx, x0 - 4, cy, x0 - 30, cy, "#2563eb"); D.arrow(ctx, x1 + 4, cy, x1 + 30, cy, "#2563eb"); }
    else { const cx = w * .3, R = Math.min(w * .2, h / 2 - 20); for (let i = 30; i >= 1; i--) { ctx.fillStyle = VLab.heatT(this.T(S, i / 30), lo, hi); ctx.beginPath(); ctx.arc(cx, cy, R * i / 30, 0, 7); ctx.fill(); } ctx.strokeStyle = "#374151"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; D.arrow(ctx, cx + (R + 4) * Math.cos(a), cy + (R + 4) * Math.sin(a), cx + (R + 24) * Math.cos(a), cy + (R + 24) * Math.sin(a), "#2563eb", 1.5, 6); } }
    const x = w * .6;
    D.text(ctx, "Bi = " + VLab.fmt(S.res.Bi, 3) + "   Fo = " + VLab.fmt(S.res.Fo, 3), x, 34, { size: 13, bold: true });
    D.text(ctx, "centre " + this.T(S, 0).toFixed(1) + " °C", x, 62, { size: 15, bold: true, color: "#c2410c" });
    D.text(ctx, "surface " + this.T(S, 1).toFixed(1) + " °C", x, 86, { size: 13 });
    D.text(ctx, "one-term centre " + (S.p.Tinf + (S.p.Ti - S.p.Tinf) * this.one(S, S.res.Fo)).toFixed(1) + " °C", x, 110, { size: 12, color: "#6b7280" });
    D.text(ctx, "heat removed Q/Q₀ = " + (S.res.Fo > 0 ? Math.min(1, Math.max(0, this.Qfrac(S, S.res.Fo))).toFixed(3) : "0"), x, 132, { size: 12, color: "#6b7280" });
    D.text(ctx, "ζ₁ = " + S.eig[0].z.toFixed(4) + ", C₁ = " + S.eig[0].C.toFixed(4), x, 154, { size: 12, color: "#6b7280" });
  },
  readouts: S => [["t", S.t.toFixed(0), "s"], ["Fo", VLab.fmt(S.res.Fo, 3)], ["Bi", VLab.fmt(S.res.Bi, 3)], ["α", VLab.fmt(S.res.alpha, 3), "m²/s"], ["T centre", S.cfg.T(S, 0).toFixed(1), "°C"], ["T surface", S.cfg.T(S, 1).toFixed(1), "°C"]],
  plots: [{ id: "p", title: "Temperature profiles (snapshots at Fo = 0.05, 0.1, 0.2, 0.5, 1)", make: S => ({ xlabel: "r/L (0 = centre)", ylabel: "T (°C)", legend: "right", series: S.snaps.map(s => ({ name: "Fo " + s.Fo, pts: s.pts, dash: true, width: 1.3 })).concat([{ name: "now", pts: VLab.linspace(0, 1, 40).map(r => [r, S.cfg.T(S, r)]), width: 3, color: "#c2410c" }]) }) },
    { id: "h", title: "Centre temperature vs Fo (Heisler-style, log scale)", make(S) { const Fs = VLab.linspace(0.01, Math.max(1, S.res.Fo * 1.1), 120); return { xlabel: "Fo", ylabel: "θ₀/θᵢ", logy: true, series: [{ name: "exact", pts: Fs.map(F => [F, VLab.theta(S.p.geo === "cyl" ? "cyl" : S.p.geo, S.eig, F, 0)]) }, { name: "one-term", dash: true, pts: Fs.map(F => [F, S.cfg.one(S, F)]) }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [S.res.alpha * r[0] / S.res.L ** 2, (r[1] - S.p.Tinf) / (S.p.Ti - S.p.Tinf)]) }], vlines: [{ x: 0.2, label: "Fo=0.2" }] }; } }],
  record: { cols: ["t (s)", "T<sub>centre</sub>", "T<sub>surface</sub>"], dp: [0, 1, 1], button: "Record now", row: S => [Math.round(S.t), VLab.meas(S.cfg.T(S, 0), .1, .1), VLab.meas(S.cfg.T(S, 1), .1, .1)] },
  checks: [{ label: "Biot number Bi = hL/k", unit: "", answer: S => S.res.Bi, tol: .02 },
    { label: "Fourier number at your last reading", unit: "", answer: S => S.rows.length ? S.res.alpha * S.rows.at(-1)[0] / S.res.L ** 2 : NaN, tol: .03 },
    { label: "Centre T at your last reading by the one-term formula", unit: "°C", answer: S => S.rows.length ? S.p.Tinf + (S.p.Ti - S.p.Tinf) * S.cfg.one(S, S.res.alpha * S.rows.at(-1)[0] / S.res.L ** 2) : NaN, tol: .02 }],
  viva: [["Why does a sphere cool faster than a cylinder of the same radius?", "It has a higher surface-to-volume ratio (3/R against 2/R), so it loses heat over relatively more area."],
    ["When is the one-term approximation acceptable?", "For Fo &gt; 0.2 the higher modes have decayed (exp(−ζ₂²Fo) is small), so the error is below about 2%."],
    ["What happens as Bi → ∞?", "The surface instantly reaches T<sub>∞</sub> and conduction inside controls everything; ζ₁ tends to π/2 (slab), 2.405 (cylinder) or π (sphere)."],
    ["Name an application of these charts.", "Quenching steel billets, cooking and chilling food, concrete curing, and heat-treatment times."]]
});
