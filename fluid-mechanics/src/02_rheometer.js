VLab.lab({
  id: "rotational-viscometer", no: "2", title: "Rotational Viscometer: Newtonian and Non-Newtonian Fluids", unit: "Unit 1 · Fluid properties",
  blurb: "A coaxial-cylinder viscometer: torque vs speed for oil, shear-thinning, shear-thickening and Bingham fluids.",
  aim: "To measure the shear stress–shear rate relation of different fluids in a <b>coaxial-cylinder (Couette) viscometer</b>, and to classify them as Newtonian, shear-thinning, shear-thickening or Bingham plastic.",
  theory: `<p>The inner cylinder (radius R = 20 mm, length L = 60 mm) rotates at N rpm. The fluid fills a narrow 1 mm gap h to the fixed outer cup. For a narrow gap the shear rate is uniform:</p>
  <div class="eq">γ̇ = ωR/h, &nbsp; ω = 2πN/60 &nbsp;&nbsp; τ = T / (2πR²L)</div>
  <div class="eq">Newtonian: τ = μγ̇ &nbsp;&nbsp; Power law: τ = Kγ̇<sup>n</sup> (n &lt; 1 shear-thinning, n &gt; 1 shear-thickening) &nbsp;&nbsp; Bingham: τ = τ<sub>y</sub> + μ<sub>p</sub>γ̇</div>
  <p class="note">On log–log axes a power-law fluid is a straight line with slope n. Ketchup, blood and paints are shear-thinning; cornflour in water is shear-thickening; toothpaste and drilling mud are Bingham plastics, which don't flow at all until τ exceeds τ<sub>y</sub>.</p>`,
  procedure: ["Choose a fluid. Vary the speed from 5 to 300 rpm and record the torque at each speed.", "Compute γ̇ and τ for each reading. Plot τ against γ̇ on linear and log–log axes.", "Identify the fluid type and find its constants (μ, or K and n, or τ<sub>y</sub> and μ<sub>p</sub>)."],
  hidden: r => ({ mu: r.range(0.2, 0.4), K: r.range(5, 15), n: r.range(0.3, 0.5), ty: r.range(80, 150), mp: r.range(0.5, 1.0), Kt: r.range(0.02, 0.06), nt: r.range(1.5, 1.8) }),
  params: [{ id: "fl", label: "Fluid", type: "select", options: [["oil", "Engine oil"], ["ketchup", "Tomato ketchup"], ["corn", "Cornflour–water"], ["paste", "Toothpaste"]], value: "oil" },
    { id: "N", label: "Rotor speed", unit: "rpm", min: 1, max: 300, step: 1, value: 60 }],
  speeds: [1], timeLabel: false,
  init(S) { S.R = 0.02; S.L = 0.06; S.gap = 0.001; },
  tau(S, g) { const H = S.h; switch (S.p.fl) { case "oil": return H.mu * g; case "ketchup": return H.K * g ** H.n; case "corn": return H.Kt * g ** H.nt; case "paste": return H.ty + H.mp * g; } },
  compute(S) { const w = 2 * Math.PI * S.p.N / 60, g = w * S.R / S.gap, t = this.tau(S, g); S.res = { w, g, t, T: t * 2 * Math.PI * S.R ** 2 * S.L, mua: t / g }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.28, cy = h / 2, Ro = Math.min(w * 0.22, h / 2 - 20), Ri = Ro * 0.72, ang = S.t * S.res.w * 0.3;
    ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(cx, cy, Ro + 8, 0, 7); ctx.fill();
    ctx.fillStyle = ({ oil: "#fde68a", ketchup: "#dc2626", corn: "#f5f5f4", paste: "#e0f2fe" })[S.p.fl]; ctx.beginPath(); ctx.arc(cx, cy, Ro, 0, 7); ctx.fill();
    ctx.fillStyle = "#64748b"; ctx.beginPath(); ctx.arc(cx, cy, Ri, 0, 7); ctx.fill();
    for (let k = 0; k < 6; k++) { const a = ang + k * Math.PI / 3; ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Ri * Math.cos(a), cy + Ri * Math.sin(a)); ctx.stroke(); } ctx.lineWidth = 1;
    for (let k = 0; k < 8; k++) { const a = -ang * 0.5 + k * Math.PI / 4; D.arrow(ctx, cx + (Ri + 4) * Math.cos(a), cy + (Ri + 4) * Math.sin(a), cx + (Ri + 4) * Math.cos(a) - 14 * Math.sin(a), cy + (Ri + 4) * Math.sin(a) + 14 * Math.cos(a), "rgba(17,24,39,.6)", 1.5, 5); }
    D.text(ctx, "gap exaggerated", cx, h - 8, { align: "center", size: 10.5, color: "#6b7280" });
    const x = w * 0.58; D.text(ctx, "Speed " + S.p.N + " rpm", x, 34, { size: 13, bold: true });
    D.text(ctx, "Torque", x, 62, { size: 12, color: "#6b7280" }); D.text(ctx, (S.res.T * 1000).toFixed(3) + " mN·m", x, 86, { size: 22, bold: true, color: "#c2410c" });
    // gap velocity profile
    const gx = x, gy = 120, gw = Math.min(160, w - x - 20), gh = 60; D.box(ctx, gx, gy, gw, gh, "#f8fafc", "#94a3b8");
    ctx.strokeStyle = "#1d4ed8"; ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx + gw, gy); ctx.stroke();
    D.text(ctx, "u across the gap (linear)", gx, gy + gh + 12, { size: 10.5, color: "#6b7280" });
  },
  readouts: S => [["Speed", S.p.N, "rpm"], ["Torque", (S.res.T * 1000).toFixed(3), "mN·m"]],
  plots: [{ id: "f", title: "Flow curve (your readings)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.fl).map(r => { const g = 2 * Math.PI * r[1] / 60 * S.R / S.gap, t = r[2] / 1000 / (2 * Math.PI * S.R ** 2 * S.L); return [g, t]; }); return { xlabel: "shear rate γ̇ (1/s)", ylabel: "shear stress τ (Pa)", series: [{ name: S.p.fl, type: "scatter", pts }], y0zero: true }; } },
    { id: "l", title: "log–log flow curve", make(S) { const pts = S.rows.filter(r => r[0] === S.p.fl).map(r => [2 * Math.PI * r[1] / 60 * S.R / S.gap, r[2] / 1000 / (2 * Math.PI * S.R ** 2 * S.L)]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => Math.log10(p[0])), pts.map(p => Math.log10(p[1]))) : null; return { xlabel: "γ̇ (1/s)", ylabel: "τ (Pa)", logx: true, logy: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "slope " + f.m.toFixed(3), dash: true, pts: pts.map(p => [p[0], Math.pow(10, f.c + f.m * Math.log10(p[0]))]) } : null] }; } }],
  record: { cols: ["fluid", "N (rpm)", "T (mN·m)"], dp: [null, 0, 4], row: S => [S.p.fl, S.p.N, VLab.meas(S.res.T * 1000, S.res.T * 1000 * 0.004, 0.0001)] },
  checks: [{ label: "Viscosity μ of the engine oil", unit: "Pa·s", answer: S => S.h.mu, tol: .05 },
    { label: "Flow behaviour index n of the ketchup", unit: "", answer: S => S.h.n, tol: .08 },
    { label: "Yield stress τ<sub>y</sub> of the toothpaste", unit: "Pa", answer: S => S.h.ty, tol: .08 }],
  checkNote: "Each check uses the true properties of your samples, so you'll need readings for each fluid.",
  viva: [["Why is the gap kept narrow?", "So the shear rate is nearly uniform across it and τ = T/(2πR²L) applies directly."],
    ["Why does ketchup flow more easily when shaken?", "It is shear-thinning: its apparent viscosity τ/γ̇ falls at high shear rates."],
    ["How does a Bingham plastic differ from a Newtonian fluid?", "It needs a finite yield stress before it flows; above τ<sub>y</sub> it behaves like a viscous fluid of viscosity μ<sub>p</sub>."],
    ["Give an engineering example of shear-thickening behaviour.", "Body-armour liquid fills, cornstarch suspensions, and some concentrated slurries that jam in pumps."]]
});
