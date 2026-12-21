VLab.lab({
  id: "differential-cornering", no: "7", title: "Differential: Wheel Speeds in a Turn and Torque Split", unit: "Unit 2 · Transmission",
  blurb: "Drive around a corner and watch the bevel-gear differential let the outer wheel spin faster. Put one wheel on ice to see why an open differential gets stuck, and try a limited-slip unit.",
  aim: "To study the action of an <b>open differential</b> during cornering, verify the <b>speed relation</b> between the wheels, and compare the <b>torque split</b> of open and <b>limited-slip</b> differentials on split-μ roads.",
  theory: `<div class="eq">Kinematics: N<sub>L</sub> + N<sub>R</sub> = 2N<sub>cage</sub>; in a turn of radius R (to vehicle centre), N<sub>out</sub>/N<sub>in</sub> = (R + t/2)/(R − t/2)</div>
  <div class="eq">Open differential: T<sub>L</sub> = T<sub>R</sub> (the low-grip wheel limits both). Limited-slip: T<sub>high</sub> ≤ TBR × T<sub>low</sub></div>
  <p>Track t = 1.5 m, wheel radius 0.3 m, final drive 4.1. Each driven wheel carries 3 kN. TBR = torque bias ratio.</p>`,
  procedure: ["Set the vehicle speed and turn radius. Read the cage and wheel speeds.", "Verify N<sub>L</sub> + N<sub>R</sub> = 2N<sub>cage</sub>.", "Put the left wheel on ice; find the maximum tractive force with an open and a limited-slip differential."],
  params: [{ id: "V", label: "Vehicle speed", unit: "km/h", min: 5, max: 60, step: 1, value: 30 }, { id: "R", label: "Turn radius (left turn)", unit: "m", min: 5, max: 200, step: 1, value: 15 }, { id: "muL", label: "Left-wheel road μ", min: 0.05, max: 1, step: 0.01, value: 0.8 }, { id: "lsd", label: "Differential", type: "seg", options: [["o", "Open"], ["l", "Limited-slip (TBR 3)"]], value: "o" }],
  compute(S) { const v = S.p.V / 3.6, t = 1.5, r = 0.3, wL = v * (S.p.R - t / 2) / S.p.R / r, wR = v * (S.p.R + t / 2) / S.p.R / r, NL = wL * 30 / Math.PI, NR = wR * 30 / Math.PI, Nc = (NL + NR) / 2, FLmax = S.p.muL * 3000, FRmax = 0.8 * 3000, F = S.p.lsd === "o" ? 2 * Math.min(FLmax, FRmax) : Math.min(FLmax, FRmax) + Math.min(Math.max(FLmax, FRmax), 3 * Math.min(FLmax, FRmax)); S.res = { NL, NR, Nc, Nprop: Nc * 4.1, F, a: F / 1200 / 9.81 }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.3, cy = h / 2; D.disc(ctx, cx - 80, cy, 30, (S.t || 0) * q.NL / 60 * 0.6, S.p.muL < 0.3 ? "#bae6fd" : "#111"); D.disc(ctx, cx + 80, cy, 30, (S.t || 0) * q.NR / 60 * 0.6, "#111"); D.box(ctx, cx - 50, cy - 4, 100, 8, "#94a3b8"); D.disc(ctx, cx, cy, 22, (S.t || 0) * q.Nc / 60 * 0.6, "#f59e0b"); D.text(ctx, "L " + q.NL.toFixed(1) + " rpm", cx - 80, cy + 48, { align: "center", size: 11.5, bold: true }); D.text(ctx, "R " + q.NR.toFixed(1) + " rpm", cx + 80, cy + 48, { align: "center", size: 11.5, bold: true }); D.text(ctx, "cage " + q.Nc.toFixed(1), cx, cy - 32, { align: "center", size: 11.5 });
    const x = w * 0.6; D.text(ctx, "Max traction " + (q.F / 1000).toFixed(2) + " kN", x, 34, { size: 14, bold: true, color: "#c2410c" }); D.text(ctx, "→ max accel " + q.a.toFixed(3) + " g", x, 60, { size: 13 }); D.text(ctx, "propeller shaft " + q.Nprop.toFixed(0) + " rpm", x, 86, { size: 12.5 }); },
  canvasH: 180,
  readouts: S => [["Left / right wheel", S.res.NL.toFixed(2) + " / " + S.res.NR.toFixed(2), "rpm"], ["Crown wheel (cage)", S.res.Nc.toFixed(2), "rpm"], ["Max tractive force", S.res.F.toFixed(0), "N"]],
  record: { cols: ["V", "R (m)", "N<sub>L</sub>", "N<sub>R</sub>", "μ<sub>L</sub>", "diff", "F (N)"], dp: [0, 0, 1, 1, 2, null, 0], row: S => [S.p.V, S.p.R, S.res.NL, S.res.NR, S.p.muL, S.p.lsd, S.res.F] },
  checks: [{ label: "Outer (right) wheel speed", unit: "rpm", answer: S => S.res.NR, tol: .01 }, { label: "Propeller shaft speed", unit: "rpm", answer: S => S.res.Nprop, tol: .01 }, { label: "Maximum tractive force with this differential", unit: "N", answer: S => S.res.F, tol: .01 }],
  checkNote: "Right wheel μ = 0.8. Wheel load 3 kN each.",
  viva: [["Why does a car need a differential?", "In a turn the outer wheel travels farther; without a differential the tyres would scrub."],
    ["Why does an open differential get stuck with one wheel on ice?", "It sends equal torque to both wheels, limited by the slipping wheel's small grip."],
    ["How does a limited-slip differential help?", "Friction or gear action allows more torque to the gripping wheel, up to the bias ratio."],
    ["Why don't trains need differentials?", "Their coned wheels change rolling radius as the wheelset shifts on curves."]]
});
