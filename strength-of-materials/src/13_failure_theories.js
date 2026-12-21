VLab.lab({
  id: "theories-of-failure", no: "13", title: "Combined Bending and Torsion: Theories of Failure", unit: "Unit 4 · Stress analysis",
  blurb: "A shaft carries bending moment and torque together. Plot its stress state inside the Rankine, Tresca and von Mises failure envelopes and find the safe shaft diameter by each theory.",
  aim: "To analyse a shaft under <b>combined bending and torsion</b>, find the principal stresses, and compare the <b>maximum principal stress</b>, <b>maximum shear stress</b> and <b>distortion energy</b> theories of failure.",
  theory: `<div class="eq">σ = 32M/(πd³), &nbsp; τ = 16T/(πd³), &nbsp; σ<sub>1,2</sub> = σ/2 ± √((σ/2)² + τ²)</div>
  <div class="eq">Rankine (max principal stress): σ₁ ≤ σ<sub>y</sub>/n &nbsp;&nbsp; Equivalent moment M<sub>e</sub> = ½[M + √(M² + T²)]</div>
  <div class="eq">Tresca (max shear): σ₁ − σ₂ ≤ σ<sub>y</sub>/n &nbsp;&nbsp; Equivalent torque T<sub>e</sub> = √(M² + T²)</div>
  <div class="eq">von Mises (distortion energy): √(σ₁² − σ₁σ₂ + σ₂²) ≤ σ<sub>y</sub>/n &nbsp;&nbsp; d = [32/(πσ<sub>y</sub>/n) · √(M² + ¾T²)]<sup>1/3</sup></div>
  <p>Steel, σ<sub>y</sub> = 300 MPa. Ductile materials follow Tresca or von Mises; brittle materials follow Rankine.</p>`,
  procedure: ["Set M, T and the shaft diameter. Note where the stress point lies relative to each envelope.", "Find the factor of safety by each theory.", "Find the minimum diameter for a factor of safety of 2 by each theory.", "Explain why Tresca is the most conservative for ductile shafts."],
  params: [{ id: "M", label: "Bending moment M", unit: "N·m", min: 0, max: 3000, step: 50, value: 1000 }, { id: "T", label: "Torque T", unit: "N·m", min: 0, max: 3000, step: 50, value: 1500 }, { id: "d", label: "Shaft diameter d", unit: "mm", min: 20, max: 80, step: 1, value: 45 }, { id: "n", label: "Required factor of safety", min: 1, max: 4, step: 0.5, value: 2 }],
  compute(S) { const d = S.p.d, M = S.p.M * 1000, T = S.p.T * 1000, sg = 32 * M / (Math.PI * d ** 3), ta = 16 * T / (Math.PI * d ** 3), s1 = sg / 2 + Math.hypot(sg / 2, ta), s2 = sg / 2 - Math.hypot(sg / 2, ta), sy = 300;
    const fR = sy / Math.max(s1, Math.abs(s2), 1e-9), fT = sy / (s1 - s2 || 1e-9), fV = sy / Math.sqrt(s1 * s1 - s1 * s2 + s2 * s2 || 1e-9), n = S.p.n, Me = 0.5 * (M + Math.hypot(M, T)), Te = Math.hypot(M, T);
    S.res = { sg, ta, s1, s2, fR, fT, fV, dR: Math.cbrt(32 * Me * n / (Math.PI * sy)), dT: Math.cbrt(16 * Te * n * 2 / (Math.PI * sy)), dV: Math.cbrt(32 * n / (Math.PI * sy) * Math.sqrt(M * M + 0.75 * T * T)) }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.42 / 300, X = s => cx + s * sc, Y = s => cy - s * sc, sy = 300;
    ctx.strokeStyle = "#e5e7eb"; ctx.beginPath(); ctx.moveTo(X(-330), cy); ctx.lineTo(X(330), cy); ctx.moveTo(cx, Y(-330)); ctx.lineTo(cx, Y(330)); ctx.stroke(); D.text(ctx, "σ₁", X(330), cy - 10, { size: 11 }); D.text(ctx, "σ₂", cx + 6, Y(330), { size: 11 });
    ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2; ctx.strokeRect(X(-sy), Y(sy), 2 * sy * sc, 2 * sy * sc);
    ctx.strokeStyle = "#dc2626"; ctx.beginPath(); [[sy, 0], [sy, sy], [0, sy], [-sy, 0], [-sy, -sy], [0, -sy], [sy, 0]].forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
    ctx.strokeStyle = "#2563eb"; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const t = i / 100 * 2 * Math.PI, a = Math.SQRT2 * sy, b = Math.sqrt(2 / 3) * sy, u = a * Math.cos(t), v = b * Math.sin(t), s1 = (u - v) / Math.SQRT2, s2 = (u + v) / Math.SQRT2; i ? ctx.lineTo(X(s1), Y(s2)) : ctx.moveTo(X(s1), Y(s2)); } ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(X(q.s1), Y(q.s2), 6, 0, 7); ctx.fill(); D.text(ctx, "your shaft", X(q.s1) + 8, Y(q.s2) - 8, { size: 11, bold: true });
    D.text(ctx, "■ Rankine", 10, 16, { size: 11, color: "#16a34a", bold: true }); D.text(ctx, "■ Tresca", 10, 32, { size: 11, color: "#dc2626", bold: true }); D.text(ctx, "■ von Mises", 10, 48, { size: 11, color: "#2563eb", bold: true });
  },
  readouts: S => [["Bending stress σ", S.res.sg.toFixed(1), "MPa"], ["Shear stress τ", S.res.ta.toFixed(1), "MPa"], ["σ₁ / σ₂", S.res.s1.toFixed(1) + " / " + S.res.s2.toFixed(1), "MPa"], ["FoS: Rankine / Tresca / von Mises", [S.res.fR, S.res.fT, S.res.fV].map(v => v.toFixed(2)).join(" / ")]],
  record: { cols: ["M", "T", "d", "FoS R", "FoS T", "FoS VM"], dp: [0, 0, 0, 2, 2, 2], row: S => [S.p.M, S.p.T, S.p.d, S.res.fR, S.res.fT, S.res.fV] },
  checks: [{ label: "Major principal stress", unit: "MPa", answer: S => S.res.s1, tol: .01 }, { label: "Factor of safety by maximum shear stress theory", unit: "", answer: S => S.res.fT, tol: .02 }, { label: "Minimum diameter by von Mises for the required FoS", unit: "mm", answer: S => S.res.dV, tol: .01 }, { label: "Minimum diameter by Tresca for the required FoS", unit: "mm", answer: S => S.res.dT, tol: .01 }],
  viva: [["Which theory is used for ductile materials, and why?", "Tresca or von Mises; ductile materials yield by shear (slip)."],
    ["Why is Tresca more conservative than von Mises?", "Its hexagon lies inside the von Mises ellipse, so it predicts yield at a lower stress."],
    ["Why isn't Rankine suitable for ductile shafts in torsion?", "In pure shear it allows τ = σ<sub>y</sub>, but ductile metals yield at about 0.5–0.58σ<sub>y</sub>."],
    ["What is equivalent torque?", "A single torque that would produce the same maximum shear stress as the combined M and T."]]
});
