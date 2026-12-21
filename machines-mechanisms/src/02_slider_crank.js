VLab.lab({
  id: "slider-crank-kinematics", no: "2", title: "Slider-Crank Mechanism: Displacement, Velocity and Acceleration", unit: "Unit 1 · Linkages and kinematic analysis",
  blurb: "The engine mechanism. Piston displacement, velocity and acceleration over a revolution, exact versus the approximate (n = l/r) formulas.",
  aim: "To analyse the <b>kinematics of a slider-crank mechanism</b>: the piston displacement, velocity and acceleration as functions of crank angle, and to compare the exact results with the approximate formulas.",
  theory: `<p>Crank radius r, connecting rod l, n = l/r, crank speed ω (constant). Crank angle θ is measured from inner dead centre (IDC).</p>
  <div class="eq">x = r(1 − cos θ) + l − √(l² − r² sin² θ) &nbsp; (distance from IDC)</div>
  <div class="eq">Approximate: v ≈ ωr(sin θ + sin 2θ/(2n)), &nbsp; a ≈ ω²r(cos θ + cos 2θ/n)</div>
  <div class="eq">Connecting rod angular velocity ω<sub>c</sub> = ω cos θ/√(n² − sin² θ)</div>
  <p>The exact values come from differentiating x(θ) numerically. The approximations neglect terms of order 1/n³ and get worse as n falls.</p>`,
  procedure: ["Set r = 60 mm, n = 4, N = 1200 rpm.", "Record x, v, a at θ = 0, 30, 60 … 180°.", "Compare the exact and approximate accelerations. Repeat with n = 2.5.", "Find the crank angle of maximum piston velocity."],
  params: [{ id: "r", label: "Crank radius r", unit: "mm", min: 20, max: 120, step: 1, value: 60 }, { id: "n", label: "Rod/crank ratio n = l/r", min: 2, max: 8, step: 0.1, value: 4 },
    { id: "N", label: "Crank speed", unit: "rpm", min: 100, max: 4000, step: 50, value: 1200 }, { id: "th", label: "Crank angle θ (from IDC)", unit: "°", min: 0, max: 360, step: 1, value: 45 }],
  speeds: [10, 40, 120], speed: 40, timeLabel: false,
  step(S, dt) { S.set("th", Math.round((S.p.th + dt * 6) % 360)); },
  kin(S, deg) { const r = S.p.r / 1000, l = r * S.p.n, w = 2 * Math.PI * S.p.N / 60, X = t => r * (1 - Math.cos(t)) + l - Math.sqrt(l * l - (r * Math.sin(t)) ** 2), t = deg * Math.PI / 180, h = 1e-4;
    const x = X(t), v = (X(t + h) - X(t - h)) / (2 * h) * w, a = (X(t + h) - 2 * x + X(t - h)) / (h * h) * w * w, n = S.p.n;
    return { x, v, a, va: w * r * (Math.sin(t) + Math.sin(2 * t) / (2 * n)), aa: w * w * r * (Math.cos(t) + Math.cos(2 * t) / n), wc: w * Math.cos(t) / Math.sqrt(n * n - Math.sin(t) ** 2) }; },
  compute(S) { S.res = this.kin(S, S.p.th); let vm = 0, tm = 0; for (let t = 0; t <= 180; t += 0.1) { const k = this.kin(S, t); if (k.v > vm) { vm = k.v; tm = t; } } S.res.vmax = vm; S.res.tvmax = tm; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.p.r, l = r * S.p.n, sc = Math.min((w - 80) / (2 * r + l + 40), (h - 60) / (2.4 * r)), ox = 40 + r * sc, oy = h * 0.5, t = S.p.th * Math.PI / 180;
    const Bx = ox - r * sc * Math.cos(t), By = oy - r * sc * Math.sin(t), px = Bx + Math.sqrt((l * sc) ** 2 - (By - oy) ** 2);
    D.box(ctx, ox + (l - r) * sc - 26, oy - 22, (2 * r) * sc + 52 + 26, 44, "#f1f5f9", "#94a3b8"); D.box(ctx, px - 4, oy - 18, 40, 36, "#64748b", "#111");
    D.link(ctx, ox, oy, Bx, By, "#dc2626"); D.link(ctx, Bx, By, px, oy, "#2563eb", 6); D.ground(ctx, ox, oy); D.pin(ctx, Bx, By); D.pin(ctx, px, oy);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(ox, oy, r * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const k = S.res; D.arrow(ctx, px + 16, oy - 30, px + 16 + Math.max(-60, Math.min(60, k.v * 6)), oy - 30, "#15803d", 2); D.text(ctx, "v " + k.v.toFixed(2) + " m/s", px + 16, oy - 44, { size: 11, color: "#15803d", align: "center" });
    D.text(ctx, "IDC", ox + (l - r) * sc, oy + 36, { size: 10.5, align: "center" }); D.text(ctx, "ODC", ox + (l + r) * sc, oy + 36, { size: 10.5, align: "center" });
  },
  readouts: S => [["x from IDC", (S.res.x * 1000).toFixed(2), "mm"], ["Piston velocity v", S.res.v.toFixed(3), "m/s"], ["Piston acceleration a", S.res.a.toFixed(1), "m/s²"], ["Approx. a", S.res.aa.toFixed(1), "m/s²"], ["Rod ω<sub>c</sub>", S.res.wc.toFixed(2), "rad/s"]],
  plots: [{ id: "v", title: "Piston velocity and acceleration vs θ", make(S) { const ts = VLab.linspace(0, 360, 181), K = ts.map(t => S.cfg.kin(S, t)), am = Math.max(...K.map(k => Math.abs(k.a))), vm = Math.max(...K.map(k => Math.abs(k.v))); return { xlabel: "θ (°)", ylabel: "normalised", xlim: [0, 360], series: [{ name: "v/v_max", pts: ts.map((t, i) => [t, K[i].v / vm]) }, { name: "a/a_max (exact)", pts: ts.map((t, i) => [t, K[i].a / am]) }, { name: "a (approx)", dash: true, pts: ts.map((t, i) => [t, K[i].aa / am]) }], vlines: [{ x: S.p.th, label: "now" }] }; } }],
  record: { cols: ["θ (°)", "x (mm)", "v (m/s)", "a (m/s²)"], dp: [0, 2, 3, 1], row: S => [S.p.th, S.res.x * 1000, S.res.v, S.res.a] },
  checks: [{ label: "Piston velocity at the current θ", unit: "m/s", answer: S => S.res.v, tol: .02 }, { label: "Piston acceleration at the current θ (exact or approximate)", unit: "m/s²", answer: S => S.res.a, tol: .03 }, { label: "Crank angle of maximum piston velocity (0–180°)", unit: "°", answer: S => S.res.tvmax, tol: 1.5, abs: true }],
  viva: [["Why is the piston acceleration at IDC larger than at ODC?", "The obliquity term cos 2θ/n adds at θ = 0 and subtracts at θ = 180°."],
    ["Why isn't the maximum piston velocity at θ = 90°?", "The connecting rod's obliquity shifts it to slightly before 90°."],
    ["What happens to piston motion as n → ∞?", "It becomes simple harmonic motion."],
    ["Why does piston acceleration matter?", "It sets the inertia forces that load bearings and cause engine vibration."]]
});
