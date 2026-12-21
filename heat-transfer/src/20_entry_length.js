VLab.lab({
  id: "entry-length", no: "20", title: "Laminar Pipe Flow: Hydrodynamic and Thermal Entry Lengths", unit: "Unit 5 · Forced convection",
  blurb: "Watch a flat velocity profile turn parabolic, and see Nu fall from high entrance values to 3.66 or 4.36.",
  aim: "To visualise the development of velocity and temperature profiles in <b>laminar pipe flow</b>, to estimate the entry lengths, and to see how the local Nusselt number approaches its fully developed value.",
  theory: `<div class="eq">Re<sub>D</sub> = U<sub>m</sub>D/ν (laminar below about 2300) &nbsp;&nbsp; L<sub>h</sub> ≈ 0.05 Re D &nbsp;&nbsp; L<sub>t</sub> ≈ 0.05 Re Pr D</div>
  <div class="eq">Graetz variable: x* = x / (D·Re·Pr) &nbsp;&nbsp; Fully developed: Nu = 3.66 (constant T<sub>s</sub>), 4.36 (constant q″)</div>
  <p>Near the entrance the thermal boundary layer is thin, so h is large. Local Nu (thermally developing, Shah approximations):</p>
  <div class="eq">Constant T<sub>s</sub>: Nu<sub>x</sub> = 1.077x*<sup>−1/3</sup> − 0.7 (x* ≤ 0.01); &nbsp; 3.657 + 6.874(10³x*)<sup>−0.488</sup>e<sup>−57.2x*</sup> (x* &gt; 0.01)</div>
  <div class="eq">Constant q″: Nu<sub>x</sub> = 1.302x*<sup>−1/3</sup> − 0.5 (x* ≤ 0.00133); &nbsp; 4.364 + 8.68(10³x*)<sup>−0.506</sup>e<sup>−41x*</sup></div>
  <p class="note">For oils, Pr is in the hundreds, so L<sub>t</sub> is hundreds of times L<sub>h</sub>. The whole of a practical heat exchanger tube may sit inside the thermal entry region.</p>`,
  procedure: ["Choose the fluid, diameter and velocity. Keep Re below 2300.", "Move the probe along the pipe and watch the velocity profile change.", "Record Nu<sub>x</sub> at several positions for both wall conditions.", "Compare the measured L<sub>h</sub> (where the centreline velocity reaches 99% of 2U<sub>m</sub>) with 0.05 Re D."],
  params: [
    { id: "fl", label: "Fluid", type: "select", options: [["air", "Air (Pr 0.7)"], ["water", "Water (Pr ≈ 5)"], ["oil", "Oil (Pr ≈ 600)"]], value: "water" },
    { id: "D", label: "Pipe diameter", unit: "mm", min: 2, max: 50, step: 1, value: 10 },
    { id: "U", label: "Mean velocity", unit: "m/s", min: 0.001, max: 2, step: 0.001, value: 0.08 },
    { id: "bc", label: "Wall condition", type: "seg", options: [["T", "Constant T_s"], ["q", "Constant q″"]], value: "T" },
    { id: "xp", label: "Probe position x", unit: "D", min: 0.5, max: 3000, step: 0.5, value: 20 }],
  props(S) { if (S.p.fl === "air") return VLab.air(300); if (S.p.fl === "water") return VLab.water(305); return { nu: 6e-5, k: 0.14, Pr: 600 }; },
  compute(S) { const a = this.props(S), D = S.p.D / 1000, Re = S.p.U * D / a.nu; S.res = { a, Re, Lh: 0.05 * Re, Lt: 0.05 * Re * a.Pr, xs: S.p.xp / (Re * a.Pr) }; S.res.Nu = this.Nu(S, S.p.xp); S.res.h = S.res.Nu * a.k / D; },
  Nu(S, xD) { const x = xD / (S.res.Re * S.res.a.Pr); if (S.p.bc === "T") return x <= 0.01 ? 1.077 * Math.cbrt(1 / x) - 0.7 : 3.657 + 6.874 * Math.pow(1e3 * x, -0.488) * Math.exp(-57.2 * x); return x <= 0.00133 ? 1.302 * Math.cbrt(1 / x) - 0.5 : 4.364 + 8.68 * Math.pow(1e3 * x, -0.506) * Math.exp(-41 * x); },
  nexp(S, xD) { const xp = xD / Math.max(S.res.Re, 1); return 2 + 60 * Math.exp(-xp / 0.012); }, // profile shape u = Uc(1 - r^n)
  uprof(S, xD, r) { const n = this.nexp(S, xD); return (n + 2) / n * (1 - Math.pow(Math.abs(r), n)); },
  tprof(S, xD, r) { const xs = xD / (S.res.Re * S.res.a.Pr), n = 2 + 80 * Math.exp(-xs / 0.015); return (1 - Math.pow(Math.abs(r), n)) * Math.exp(-3.66 * 4 * xs) ; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 20, x1 = w - 20, cy = h / 2 + 10, R = Math.min(60, h / 2 - 40), Lview = Math.max(S.p.xp * 1.3, Math.min(S.res.Lh * 1.3, 3000)), sx = (x1 - x0) / Lview;
    const g = ctx.createLinearGradient(0, 0, 0, 1); ctx.fillStyle = "#eef6ff"; ctx.fillRect(x0, cy - R, x1 - x0, 2 * R);
    // thermal colour band (wall hot)
    const n = 80; for (let i = 0; i < n; i++) { const xD = Lview * i / n; for (let j = 0; j < 12; j++) { const r = 1 - j / 12; const th = this.tprof(S, xD + 1e-3, r); ctx.fillStyle = `rgba(220,38,38,${(1 - th) * 0.55})`; ctx.fillRect(x0 + (x1 - x0) * i / n, cy - R * r, (x1 - x0) / n + 1, R / 12 + 1); ctx.fillRect(x0 + (x1 - x0) * i / n, cy + R * r - R / 12, (x1 - x0) / n + 1, R / 12 + 1); } }
    ctx.strokeStyle = "#374151"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, cy - R); ctx.lineTo(x1, cy - R); ctx.moveTo(x0, cy + R); ctx.lineTo(x1, cy + R); ctx.stroke(); ctx.lineWidth = 1;
    const stations = [0.02, 0.2, 0.45, 0.75].map(f => f * Lview).concat([S.p.xp]);
    stations.forEach((xD, k) => { const X = x0 + xD * sx; ctx.strokeStyle = k === 4 ? "#c2410c" : "#1d4ed8"; ctx.beginPath(); for (let j = -20; j <= 20; j++) { const r = j / 20, u = this.uprof(S, xD + 1e-6, r); const px = X + u * 22, py = cy - r * R; j === -20 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.moveTo(X, cy - R); ctx.lineTo(X, cy + R); ctx.stroke(); });
    if (S.res.Lh < Lview) { const X = x0 + S.res.Lh * sx; ctx.setLineDash([5, 4]); ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(X, cy - R - 16); ctx.lineTo(X, cy + R + 6); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "L_h", X + 3, cy - R - 12, { size: 11, color: "#1d4ed8" }); }
    if (S.res.Lt < Lview) { const X = x0 + S.res.Lt * sx; ctx.setLineDash([5, 4]); ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(X, cy - R - 16); ctx.lineTo(X, cy + R + 6); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, "L_t", X + 3, cy + R + 14, { size: 11, color: "#dc2626" }); }
    D.text(ctx, "Re = " + S.res.Re.toFixed(0) + (S.res.Re > 2300 ? "  ⚠ above 2300: flow would be turbulent" : "  laminar"), x0, 14, { size: 12, bold: true, color: S.res.Re > 2300 ? "#b91c1c" : "#111" });
    D.text(ctx, "view: 0 to " + Lview.toFixed(0) + " D    blue: velocity profiles · orange: probe · red shading: heated fluid", x0, h - 8, { size: 10.5, color: "#6b7280" });
  },
  readouts: S => [["Re", S.res.Re.toFixed(0)], ["Pr", VLab.fmt(S.res.a.Pr, 3)], ["L<sub>h</sub>/D", S.res.Lh.toFixed(1)], ["L<sub>t</sub>/D", VLab.fmt(S.res.Lt, 4)], ["x* at probe", VLab.fmt(S.res.xs, 3)], ["Nu<sub>x</sub> at probe", S.res.Nu.toFixed(3)], ["h<sub>x</sub> at probe", S.res.h.toFixed(1), "W/m²K"], ["u<sub>centre</sub>/U<sub>m</sub>", S.cfg.uprof(S, S.p.xp, 0).toFixed(3)]],
  plots: [{ id: "nu", title: "Local Nusselt number along the pipe", make(S) { const xs = VLab.logspace(0.5, Math.max(10, S.res.Lt * 3), 150); return { xlabel: "x/D", ylabel: "Nu_x", logx: true, series: [{ name: S.p.bc === "T" ? "constant T_s" : "constant q″", pts: xs.map(x => [x, S.cfg.Nu(S, x)]) }, { name: "readings", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.bc).map(r => [r[2], r[3]]) }], hlines: [{ y: S.p.bc === "T" ? 3.66 : 4.36, label: S.p.bc === "T" ? "3.66" : "4.36" }], vlines: [{ x: S.res.Lt, label: "L_t" }] }; } },
    { id: "u", title: "Velocity profile at the probe", make: S => ({ xlabel: "u/U_m", ylabel: "r/R", xlim: [0, 2.1], series: [{ name: "probe", pts: VLab.linspace(-1, 1, 41).map(r => [S.cfg.uprof(S, S.p.xp, r), r]) }, { name: "fully developed", dash: true, pts: VLab.linspace(-1, 1, 41).map(r => [2 * (1 - r * r), r]) }] }) }],
  record: { cols: ["wall", "Re", "x/D", "Nu<sub>x</sub>"], dp: [null, 0, 1, 3], row: S => [S.p.bc, S.res.Re, S.p.xp, S.res.Nu] },
  checks: [{ label: "Hydrodynamic entry length L<sub>h</sub>", unit: "m", answer: S => S.res.Lh * S.p.D / 1000, tol: .04 },
    { label: "Thermal entry length L<sub>t</sub>", unit: "m", answer: S => S.res.Lt * S.p.D / 1000, tol: .04 },
    { label: "Local h at the probe", unit: "W/m²K", answer: S => S.res.h, tol: .05 }],
  viva: [["Why is Nu higher for constant flux than for constant wall temperature?", "The temperature profile shapes differ. Uniform flux gives a fuller profile with a steeper wall gradient relative to T<sub>s</sub> − T<sub>m</sub> (4.36 against 3.66)."],
    ["Why does the centreline velocity rise in the entrance?", "The growing boundary layers slow the fluid near the wall. By continuity the core must speed up, until it reaches 2U<sub>m</sub> (parabolic)."],
    ["What is the Graetz number?", "Gz = (D/x)·Re·Pr, the inverse of x*. Large Gz means the flow is thermally developing."],
    ["Why might an oil cooler never reach fully developed Nu?", "With Pr ≈ 600 and Re ≈ 1000, L<sub>t</sub> ≈ 30 000 D, far longer than any real tube."]]
});
