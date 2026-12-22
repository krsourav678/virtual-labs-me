VLab.lab({
  id: "torsional-vibration", no: "20", title: "Torsional Vibration of a Single-Rotor System", unit: "Unit 6 · Vibrations", std: true,
  blurb: "A disc hangs on a steel wire. Twist and release it, time the oscillations, and get the wire's torsional stiffness and modulus of rigidity.",
  aim: "To study the <b>undamped torsional vibration</b> of a single rotor on a shaft (wire), verify the natural frequency relation, and determine the shaft's <b>modulus of rigidity</b> G.",
  theory: `<div class="eq">f<sub>n</sub> = (1/2π)√(q/I), &nbsp; q = GJ/L, &nbsp; J = πd⁴/32, &nbsp; I = MD²/8 (solid disc)</div>
  <div class="eq">So T² = 4π² I L/(G J): a plot of T² against L is a straight line through the origin with slope 4π²I/(GJ)</div>
  <p>Rotor: solid steel disc, mass M = 4 kg, diameter D = 200 mm. Wire diameter d = 3 mm.</p>
  <p><b>Choices:</b> torsional stiffness q = GJ/L grows as d⁴, so a 4 mm wire is about 3.2 times stiffer than a 3 mm one and oscillates 1.8 times faster. Brass and copper (G ≈ 37 and 44 GPa) give slower oscillations than steel; use the diameter you selected in J = πd⁴/32.</p>`,
  procedure: ["Clamp the wire at the chosen length L. Twist the disc through about 20° and release.", "Time 10 oscillations. Repeat for several lengths.", "Plot T² against L. Find G from the slope.", "Add the extra ring to double I and check the frequency ratio."],
  hidden: r => ({ G: r.range(76e9, 84e9) }),
  params: [{ id: "L", label: "Wire length L", unit: "mm", min: 300, max: 1200, step: 100, value: 800, reset: true }, { id: "ring", label: "Add ring (doubles I)", type: "check", value: false, reset: true },
    { id: "wd", label: "Wire diameter", type: "seg", options: [["2", "2 mm"], ["3", "3 mm"], ["4", "4 mm"]], value: "3", reset: true },
    { id: "wm", label: "Wire material", type: "seg", options: [["st", "Steel"], ["br", "Brass"], ["cu", "Copper"]], value: "st", reset: true }],
  speeds: [0.5, 1, 3], speed: 1,
  init(S) { S.M = 4; S.D = 0.2; S.d = 0.003; },
  reset(S) { S.t = 0; },
  Gw(S) { return S.h.G * ({ st: 1, br: 0.46, cu: 0.55 })[S.p.wm]; },
  compute(S) { S.d = +S.p.wd / 1000; const J = Math.PI * S.d ** 4 / 32, I = S.M * S.D ** 2 / 8 * (S.p.ring ? 2 : 1), q = this.Gw(S) * J / (S.p.L / 1000), fn = Math.sqrt(q / I) / (2 * Math.PI); S.res = { J, I, q, fn, T: 1 / fn }; },
  step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, L = (S.p.L / 1200) * (h - 70), yb = 16 + L, th = 0.35 * Math.cos(2 * Math.PI * S.t / S.res.T);
    D.box(ctx, cx - 50, 6, 100, 10, "#334155"); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, yb); ctx.stroke(); ctx.lineWidth = 1;
    const R = w * 0.14; ctx.fillStyle = S.p.ring ? "#94a3b8" : "#cbd5e1"; ctx.beginPath(); ctx.ellipse(cx, yb + 10, R, R * 0.3, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#334155"; ctx.stroke(); ctx.fillRect(cx - R, yb + 10, 0, 0);
    const mx = cx + R * Math.sin(th), my = yb + 10 + R * 0.3 * Math.cos(th); ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.arc(mx, my, 5, 0, 7); ctx.fill();
    const x = w * 0.6; D.text(ctx, "Stopwatch", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(2) + " s", x, 54, { size: 20, bold: true, color: "#c2410c" }); D.text(ctx, "oscillations: " + Math.floor(S.t / S.res.T), x, 84, { size: 13 }); D.text(ctx, "twist " + (th * 180 / Math.PI).toFixed(0) + "°", x, 108, { size: 12 });
  },
  readouts: S => [["Wire length", S.p.L, "mm"], ["Time", S.t.toFixed(2), "s"], ["Oscillations", Math.floor(S.t / S.res.T)], ["Rotor", S.p.ring ? "disc + ring" : "disc"]],
  plots: [{ id: "t2", title: "T² vs L (your readings)", make(S) { const pts = S.rows.filter(r => r[1] === "no" && r[3] === S.p.wm + " Ø" + S.p.wd).map(r => [r[0], (r[2] / 10) ** 2]); return { xlabel: "L (mm)", ylabel: "T² (s²)", xlim: [0, 1300], y0zero: true, series: [{ name: "disc only", type: "scatter", pts }] }; } }],
  record: { cols: ["L (mm)", "ring", "t<sub>10</sub> (s)", "wire"], dp: [0, null, 2, null], button: "Record (time 10 osc.)", row: S => [S.p.L, S.p.ring ? "yes" : "no", VLab.meas(10 * S.res.T, .1, .2), S.p.wm + " Ø" + S.p.wd] },
  checks: [{ label: "Torsional stiffness q at this length", unit: "N·m/rad", answer: S => S.res.q, tol: .04 }, { label: "Modulus of rigidity G of the wire", unit: "GPa", answer: S => S.cfg.Gw(S) / 1e9, tol: .04 }, { label: "Natural frequency at this length", unit: "Hz", answer: S => S.res.fn, tol: .03 }],
  viva: [["Why is T² proportional to L?", "Torsional stiffness q = GJ/L falls as L rises, and T² = 4π²I/q."],
    ["Where does torsional vibration matter?", "Crankshafts, ship propeller shafts and geared drives, where resonance can cause fatigue failure."],
    ["What is a node in a two-rotor system?", "A section of the shaft that doesn't twist; the two rotors oscillate in opposite directions on either side of it."],
    ["Why is the wire's mass ignored?", "Its moment of inertia is negligible compared with the disc's."]]
});
