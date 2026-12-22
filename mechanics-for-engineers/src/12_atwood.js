VLab.lab({
  id: "atwood-machine", no: "12", title: "Atwood's Machine: Newton's Second Law", unit: "Unit 5 · Kinematics and kinetics of particles", std: true,
  blurb: "Two masses over a pulley. Time the fall over a set distance, find the acceleration, and use it to measure g and the pulley's inertia.",
  aim: "To verify <b>Newton's second law</b> using Atwood's machine, and to determine g and the effective <b>moment of inertia</b> of the pulley.",
  theory: `<p>Masses m₁ &gt; m₂ hang from a light string over a pulley of radius r and moment of inertia I, with a small friction torque.</p>
  <div class="eq">a = (m₁ − m₂)g / (m₁ + m₂ + I/r²) &nbsp; (ideal pulley: I = 0)</div>
  <div class="eq">From rest, distance d in time t: a = 2d/t²</div>
  <p>Plotting a against (m₁ − m₂)/(m₁ + m₂) at fixed total mass gives a straight line of slope ≈ g. Plotting 1/a against (m₁ + m₂) at fixed (m₁ − m₂) gives the pulley term I/r².</p>
  <p><b>Pulley choice:</b> a heavy pulley adds a large I/r² to the effective mass and slows the motion; an air-bearing pulley removes almost all the friction, so a plot of (m₁ − m₂)g against a passes nearly through the origin. With a real pulley the intercept is the friction force and the slope is the total effective mass.</p>`,
  procedure: ["Set m₁ and m₂ (riders on the heavier side change the difference while keeping the total constant).", "Release from rest and time the fall through d = 1.0 m.", "Compute a. Repeat for several mass differences.", "Plot a against (m₁ − m₂)/(m₁ + m₂). Find g from the slope and the pulley effect from the deviation."],
  hidden: r => ({ Ir2: r.range(0.012, 0.025), mf: r.range(0.0008, 0.0015) }),
  params: [{ id: "m1", label: "m₁ (heavier side)", unit: "g", min: 100, max: 600, step: 5, value: 270, reset: true }, { id: "m2", label: "m₂", unit: "g", min: 100, max: 600, step: 5, value: 250, reset: true },
    { id: "pu", label: "Pulley", type: "seg", options: [["s", "Standard (plastic, ball bearing)"], ["h", "Heavy aluminium"], ["a", "Air-bearing (low friction)"]], value: "s", reset: true }],
  speeds: [0.5, 1], speed: 1,
  reset(S) { S.t = 0; S.y = 0; S.v = 0; S.done = false; },
  pk(S) { return S.p.pu === "h" ? [S.h.Ir2 * 3, S.h.mf * 1.5] : S.p.pu === "a" ? [S.h.Ir2 * 0.8, S.h.mf * 0.05] : [S.h.Ir2, S.h.mf]; },
  compute(S) { if (S.y === undefined) this.reset(S); const [Ir2, mf] = this.pk(S), m1 = S.p.m1 / 1000, m2 = S.p.m2 / 1000, a = Math.max(0, ((m1 - m2) * 9.81 - mf * 9.81) / (m1 + m2 + Ir2)); S.res = { a, aid: (m1 - m2) * 9.81 / (m1 + m2), t1: a > 0 ? Math.sqrt(2 / a) : Infinity }; },
  step(S, dt) { if (S.done) return; S.v += S.res.a * dt; S.y += S.v * dt; S.t += dt; if (S.y >= 1) { S.t -= (S.y - 1) / Math.max(S.v, 1e-9); S.y = 1; S.done = true; } if (S.t > 30) S.done = true; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, top = 40, R = 24, L = h - 120, y1 = top + 30 + S.y * L * 0.5, y2 = top + 30 + (1 - S.y) * L * 0.5 + L * 0.0;
    D.box(ctx, cx - 60, 8, 120, 8, "#334155"); ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, top); ctx.stroke(); D.disc(ctx, cx, top, R, S.y * 40, "#e5e7eb");
    ctx.beginPath(); ctx.moveTo(cx - R, top); ctx.lineTo(cx - R, top + 30 + (1 - S.y) * L * 0.5); ctx.moveTo(cx + R, top); ctx.lineTo(cx + R, y1); ctx.stroke();
    D.box(ctx, cx + R - 14, y1, 28, 20 + S.p.m1 / 30, "#b91c1c"); D.text(ctx, "m₁", cx + R, y1 + 10, { align: "center", size: 10.5, color: "#fff" }); D.box(ctx, cx - R - 14, top + 30 + (1 - S.y) * L * 0.5, 28, 20 + S.p.m2 / 30, "#2563eb"); D.text(ctx, "m₂", cx - R, top + 40 + (1 - S.y) * L * 0.5, { align: "center", size: 10.5, color: "#fff" });
    ctx.strokeStyle = "#16a34a"; ctx.beginPath(); ctx.moveTo(cx + R + 30, top + 30); ctx.lineTo(cx + R + 60, top + 30); ctx.moveTo(cx + R + 30, top + 30 + L * 0.5); ctx.lineTo(cx + R + 60, top + 30 + L * 0.5); ctx.stroke(); D.text(ctx, "start", cx + R + 64, top + 30, { size: 10 }); D.text(ctx, "1.0 m", cx + R + 64, top + 30 + L * 0.5, { size: 10 });
    const x = w * 0.62; D.text(ctx, "Stopwatch", x, 36, { size: 12, color: "#6b7280" }); D.text(ctx, S.t.toFixed(3) + " s", x, 62, { size: 22, bold: true, color: "#c2410c" }); D.text(ctx, S.done ? "stopped at the 1.0 m mark" : "falling…", x, 92, { size: 12.5 });
  },
  readouts: S => [["m₁ / m₂", S.p.m1 + " / " + S.p.m2, "g"], ["Distance", S.y.toFixed(3), "m"], ["Time", S.t.toFixed(3), "s"]],
  plots: [{ id: "a", title: "a vs (m₁ − m₂)/(m₁ + m₂) (your readings)", make(S) { const pts = S.rows.map(r => [(r[0] - r[1]) / (r[0] + r[1]), 2 / r[2] ** 2]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "(m₁−m₂)/(m₁+m₂)", ylabel: "a (m/s²)", y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "slope " + f.m.toFixed(2), dash: true, pts: [[0, f.c], [0.4, f.c + 0.4 * f.m]] } : null] }; } }],
  record: { cols: ["m₁ (g)", "m₂ (g)", "t for 1 m (s)", "pulley"], dp: [0, 0, 3, null], row: S => S.done && S.y >= 1 ? [S.p.m1, S.p.m2, VLab.meas(S.t, .01, .01), S.p.pu] : null, note: "Record after the mass reaches the 1.0 m mark." },
  checks: [{ label: "Acceleration from your last reading", unit: "m/s²", answer: S => S.rows.length ? 2 / S.rows.at(-1)[2] ** 2 : NaN, tol: .02, unavailable: "record a run first" }, { label: "Ideal acceleration (massless pulley, no friction)", unit: "m/s²", answer: S => S.res.aid, tol: .01 }, { label: "Pulley inertia term I/r² (current pulley)", unit: "kg", answer: S => S.cfg.pk(S)[0], tol: .25 }],
  viva: [["Why use Atwood's machine instead of free fall to study g?", "The acceleration is much smaller, so the motion is slow enough to time accurately."],
    ["Why is the measured acceleration lower than ideal?", "The pulley's moment of inertia and bearing friction."],
    ["What is the tension in the string (ideal pulley)?", "T = 2m₁m₂g/(m₁ + m₂)."],
    ["Why keep the total mass constant when varying the difference?", "So the plot of a against the mass ratio is a straight line with slope g."]]
});
