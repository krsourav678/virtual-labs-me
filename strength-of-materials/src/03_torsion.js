VLab.lab({
  id: "torsion-test", no: "3", title: "Torsion Test on a Mild Steel Rod", unit: "Unit 1 · Material testing", std: true,
  blurb: "Twist a solid rod to failure. Torque against angle of twist, the modulus of rigidity, shear stress at the limit of proportionality and the modulus of rupture.",
  aim: "To conduct a <b>torsion test</b> on a mild steel specimen and determine the <b>modulus of rigidity</b> G, the shear stress at the limit of proportionality, and the <b>modulus of rupture</b>.",
  theory: `<div class="eq">T/J = τ/r = Gθ/L, &nbsp; J = πd⁴/32</div>
  <p>Specimen d = 12 mm, gauge length L = 200 mm. In the elastic range the torque–twist graph is linear with slope GJ/L. Beyond yield the outer fibres become plastic; the fully plastic torque is 4/3 of the yield torque. The <b>modulus of rupture</b> is the nominal stress τ = T<sub>max</sub> r/J at failure (an overestimate of the true shear strength, since the stress isn't linear by then).</p>
  <p><b>Choices:</b> torque capacity grows as d³ while stiffness grows as d⁴ — doubling the diameter makes the shaft 16 times stiffer. A longer gauge length gives a larger, easier-to-read angle of twist for the same torque (θ ∝ L), but G and τ do not depend on size. Brass and aluminium have much lower G than steel (≈ 37 and 26 GPa).</p>`,
  procedure: ["Fit the specimen and set the troptometer to zero over the gauge length.", "Apply torque in small steps. Record torque and angle of twist in the elastic range.", "Continue to failure, recording torque against the twist in degrees and then turns.", "Plot T against θ and find G from the slope."],
  hidden: r => ({ G: r.range(76e3, 84e3), ty: r.range(140, 165), tu: r.range(300, 340) }),
  params: [{ id: "mat", label: "Material", type: "seg", options: [["ms", "Mild steel"], ["al", "Aluminium"], ["br", "Brass"]], value: "ms", reset: true },
    { id: "dd", label: "Specimen diameter", type: "seg", options: [["8", "8 mm"], ["10", "10 mm"], ["12", "12 mm"], ["16", "16 mm"]], value: "12", reset: true },
    { id: "LL", label: "Gauge length (troptometer)", type: "seg", options: [["100", "100 mm"], ["200", "200 mm"], ["300", "300 mm"]], value: "200", reset: true }],
  speeds: [1, 5, 20], speed: 5,
  reset(S) { this.geo = { d: +S.p.dd, L: +S.p.LL }; S.t = 0; S.th = 0; S.broken = false; },
  geo: { d: 12, L: 200 },
  mat(S) { return S.p.mat === "ms" ? { G: S.h.G, ty: S.h.ty, tu: S.h.tu, gf: 0.9 } : S.p.mat === "al" ? { G: S.h.G * 0.33, ty: S.h.ty * 0.5, tu: S.h.tu * 0.45, gf: 0.5 } : { G: S.h.G * 0.47, ty: S.h.ty * 0.8, tu: S.h.tu * 0.75, gf: 0.6 }; },
  T(S, th) { const m = this.mat(S), r = this.geo.d / 2, J = Math.PI * this.geo.d ** 4 / 32, L = this.geo.L, gam = r * th / L, gy = m.ty / m.G, Ty = m.ty * J / r; if (gam <= gy) return m.G * J * th / L;
    const Tp = 4 / 3 * Ty * (1 - 0.25 * (gy / gam) ** 3); const hard = (m.tu * J / r * 0.75 - 4 / 3 * Ty) * Math.min(1, (gam - gy) / (m.gf - gy)) ** 0.5; return Tp + Math.max(0, hard); },
  compute(S) { if (S.th === undefined) this.reset(S); this.geo = { d: +S.p.dd, L: +S.p.LL }; const m = this.mat(S), J = Math.PI * this.geo.d ** 4 / 32, r = this.geo.d / 2; S.res = { m, T: this.T(S, S.th) / 1000, J, thf: m.gf * this.geo.L / r, Tmax: this.T(S, m.gf * this.geo.L / r) / 1000 }; },
  step(S, dt) { if (S.broken) return; const rate = S.th < 0.05 ? 0.002 : 0.06; S.th += rate * dt; if (S.th >= S.res.thf) { S.th = S.res.thf; S.broken = true; S.stop && S.stop(); } S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, y = h / 2, x0 = 40, x1 = w * 0.55; D.box(ctx, x0 - 30, y - 34, 30, 68, "#334155"); D.box(ctx, x1, y - 34, 30, 68, "#334155");
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(x0, y - 12, x1 - x0, 24); const turns = S.th / (2 * Math.PI);
    ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, ph = 2 * Math.PI * turns * u, X = x0 + (x1 - x0) * u, Y = y - 12 * Math.cos(ph); if (Math.cos(ph) > -0.05 || true) i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.lineWidth = 1;
    if (S.broken) { ctx.fillStyle = "#fff"; ctx.fillRect((x0 + x1) / 2 - 2, y - 14, 4, 28); D.text(ctx, "flat shear fracture", (x0 + x1) / 2, y + 30, { align: "center", size: 11, bold: true, color: "#b91c1c" }); }
    const x = w * 0.66; D.text(ctx, "Torque", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.res.T.toFixed(2) + " N·m", x, 56, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "Twist " + (S.th * 180 / Math.PI).toFixed(2) + "°", x, 86, { size: 14 }); D.text(ctx, "(" + turns.toFixed(2) + " turns)", x, 108, { size: 12 });
  },
  readouts: S => [["Torque", S.res.T.toFixed(2), "N·m"], ["Angle of twist", (S.th * 180 / Math.PI).toFixed(2), "°"], ["Status", S.broken ? "fractured" : "twisting"]],
  plots: [{ id: "t", title: "Torque vs angle of twist", make(S) { const ts = VLab.linspace(0, S.th, 300); return { xlabel: "θ (°)", ylabel: "T (N·m)", y0zero: true, series: [{ name: "T", pts: ts.map(t => [t * 180 / Math.PI, S.cfg.T(S, t) / 1000]) }] }; } }],
  record: { cols: ["T (N·m)", "θ (°)", "specimen"], dp: [2, 2, null], row: S => [VLab.meas(S.res.T, .1, .05), S.th * 180 / Math.PI, S.p.mat + " Ø" + S.p.dd + " L" + S.p.LL] },
  checks: [{ label: "Modulus of rigidity G", unit: "GPa", answer: S => S.res.m.G / 1000, tol: .04 }, { label: "Shear stress at limit of proportionality", unit: "MPa", answer: S => S.res.m.ty, tol: .06 }, { label: "Modulus of rupture T<sub>max</sub>r/J", unit: "MPa", answer: S => S.res.Tmax * 1000 * (S.cfg.geo.d / 2) / S.res.J, tol: .04 }],
  viva: [["Why does a ductile rod fail on a plane perpendicular to its axis in torsion?", "Ductile materials fail in shear, and the maximum shear stress acts on transverse planes."],
    ["How would a brittle (cast iron) rod fail?", "On a 45° helical surface, because it fails in tension and the maximum tensile stress acts at 45°."],
    ["Why are hollow shafts more efficient in torsion?", "Material near the centre carries little stress; removing it saves weight with little loss of strength."],
    ["What is the fully plastic torque?", "4/3 of the yield torque for a solid circular shaft."]]
});
