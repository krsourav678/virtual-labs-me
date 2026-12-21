VLab.lab({
  id: "flat-plate-boundary-layer", no: "18", title: "Boundary Layers over a Heated Flat Plate", unit: "Unit 5 · Forced convection",
  blurb: "Velocity and thermal boundary layers grow along a plate. Effect of Pr, transition, local and average h.",
  aim: "To visualise the growth of the <b>velocity and thermal boundary layers</b> on a flat plate, to see the effect of Prandtl number and laminar-to-turbulent transition, and to calculate local and average heat transfer coefficients.",
  theory: `<div class="eq">Re<sub>x</sub> = U<sub>∞</sub>x/ν &nbsp;&nbsp; transition at Re<sub>x,c</sub> ≈ 5×10⁵</div>
  <div class="eq">Laminar: δ = 5x/√Re<sub>x</sub>, &nbsp; δ<sub>t</sub> ≈ δ Pr<sup>−1/3</sup>, &nbsp; Nu<sub>x</sub> = 0.332 Re<sub>x</sub><sup>1/2</sup> Pr<sup>1/3</sup>, &nbsp; Nu̅<sub>L</sub> = 0.664 Re<sub>L</sub><sup>1/2</sup> Pr<sup>1/3</sup></div>
  <div class="eq">Turbulent: δ = 0.37x Re<sub>x</sub><sup>−1/5</sup> (measured from a virtual origin so δ is continuous at transition), &nbsp; Nu<sub>x</sub> = 0.0296 Re<sub>x</sub><sup>4/5</sup> Pr<sup>1/3</sup></div>
  <div class="eq">Mixed (laminar then turbulent): Nu̅<sub>L</sub> = (0.037 Re<sub>L</sub><sup>4/5</sup> − 871) Pr<sup>1/3</sup></div>
  <p class="note">Properties are taken at the film temperature (T<sub>s</sub> + T<sub>∞</sub>)/2. Oil (Pr ≫ 1) has a thermal layer far thinner than its velocity layer. Liquid metals (Pr ≪ 1) are the reverse.</p>`,
  procedure: ["Choose the fluid and speed. Watch where transition occurs.", "Move the probe along the plate and record δ, δ<sub>t</sub> and h<sub>x</sub>.", "Plot h<sub>x</sub> against x: it falls as x<sup>−1/2</sup>, then jumps at transition.", "Compute the average h and the total heat loss from the plate."],
  params: [
    { id: "fl", label: "Fluid", type: "select", options: [["air", "Air"], ["water", "Water"], ["oil", "Light oil (Pr≈600)"], ["metal", "Liquid sodium (Pr≈0.005)"]], value: "air" },
    { id: "U", label: "Free-stream velocity U∞", unit: "m/s", min: 0.05, max: 40, step: 0.05, value: 8 },
    { id: "L", label: "Plate length L", unit: "m", min: 0.1, max: 3, step: 0.05, value: 1.5 },
    { id: "xp", label: "Probe position x/L", min: 0.02, max: 1, step: 0.01, value: 0.4 },
    { id: "Ts", label: "Plate temperature T<sub>s</sub>", unit: "°C", min: 30, max: 150, step: 1, value: 80 },
    { id: "Tinf", label: "Fluid T∞", unit: "°C", min: 5, max: 60, step: 1, value: 25 },
    { id: "mag", label: "Vertical exaggeration", min: 1, max: 200, step: 1, value: 20 }],
  speeds: [0.25, 1, 4], speed: 1, timeLabel: false,
  props(S) { const Tf = VLab.K((S.p.Ts + S.p.Tinf) / 2); if (S.p.fl === "air") return VLab.air(Tf); if (S.p.fl === "water") return VLab.water(Tf); if (S.p.fl === "oil") return { nu: 6e-5, k: 0.14, Pr: 600 }; return { nu: 3e-7, k: 70, Pr: 0.005 }; },
  local(S, x) { const a = this.props(S), Re = S.p.U * x / a.nu, lam = Re < 5e5; let d; if (lam) d = 5 * x / Math.sqrt(Re); else { const xc = 5e5 * a.nu / S.p.U, dl = 5 * xc / Math.sqrt(5e5), K = 0.37 * Math.pow(S.p.U / a.nu, -0.2), xe = Math.pow(dl / K, 1 / 0.8); d = K * Math.pow(x - xc + xe, 0.8); } const dt = lam ? d * Math.pow(a.Pr, -1 / 3) : d * (a.Pr < 0.1 ? Math.pow(a.Pr, -1 / 3) : 1); const Nu = lam ? 0.332 * Math.sqrt(Re) * Math.cbrt(a.Pr) : 0.0296 * Re ** 0.8 * Math.cbrt(a.Pr); return { Re, d, dt: Math.min(dt, a.Pr < 0.1 ? 3 * x : 1e9), h: Nu * a.k / x, lam }; },
  compute(S) {
    const a = this.props(S), L = S.p.L, ReL = S.p.U * L / a.nu; let Nu = ReL <= 5e5 ? 0.664 * Math.sqrt(ReL) * Math.cbrt(a.Pr) : (0.037 * ReL ** 0.8 - 871) * Math.cbrt(a.Pr);
    const hbar = Nu * a.k / L; S.res = { a, ReL, hbar, Q: hbar * L * (S.p.Ts - S.p.Tinf), xc: 5e5 * a.nu / S.p.U, loc: this.local(S, S.p.xp * L) };
    if (!S.parts) { S.parts = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random() })); }
  },
  step(S, dt) { S.t += dt; S.parts.forEach(p => { const x = Math.max(1e-4, p.x * S.p.L), l = this.local(S, x), Hm = this.ymax(S); const yp = p.y * Hm; const eta = yp / l.d; const u = eta >= 1 ? 1 : (l.lam ? 1.5 * eta - .5 * eta ** 3 : Math.pow(eta, 1 / 7)); p.x += u * dt * 0.25; if (p.x > 1) { p.x = 0; p.y = Math.random(); } }); },
  ymax(S) { return S._Hm || 0.05; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 30, x1 = w - 20, yb = h - 40, L = S.p.L, sy = (x1 - x0) / L * S.p.mag, Hm = (yb - 20) / sy; S._Hm = Hm;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 16, w, h); ctx.clip();
    const X = x => x0 + (x1 - x0) * x / L, Y = y => yb - y * sy;
    ctx.fillStyle = "#fff7ed"; ctx.beginPath(); ctx.moveTo(x0, yb); for (let i = 1; i <= 120; i++) { const x = L * i / 120; ctx.lineTo(X(x), Y(this.local(S, x).dt)); } ctx.lineTo(x1, yb); ctx.fill();
    ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i <= 120; i++) { const x = L * i / 120; i === 1 ? ctx.moveTo(X(x), Y(this.local(S, x).d)) : ctx.lineTo(X(x), Y(this.local(S, x).d)); } ctx.stroke();
    ctx.strokeStyle = "#dc2626"; ctx.setLineDash([6, 4]); ctx.beginPath(); for (let i = 1; i <= 120; i++) { const x = L * i / 120; i === 1 ? ctx.moveTo(X(x), Y(this.local(S, x).dt)) : ctx.lineTo(X(x), Y(this.local(S, x).dt)); } ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
    ctx.fillStyle = "rgba(30,64,175,.45)"; (S.parts || []).forEach(p => { ctx.fillRect(X(p.x * L), Y(p.y * Hm), 2.5, 2.5); });
    ctx.restore(); D.box(ctx, x0, yb, x1 - x0, 10, VLab.heatT(S.p.Ts, 0, 150), "#374151");
    if (S.res.xc < L) { ctx.strokeStyle = "#7c3aed"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(S.res.xc), yb); ctx.lineTo(X(S.res.xc), 18); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "transition", X(S.res.xc) + 4, 26, { size: 11, color: "#7c3aed" }); }
    const xp = S.p.xp * L, l = S.res.loc; ctx.strokeStyle = "#111"; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const yy = Math.min(Hm, l.d * 1.3) * i / 20, eta = yy / l.d, u = eta >= 1 ? 1 : (l.lam ? 1.5 * eta - .5 * eta ** 3 : Math.pow(eta, 1 / 7)); if (i % 4 === 0) D.arrow(ctx, X(xp), Y(yy), X(xp) + 50 * u + 0.1, Y(yy), "#111", 1.2, 5); }
    D.text(ctx, "δ (velocity) — blue      δt (thermal) — red dashed      vertical scale × " + S.p.mag, x0, 10, { size: 10.5, color: "#374151" });
    D.text(ctx, "x = 0", x0, yb + 22, { size: 10.5 }); D.text(ctx, "x = L = " + L + " m", x1, yb + 22, { align: "right", size: 10.5 });
  },
  readouts: S => [["Re<sub>x</sub> at probe", VLab.fmt(S.res.loc.Re, 3)], ["Regime at probe", S.res.loc.lam ? "laminar" : "turbulent"], ["δ at probe", (S.res.loc.d * 1000).toFixed(2), "mm"], ["δ<sub>t</sub> at probe", (S.res.loc.dt * 1000).toFixed(2), "mm"], ["h<sub>x</sub> at probe", S.res.loc.h.toFixed(1), "W/m²K"], ["Re<sub>L</sub>", VLab.fmt(S.res.ReL, 3)], ["Average h̄", S.res.hbar.toFixed(1), "W/m²K"], ["Q per m width", S.res.Q.toFixed(0), "W/m"], ["Pr", VLab.fmt(S.res.a.Pr, 3)]],
  plots: [{ id: "h", title: "Local heat transfer coefficient", make(S) { const xs = VLab.linspace(S.p.L / 200, S.p.L, 200); return { xlabel: "x (m)", ylabel: "h_x (W/m²K)", series: [{ name: "h_x", pts: xs.map(x => [x, S.cfg.local(S, x).h]) }, { name: "your readings", type: "scatter", pts: S.rows.map(r => [r[0], r[3]]) }], hlines: [{ y: S.res.hbar, label: "h̄" }] }; } },
    { id: "d", title: "Boundary-layer thickness", make(S) { const xs = VLab.linspace(S.p.L / 200, S.p.L, 200); return { xlabel: "x (m)", ylabel: "mm", series: [{ name: "δ", pts: xs.map(x => [x, S.cfg.local(S, x).d * 1000]) }, { name: "δt", dash: true, pts: xs.map(x => [x, S.cfg.local(S, x).dt * 1000]) }] }; } }],
  record: { cols: ["x (m)", "δ (mm)", "δ<sub>t</sub> (mm)", "h<sub>x</sub> (W/m²K)"], dp: [3, 3, 3, 2], row: S => [S.p.xp * S.p.L, S.res.loc.d * 1000, S.res.loc.dt * 1000, S.res.loc.h] },
  checks: [{ label: "Velocity BL thickness δ at the probe", unit: "mm", answer: S => S.res.loc.d * 1000, tol: .04 },
    { label: "Average h̄ over the plate", unit: "W/m²K", answer: S => S.res.hbar, tol: .05 },
    { label: "Heat loss per metre width", unit: "W/m", answer: S => S.res.Q, tol: .05 }],
  viva: [["Why is the local h infinite at the leading edge?", "The boundary layer has zero thickness there, so the conduction path is zero (h ∝ x<sup>−1/2</sup>)."],
    ["Why does h jump at transition?", "Turbulent eddies carry heat across the layer far faster than molecular conduction does."],
    ["What does Pr tell you about the two boundary layers?", "Pr = ν/α. If Pr &gt; 1, momentum diffuses faster than heat, so δ &gt; δ<sub>t</sub>."],
    ["Why is h̄ for a laminar plate twice the local h at x = L?", "With h ∝ x<sup>−1/2</sup>, the average (1/L)∫h dx = 2h<sub>L</sub>."]]
});
