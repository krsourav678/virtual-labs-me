VLab.lab({
  id: "airfoil-lift-drag", no: "19", title: "Lift and Drag on an Airfoil (NACA 2412)", unit: "Unit 6 · External flow",
  blurb: "Two-component balance in a wind tunnel. Lift curve, stall, drag polar and the best lift-to-drag ratio.",
  aim: "To measure <b>lift and drag</b> on a NACA 2412 wing section over a range of angles of attack, and to determine the lift-curve slope, stall angle, maximum C<sub>L</sub> and the maximum lift-to-drag ratio.",
  theory: `<p>The wing (chord c = 150 mm, span b = 300 mm) spans the tunnel wall to wall, so the flow is nearly two-dimensional. A two-component balance reads lift L and drag D.</p>
  <div class="eq">C<sub>L</sub> = L/(q c b), &nbsp; C<sub>D</sub> = D/(q c b), &nbsp; q = ½ρV²</div>
  <div class="eq">Thin-airfoil theory: C<sub>L</sub> = 2π(α − α<sub>L0</sub>) per radian ≈ 0.11 per degree; cambered airfoils have α<sub>L0</sub> &lt; 0</div>
  <p>Beyond the stall angle the flow separates from the upper surface: lift drops and drag rises sharply. The best glide or cruise condition is at the maximum of L/D.</p>
  <p><b>Choices:</b> deflecting a trailing-edge flap shifts the zero-lift angle to more negative values, raising C<sub>L</sub> at every α and the maximum C<sub>L</sub> (used for take-off and landing), at the cost of more drag and a slightly lower stall angle. A rough leading edge (dirt, insects or ice) trips the boundary layer: drag rises and the wing stalls several degrees earlier with a lower C<sub>L,max</sub> — the reason for de-icing.</p>`,
  procedure: ["Set the tunnel speed to 20 m/s.", "Vary α from −6° to 20° in 2° steps (1° near stall), recording L and D.", "Compute C<sub>L</sub> and C<sub>D</sub>. Plot C<sub>L</sub>–α and the drag polar C<sub>L</sub>–C<sub>D</sub>.", "Find the lift-curve slope, α<sub>L0</sub>, C<sub>L,max</sub>, the stall angle and (L/D)<sub>max</sub>."],
  hidden: r => ({ as: r.range(13, 16), a0: r.range(0.098, 0.106) }),
  params: [{ id: "a", label: "Angle of attack α", unit: "°", min: -6, max: 20, step: 0.5, value: 4 }, { id: "V", label: "Tunnel speed", unit: "m/s", min: 10, max: 30, step: 0.5, value: 20 },
    { id: "fl", label: "Trailing-edge flap", type: "seg", options: [["0", "0°"], ["15", "15°"], ["30", "30°"]], value: "0" },
    { id: "le", label: "Leading edge", type: "seg", options: [["c", "Clean"], ["r", "Rough (dirt / ice)"]], value: "c" }],
  init(S) { S.c = 0.15; S.b = 0.3; S.rho = 1.18; },
  stl(S) { return S.h.as - (+S.p.fl) / 15 * 1.2 - (S.p.le === "r" ? 3 : 0); },
  CL(S, a) { const aL0 = -2.1 - 0.45 * (+S.p.fl) * (1 - (+S.p.fl) / 90), k = S.h.a0 * (S.p.le === "r" ? 0.93 : 1), as = this.stl(S), clm = k * (as - aL0); if (a <= as) return k * (a - aL0) * (1 - 0.15 * Math.max(0, (a - as + 4) / 4) ** 2); return Math.max(0.6, clm * (1 - 0.18 * (a - as)) * 0.85 + 0.15 * clm * Math.exp(-(a - as))); },
  CD(S, a) { const cl = this.CL(S, a), as = this.stl(S); let cd = (0.0065 + 0.0075 * (cl - 0.2) ** 2 + 0.0004 * (+S.p.fl)) * (S.p.le === "r" ? 1.4 : 1); if (a > as) cd += 0.018 * (a - as) + 0.01; return cd; },
  compute(S) { const q = 0.5 * S.rho * S.p.V ** 2, cl = this.CL(S, S.p.a), cd = this.CD(S, S.p.a); S.res = { q, cl, cd, L: cl * q * S.c * S.b, Dr: cd * q * S.c * S.b, LD: cl / cd, stall: S.p.a > this.stl(S) }; },
  naca(x) { const m = 0.02, p = 0.4, t = 0.12, yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4), yc = x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x); return [yc + yt, yc - yt]; },
  step(S, dt) { S.t += dt; }, speeds: [1], timeLabel: false,
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.4, cy = h / 2, C = Math.min(w * 0.42, 260), a = -S.p.a * Math.PI / 180, r = S.res;
    for (let k = -6; k <= 6; k++) { const y0 = cy + k * 18; ctx.strokeStyle = "rgba(37,99,235,.3)"; ctx.beginPath(); ctx.moveTo(10, y0); for (let x = 10; x < w - 10; x += 6) { const dx = (x - cx) / C, bump = Math.exp(-((dx) ** 2) * 4) * (k < 0 ? -1 : 1) * 10 / (1 + Math.abs(k)) - (r.cl * 8 * Math.exp(-((dx) ** 2) * 3)) * (dx > -0.3 ? 1 : 0.3); const turb = r.stall && k <= 0 && k > -4 && dx > 0 ? Math.sin(x * 0.1 + S.t * 8) * 4 * (k + 4) / 4 : 0; ctx.lineTo(x, y0 + bump + turb); } ctx.stroke(); }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = "#475569"; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const x = (1 - Math.cos(Math.PI * i / 60)) / 2; ctx.lineTo((x - 0.25) * C, -this.naca(x)[0] * C); } for (let i = 60; i >= 0; i--) { const x = (1 - Math.cos(Math.PI * i / 60)) / 2; ctx.lineTo((x - 0.25) * C, -this.naca(x)[1] * C); } ctx.fill(); ctx.restore();
    D.arrow(ctx, cx, cy, cx, cy - VLab.clamp(r.L * 4, -90, 120), "#16a34a", 3, 10); D.arrow(ctx, cx, cy, cx + VLab.clamp(r.Dr * 40, 0, 120), cy, "#dc2626", 3, 10);
    D.text(ctx, "L", cx + 6, cy - VLab.clamp(r.L * 4, -90, 120), { size: 12, bold: true, color: "#16a34a" }); D.text(ctx, "D", cx + VLab.clamp(r.Dr * 40, 0, 120) + 6, cy + 10, { size: 12, bold: true, color: "#dc2626" });
    if (r.stall) D.text(ctx, "STALL: separated flow", cx, h - 14, { align: "center", size: 14, bold: true, color: "#b91c1c" });
    const x = w - 10; D.text(ctx, "balance: L = " + r.L.toFixed(2) + " N", x, 24, { align: "right", size: 13, bold: true }); D.text(ctx, "D = " + r.Dr.toFixed(3) + " N", x, 46, { align: "right", size: 13, bold: true });
  },
  readouts: S => [["α", S.p.a, "°"], ["Lift L", S.res.L.toFixed(2), "N"], ["Drag D", S.res.Dr.toFixed(3), "N"], ["q", S.res.q.toFixed(1), "Pa"], ["Re (chord)", VLab.fmt(S.p.V * 0.15 / 1.5e-5, 3)]],
  plots: [{ id: "cl", title: "Lift curve", make(S) { const as = VLab.linspace(-6, 20, 105); return { xlabel: "α (°)", ylabel: "C_L", series: [{ name: "your readings", type: "scatter", pts: S.rows.map(r => [r[0], r[2] / (0.5 * 1.18 * r[1] ** 2 * 0.045)]) }, { name: "thin-airfoil 2π", dash: true, color: "#9ca3af", pts: [[-6, 0.1097 * (-6 + 2.1)], [14, 0.1097 * 16.1]] }] }; } },
    { id: "p", title: "Drag polar", make: S => ({ xlabel: "C_D", ylabel: "C_L", series: [{ name: "your readings", type: "scatter", pts: S.rows.map(r => { const q = 0.5 * 1.18 * r[1] ** 2 * 0.045; return [r[3] / q, r[2] / q]; }) }] }) }],
  record: { cols: ["α (°)", "V (m/s)", "L (N)", "D (N)", "config"], dp: [1, 1, 3, 4, null], row: S => [S.p.a, S.p.V, VLab.meas(S.res.L, 0.01, 0.001), VLab.meas(S.res.Dr, 0.0015, 0.0001), "flap " + S.p.fl + (S.p.le === "r" ? ", rough" : "")] },
  checks: [{ label: "C<sub>L</sub> at your last reading", unit: "", answer: S => { const r = S.rows.at(-1); return r ? r[2] / (0.5 * 1.18 * r[1] ** 2 * 0.045) : NaN; }, tol: .03 },
    { label: "Lift-curve slope (per degree)", unit: "1/°", answer: S => S.h.a0 * (S.p.le === "r" ? 0.93 : 1), tol: .06 },
    { label: "Stall angle (current configuration)", unit: "°", answer: S => S.cfg.stl(S), tol: 1, abs: true },
    { label: "Maximum C<sub>L</sub> (current configuration)", unit: "", answer: S => { let m = 0; for (let a = -6; a <= 20; a += 0.1) m = Math.max(m, S.cfg.CL(S, a)); return m; }, tol: .06 },
    { label: "Maximum L/D", unit: "", answer: S => { let m = 0; for (let a = -4; a <= 20; a += 0.1) m = Math.max(m, S.cfg.CL(S, a) / S.cfg.CD(S, a)); return m; }, tol: .08 }],
  viva: [["Why does a cambered airfoil produce lift at zero angle of attack?", "Camber turns the flow downward even at α = 0, so α<sub>L0</sub> is negative (about −2° for a 2412)."],
    ["What causes stall?", "At high α the adverse pressure gradient on the upper surface makes the boundary layer separate. Circulation collapses and lift falls."],
    ["Why is the 3D wing lift slope lower than 2π?", "Wing-tip vortices induce a downwash that reduces the effective angle of attack. The finite span adds induced drag too."],
    ["Where does (L/D)<sub>max</sub> matter?", "It sets the best glide ratio of gliders and the maximum range of jet aircraft."]]
});
