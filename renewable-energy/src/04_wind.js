VLab.lab({
  id: "wind-turbine-performance", no: "4", title: "Wind Turbine: Power Coefficient, Tip-Speed Ratio and Power Curve", unit: "Unit 2 · Wind energy", std: true,
  blurb: "A small three-bladed rotor in a wind tunnel. Load it with a generator to change the tip-speed ratio, find the peak power coefficient, compare with the Betz limit, and build the turbine's power curve.",
  aim: "To determine the <b>C<sub>p</sub>–λ characteristic</b> of a wind turbine rotor, compare the peak with the <b>Betz limit</b>, and obtain its <b>power curve</b> with cut-in, rated and cut-out speeds.",
  theory: `<div class="eq">Available power P<sub>w</sub> = ½ρAV³, &nbsp; C<sub>p</sub> = P<sub>shaft</sub>/P<sub>w</sub> ≤ 16/27 = 0.593 (Betz)</div>
  <div class="eq">Tip-speed ratio λ = ωR/V</div>
  <p>Rotor: R = 0.6 m, ρ = 1.2 kg/m³. Each rotor has an optimum λ (about 6–8 for three-bladed rotors). A full-scale turbine is controlled to stay near optimum λ below rated speed, then pitches its blades to hold rated power.</p>`,
  procedure: ["Set the wind speed. Increase the generator load from zero and record rotor speed and shaft torque.", "Compute λ and C<sub>p</sub>. Find the peak.", "Repeat at another wind speed: C<sub>p</sub>(λ) collapses onto one curve.", "Switch to the full-scale view and read the power curve."],
  hidden: r => ({ cpm: r.range(0.4, 0.46), lo: r.range(6, 7.5) }),
  params: [{ id: "V", label: "Wind speed", unit: "m/s", min: 3, max: 25, step: 0.5, value: 8 }, { id: "load", label: "Generator load (torque setting)", unit: "%", min: 0, max: 100, step: 1, value: 40 }, { id: "full", label: "Full-scale 2 MW turbine view", type: "check", value: false }],
  cp(S, lam) { const { cpm, lo } = S.h; return Math.max(0, cpm * (lam / lo) * Math.exp(1 - lam / lo) * (1 - 0.15 * Math.max(0, lam / lo - 1) ** 2)); },
  compute(S) { const R = 0.6, A = Math.PI * R * R, V = S.p.V, Pw = 0.5 * 1.2 * A * V ** 3; // operating point: torque from rotor = load torque Tg = k*ω*load
    const Tr = lam => this.cp(S, lam) * Pw / (lam * V / R), kL = S.p.load / 100 * 0.004 * 50; let lam = 0.1; for (let l = 0.1; l < 14; l += 0.01) { if (Tr(l) >= kL * l * V / R) lam = l; } const cp = this.cp(S, lam), P = cp * Pw;
    let lb = 0, cb = 0; for (let l = 0.5; l < 14; l += 0.01) { const c = this.cp(S, l); if (c > cb) { cb = c; lb = l; } } const Rf = 45, Af = Math.PI * Rf * Rf, Pfull = v => v < 3 || v > 25 ? 0 : Math.min(2e6, 0.5 * 1.2 * Af * v ** 3 * cb * 0.9);
    let vr = 3; for (let v = 3; v < 25; v += 0.01) if (Pfull(v) >= 2e6) { vr = v; break; } S.res = { Pw, lam, cp, P, w: lam * V / R, T: P / Math.max(lam * V / R, 1e-6), lb, cb, Pfull, vr }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h / 2, R = Math.min(w, h) * 0.32, a = (S.t || 0) * q.w * 0.15; for (let k = 0; k < 3; k++) { const an = a + k * 2 * Math.PI / 3; ctx.fillStyle = "#e5e7eb"; ctx.strokeStyle = "#475569"; ctx.save(); ctx.translate(cx, cy); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(R, -10); ctx.lineTo(R, 2); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } D.pin(ctx, cx, cy, 8);
    for (let k = 0; k < 6; k++) D.arrow(ctx, 10, 30 + k * (h - 60) / 5, 50 + S.p.V * 2, 30 + k * (h - 60) / 5, "rgba(37,99,235,.5)", 1.5, 5);
    const x = w * 0.58; D.text(ctx, "Rotor " + (q.w * 60 / (2 * Math.PI)).toFixed(0) + " rpm", x, 34, { size: 15, bold: true, color: "#c2410c" }); D.text(ctx, "Torque " + q.T.toFixed(3) + " N·m", x, 60, { size: 14, bold: true }); D.text(ctx, "Shaft power " + q.P.toFixed(1) + " W", x, 86, { size: 13 }); },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  canvasH: 220,
  readouts: S => [["Wind power available", S.res.Pw.toFixed(1), "W"], ["Rotor speed", (S.res.w * 60 / (2 * Math.PI)).toFixed(0), "rpm"], ["Shaft torque", S.res.T.toFixed(3), "N·m"]],
  plots: [{ id: "cp", title: "Cp vs λ (your readings)", make: S => ({ xlabel: "λ", ylabel: "Cp", xlim: [0, 14], ylim: [0, 0.65], series: [{ name: "readings", type: "scatter", pts: S.rows.map(r => { const w = r[1] * 2 * Math.PI / 60, lam = w * 0.6 / r[0], Pw = 0.5 * 1.2 * Math.PI * 0.36 * r[0] ** 3; return [lam, r[2] * w / Pw]; }) }], hlines: [{ y: 16 / 27, label: "Betz 0.593" }] }) },
    { id: "pc", title: "Power curve of the full-scale 2 MW turbine (R = 45 m)", make: S => S.p.full ? { xlabel: "wind speed (m/s)", ylabel: "kW", series: [{ name: "P", pts: VLab.linspace(0, 28, 281).map(v => [v, S.res.Pfull(v) / 1000]) }] } : { xlabel: "tick the full-scale option", ylabel: "", series: [] } }],
  record: { cols: ["V (m/s)", "rotor rpm", "torque (N·m)"], dp: [1, 0, 3], row: S => [S.p.V, VLab.meas(S.res.w * 60 / (2 * Math.PI), 2, 3), VLab.meas(S.res.T, .002, .002)] },
  checks: [{ label: "Maximum power coefficient of the rotor", unit: "", answer: S => S.res.cb, tol: .03 }, { label: "Optimum tip-speed ratio", unit: "", answer: S => S.res.lb, tol: .05 }, { label: "Rated wind speed of the 2 MW turbine", unit: "m/s", answer: S => S.res.vr, tol: .03 }],
  checkNote: "Full-scale turbine: cut-in 3 m/s, cut-out 25 m/s, drivetrain efficiency 0.9, uses the peak Cp of the model rotor.",
  viva: [["Why can't a turbine extract all the wind's energy?", "The air must keep moving to leave the rotor; Betz showed the maximum is 16/27 when the wind is slowed to 1/3 of its speed downstream."],
    ["Why does power grow with V³?", "Mass flow ∝ V and kinetic energy per kg ∝ V²."],
    ["Why are three-bladed rotors common?", "Good balance of efficiency, smooth torque, low noise and acceptable cost."],
    ["What happens above rated wind speed?", "The blades pitch (or stall) to limit power; above cut-out the turbine is shut down to prevent damage."]]
});
