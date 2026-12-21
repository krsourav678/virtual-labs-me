VLab.lab({
  id: "casting-solidification-riser", no: "3", title: "Casting: Chvorinov's Rule, Riser Design and Gating", unit: "Unit 2 · Casting", std: true,
  blurb: "Pour aluminium into sand moulds of different shapes. Measure solidification times, find Chvorinov's mould constant, then size a riser that solidifies last and a sprue that fills the mould in time.",
  aim: "To verify <b>Chvorinov's rule</b>, determine the <b>mould constant</b>, design a <b>riser</b> using the modulus method, and calculate the <b>filling time</b> of a gating system.",
  theory: `<div class="eq">Chvorinov: t<sub>s</sub> = B (V/A)ⁿ, n ≈ 2</div>
  <div class="eq">Riser: its modulus (V/A) must exceed the casting's by about 20% so it solidifies later: t<sub>riser</sub> ≥ 1.44 t<sub>casting</sub></div>
  <div class="eq">Cylindrical riser with H = D (top and side cooling, base on casting): V/A = D/5; &nbsp; Gating (bernoulli): v = √(2gh), filling time t = V/(A<sub>choke</sub> v)</div>
  <p>Compare castings of the same volume but different shapes: the sphere has the smallest surface area for its volume, so it solidifies slowest.</p>`,
  procedure: ["Cast each shape and record the solidification time (thermocouple at the centre).", "Compute V/A and plot t<sub>s</sub> against (V/A)². Find B.", "Design a cylindrical riser (H = D) for the plate casting.", "Choose a sprue height and choke area to fill the plate in about 10 s."],
  hidden: r => ({ B: r.range(1.8, 2.4) }),
  params: [{ id: "sh", label: "Casting shape (same volume 1000 cm³)", type: "seg", options: [["cube", "Cube"], ["sph", "Sphere"], ["cyl", "Cylinder (H = D)"], ["plate", "Plate 25 × 20 × 2 cm"]], value: "cube", reset: true }, { id: "D", label: "Riser diameter (H = D)", unit: "cm", min: 2, max: 15, step: 0.5, value: 6 }, { id: "hs", label: "Sprue height", unit: "cm", min: 5, max: 40, step: 1, value: 20 }, { id: "Ac", label: "Choke area", unit: "cm²", min: 0.5, max: 6, step: 0.1, value: 2 }],
  speeds: [5, 20, 60], speed: 20,
  VA(sh) { const V = 1000; if (sh === "cube") { const a = 10; return [V, 6 * a * a]; } if (sh === "sph") { const r = Math.cbrt(3 * V / (4 * Math.PI)); return [V, 4 * Math.PI * r * r]; } if (sh === "cyl") { const d = Math.cbrt(4 * V / Math.PI); return [V, Math.PI * d * d / 2 + Math.PI * d * d]; } return [25 * 20 * 2, 2 * (25 * 20 + 25 * 2 + 20 * 2)]; },
  reset(S) { S.t = 0; S.fs = 0; },
  compute(S) { if (S.fs === undefined) this.reset(S); const [V, A] = this.VA(S.p.sh), M = V / A, ts = S.h.B * M * M * 60, [Vp, Ap] = this.VA("plate"), Mp = Vp / Ap, D = S.p.D, Mr = D / 5, Dmin = 5 * Mp * 1.2, vel = Math.sqrt(2 * 981 * S.p.hs), tf = Vp / (S.p.Ac * vel);
    S.res = { V, A, M, ts, Mp, Mr, ok: Mr >= 1.2 * Mp, Dmin, tf }; },
  step(S, dt) { S.t += dt; S.fs = Math.min(1, S.t / S.res.ts); if (S.fs >= 1) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.25, cy = h * 0.5, col = `rgb(${Math.round(255 - 90 * S.fs)},${Math.round(150 - 20 * S.fs)},${Math.round(60 + 100 * S.fs)})`; ctx.fillStyle = "#d6c7a1"; ctx.fillRect(cx - 100, cy - 80, 200, 160); ctx.fillStyle = col; ctx.strokeStyle = "#111";
    if (S.p.sh === "cube") { ctx.fillRect(cx - 40, cy - 40, 80, 80); } else if (S.p.sh === "sph") { ctx.beginPath(); ctx.arc(cx, cy, 48, 0, 7); ctx.fill(); } else if (S.p.sh === "cyl") { ctx.fillRect(cx - 43, cy - 43, 86, 86); } else ctx.fillRect(cx - 90, cy - 10, 180, 20);
    ctx.fillStyle = "rgba(255,255,255,.5)"; const r = (1 - S.fs) * 0.9; if (S.p.sh !== "plate") { ctx.beginPath(); ctx.arc(cx, cy, 40 * r, 0, 7); ctx.fill(); }
    D.text(ctx, "centre thermocouple: " + (S.fs < 1 ? "liquid core" : "fully solid"), cx, cy + 96, { align: "center", size: 11 });
    const x = w * 0.55; D.text(ctx, "t = " + S.t.toFixed(0) + " s", x, 30, { size: 16, bold: true, color: "#c2410c" }); D.text(ctx, "fraction solid " + (S.fs * 100).toFixed(0) + " %", x, 56, { size: 13 }); D.text(ctx, "Riser (plate): M_r = " + q.Mr.toFixed(3) + " cm vs 1.2 M_c = " + (1.2 * q.Mp).toFixed(3) + " cm → " + (q.ok ? "OK" : "too small"), x, 92, { size: 12, bold: true, color: q.ok ? "#15803d" : "#b91c1c" }); D.text(ctx, "Gating: fill time ≈ " + q.tf.toFixed(1) + " s", x, 116, { size: 12, bold: true }); },
  canvasH: 220,
  readouts: S => [["Volume", S.res.V.toFixed(0), "cm³"], ["Surface area", S.res.A.toFixed(1), "cm²"], ["Elapsed", S.t.toFixed(0), "s"]],
  plots: [{ id: "c", title: "Solidification time vs (V/A)² (your castings)", make: S => ({ xlabel: "(V/A)² (cm²)", ylabel: "t_s (s)", y0zero: true, series: [{ name: "readings", type: "scatter", pts: S.rows.map(r => [r[1] ** 2, r[2]]) }] }) }],
  record: { cols: ["shape", "V/A (cm)", "t<sub>s</sub> (s)"], dp: [null, 3, 0], button: "Record solidification time", row: S => S.fs >= 1 ? [S.p.sh, S.res.M, VLab.meas(S.res.ts, 2, 1)] : null },
  checks: [{ label: "Mould constant B", unit: "min/cm²", answer: S => S.h.B, tol: .05 }, { label: "Minimum riser diameter (H = D) for the plate", unit: "cm", answer: S => S.res.Dmin, tol: .03 }, { label: "Filling time of the plate with your sprue and choke", unit: "s", answer: S => S.res.tf, tol: .02 }],
  checkNote: "Riser with H = D sitting on the casting: only its top and side cool, so M<sub>r</sub> = (πD³/4)/(πD²/4 + πD²) = D/5. Require M<sub>r</sub> ≥ 1.2 M<sub>casting</sub>.",
  viva: [["Why does a sphere solidify slowest for a given volume?", "It has the smallest surface area through which heat escapes."],
    ["What is the purpose of a riser?", "To feed liquid metal to the casting as it shrinks, so shrinkage cavities form in the riser instead."],
    ["Why use a choke in the gating system?", "It controls the metal flow rate and keeps the runner full, reducing turbulence and slag entry."],
    ["How do chills help?", "They speed up local solidification to promote directional solidification toward the riser."]]
});
