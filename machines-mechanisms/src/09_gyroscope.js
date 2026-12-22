VLab.lab({
  id: "gyroscope", no: "9", title: "Gyroscopic Couple: Motorised Gyroscope", unit: "Unit 3 · Governors and gyroscope", std: true,
  blurb: "A spinning disc on a gimbal frame. Hang a weight on the arm and time the precession. Verify C = Iωω<sub>p</sub>.",
  aim: "To verify the <b>gyroscopic couple</b> relation C = I ω ω<sub>p</sub> with a motorised gyroscope, and to study the direction of precession.",
  theory: `<p>A disc (mass 5 kg, diameter 300 mm, I = mr²/2) spins at ω about its own axis. A weight W hung at distance L from the centre on the spin axis applies a couple C = WL. The rotor does not fall; instead the frame precesses about the vertical axis at rate ω<sub>p</sub>:</p>
  <div class="eq">C = I ω ω<sub>p</sub> &nbsp;&nbsp; ω<sub>p</sub> = θ/t (measure the time t for the frame to turn through θ)</div>
  <p>The direction of precession follows the right-hand rule: the spin vector turns toward the applied-couple vector. Bearing friction in the vertical axis slows the precession slightly.</p>
  <p><b>Choices:</b> a larger disc has a larger I = mR²/2, so it precesses more slowly under the same couple (ω<sub>p</sub> = C/(Iω)) — the reason ship stabilisers and gyro-compasses use heavy, large rotors spinning fast.</p>`,
  procedure: ["Set the rotor speed with the dimmer and read it on the tachometer.", "Hang a weight on the arm. Time the precession through 60°.", "Compute ω<sub>p</sub>, then C<sub>gyro</sub> = Iωω<sub>p</sub>, and compare with the applied couple WL.", "Repeat for other weights and speeds. Reverse the spin and note the direction of precession."],
  hidden: r => ({ m: r.range(4.9, 5.1), tf: r.range(0.02, 0.06) }),
  params: [{ id: "N", label: "Rotor speed", unit: "rpm", min: 1000, max: 4000, step: 50, value: 2500 }, { id: "rd", label: "Rotor disc radius (5 kg disc)", type: "seg", options: [["0.12", "120 mm"], ["0.15", "150 mm"], ["0.18", "180 mm"]], value: "0.15", reset: true }, { id: "W", label: "Weight hung", unit: "kg", type: "select", options: [["0.2", "0.2 kg"], ["0.4", "0.4 kg"], ["0.6", "0.6 kg"], ["0.8", "0.8 kg"], ["1.0", "1.0 kg"]], value: "0.4" },
    { id: "L", label: "Arm L", unit: "mm", min: 150, max: 250, step: 10, value: 200 }, { id: "dir", label: "Spin direction", type: "seg", options: [["1", "Clockwise (from weight end)"], ["-1", "Anticlockwise"]], value: "1", reset: true }],
  speeds: [1, 3], speed: 1,
  reset(S) { S.t = 0; S.psi = 0; },
  compute(S) { if (S.psi === undefined) this.reset(S); const I = S.h.m * (+S.p.rd) ** 2 / 2, w = 2 * Math.PI * S.p.N / 60, C = +S.p.W * 9.81 * S.p.L / 1000, wp = Math.max(0, C - S.h.tf) / (I * w); S.res = { I, w, C, wp, wpi: C / (I * w), t60: (Math.PI / 3) / wp }; },
  step(S, dt) { S.psi += S.res.wp * dt * +S.p.dir; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, cy = h * 0.52, R = Math.min(w, h) * 0.34, a = S.psi;
    ctx.strokeStyle = "#e5e7eb"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); for (let d = 0; d < 360; d += 30) { const t = d * Math.PI / 180; ctx.beginPath(); ctx.moveTo(cx + R * Math.cos(t), cy + R * Math.sin(t)); ctx.lineTo(cx + (R - 8) * Math.cos(t), cy + (R - 8) * Math.sin(t)); ctx.stroke(); D.text(ctx, d + "°", cx + (R + 14) * Math.cos(t), cy + (R + 14) * Math.sin(t), { size: 9.5, align: "center", color: "#6b7280" }); }
    const ux = Math.cos(a), uy = Math.sin(a); D.link(ctx, cx - R * 0.8 * ux, cy - R * 0.8 * uy, cx + R * 0.8 * ux, cy + R * 0.8 * uy, "#64748b", 6);
    ctx.save(); ctx.translate(cx - R * 0.25 * ux, cy - R * 0.25 * uy); ctx.rotate(a); D.box(ctx, -8, -R * 0.45, 16, R * 0.9, "#3b82f6", "#1e3a8a", 2); ctx.restore();
    const wx = cx + R * 0.75 * ux, wy = cy + R * 0.75 * uy; ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(wx, wy, 9, 0, 7); ctx.fill(); D.text(ctx, "W", wx, wy - 16, { align: "center", size: 11, bold: true }); D.pin(ctx, cx, cy, 6);
    const x = w * 0.68; D.text(ctx, "Frame angle", x, 34, { size: 12, color: "#6b7280" }); D.text(ctx, (((a * 180 / Math.PI) % 360 + 360) % 360).toFixed(1) + "°", x, 58, { size: 20, bold: true, color: "#c2410c" });
    D.text(ctx, "Stopwatch", x, 92, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(2) + " s", x, 116, { size: 20, bold: true });
    D.text(ctx, "precession " + (+S.p.dir > 0 ? "anticlockwise (top view)" : "clockwise (top view)"), x, 148, { size: 11.5 });
  },
  readouts: S => [["Rotor speed", S.p.N, "rpm"], ["Frame angle", (((S.psi * 180 / Math.PI) % 360 + 360) % 360).toFixed(1), "°"], ["Time", S.t.toFixed(2), "s"], ["Applied couple WL", S.res.C.toFixed(3), "N·m"]],
  record: { cols: ["N (rpm)", "W (kg)", "L (mm)", "t for 60° (s)", "disc R (mm)"], dp: [0, 1, 0, 2, 0], button: "Record (timed 60°)", row: S => [S.p.N, +S.p.W, S.p.L, VLab.meas(S.res.t60, .1, .5), +S.p.rd * 1000] },
  plots: [{ id: "c", title: "Gyroscopic couple vs applied couple (your readings)", make(S) { const I = 5 * 0.15 ** 2 / 2, pts = S.rows.map(r => [r[1] * 9.81 * r[2] / 1000, I * 2 * Math.PI * r[0] / 60 * (Math.PI / 3) / r[3]]); return { xlabel: "applied WL (N·m)", ylabel: "Iωω_p (N·m)", series: [{ name: "readings", type: "scatter", pts }, { name: "C = WL", dash: true, pts: [[0, 0], [2.5, 2.5]] }] }; } }],
  checks: [{ label: "Precession rate ω<sub>p</sub> (from your timing)", unit: "rad/s", answer: S => S.res.wp, tol: .03 }, { label: "Gyroscopic couple Iωω<sub>p</sub> (nominal I)", unit: "N·m", answer: S => 5 * (+S.p.rd) ** 2 / 2 * S.res.w * S.res.wp, tol: .04 }],
  viva: [["Why doesn't the rotor fall when the weight is hung?", "The applied couple changes the direction of the angular momentum vector instead, which shows up as precession about the vertical axis."],
    ["What is the effect of gyroscopic couple on a ship turning left (rotor clockwise from the stern)?", "It raises the bow and lowers the stern."],
    ["Why is C slightly less than WL in practice?", "Friction in the vertical bearing absorbs part of the couple."],
    ["Where do gyroscopic effects matter?", "Aircraft propellers, ship turbines, two-wheelers taking a turn, and gyro-compasses."]]
});
