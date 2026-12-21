VLab.lab({
  id: "air-track-collisions", no: "14", title: "Collisions on an Air Track: Momentum and Energy", unit: "Unit 6 · Impulse, momentum and impact",
  blurb: "Two gliders on a frictionless air track with photogates. Elastic bumpers, partly elastic springs or Velcro: check momentum conservation and the energy lost.",
  aim: "To verify the <b>conservation of linear momentum</b> in one-dimensional collisions and to determine the <b>coefficient of restitution</b> and the loss of kinetic energy for elastic, partially elastic and perfectly plastic impacts.",
  theory: `<div class="eq">m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂ &nbsp;&nbsp; e = (v₂ − v₁)/(u₁ − u₂)</div>
  <div class="eq">v₁ = [m₁u₁ + m₂u₂ − m₂e(u₁ − u₂)]/(m₁ + m₂), &nbsp; v₂ = [m₁u₁ + m₂u₂ + m₁e(u₁ − u₂)]/(m₁ + m₂)</div>
  <div class="eq">KE loss = ½ m₁m₂(1 − e²)(u₁ − u₂)²/(m₁ + m₂)</div>
  <p>Each glider carries a 100 mm flag. The photogates read the time the flag blocks the beam, so v = 0.100/Δt.</p>`,
  procedure: ["Set the masses and the bumper type. Push glider 1 towards glider 2 (at rest or moving).", "Read the photogate times before and after the collision. Convert to velocities.", "Compute total momentum and KE before and after, and e.", "Repeat for all three bumper types."],
  hidden: r => ({ e: { el: r.range(0.94, 0.98), sp: r.range(0.55, 0.7), pl: 0 } }),
  params: [{ id: "m1", label: "Glider 1 mass", unit: "g", min: 100, max: 600, step: 50, value: 300, reset: true }, { id: "m2", label: "Glider 2 mass", unit: "g", min: 100, max: 600, step: 50, value: 300, reset: true },
    { id: "u1", label: "Glider 1 initial velocity", unit: "m/s", min: 0.1, max: 1, step: 0.05, value: 0.5, reset: true }, { id: "u2", label: "Glider 2 initial velocity", unit: "m/s", min: -0.5, max: 0.5, step: 0.05, value: 0, reset: true },
    { id: "bp", label: "Bumpers", type: "seg", options: [["el", "Magnetic (elastic)"], ["sp", "Spring (partial)"], ["pl", "Velcro (plastic)"]], value: "el", reset: true }],
  speeds: [0.5, 1], speed: 1,
  reset(S) { S.t = 0; S.x1 = 0.3; S.x2 = 1.0; S.v1 = S.p.u1; S.v2 = S.p.u2; S.hit = false; },
  compute(S) { if (S.x1 === undefined) this.reset(S); const m1 = S.p.m1 / 1000, m2 = S.p.m2 / 1000, u1 = S.p.u1, u2 = S.p.u2, e = S.h.e[S.p.bp], P = m1 * u1 + m2 * u2, v1 = (P - m2 * e * (u1 - u2)) / (m1 + m2), v2 = (P + m1 * e * (u1 - u2)) / (m1 + m2);
    S.res = { e, v1, v2, P, KE0: 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, KE1: 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2, ok: u1 > u2 }; },
  step(S, dt) { S.x1 += S.v1 * dt; S.x2 += S.v2 * dt; S.t += dt; if (!S.hit && S.x2 - S.x1 <= 0.12 && S.res.ok) { S.hit = true; S.v1 = S.res.v1; S.v2 = S.res.v2; } if (S.x1 < 0.05 || S.x2 > 1.95 || S.x1 > 1.95) S.stop && S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, sc = (w - 40) / 2, X = x => 20 + x * sc, y = h * 0.5;
    D.box(ctx, 20, y + 10, w - 40, 12, "#cbd5e1", "#475569"); for (let i = 0; i < 40; i++) { ctx.fillStyle = "#64748b"; ctx.fillRect(24 + i * (w - 48) / 40, y + 14, 2, 2); }
    [[0.6, "gate A"], [1.4, "gate B"]].forEach(([g, l]) => { D.box(ctx, X(g) - 3, y - 70, 6, 60, "#111"); D.text(ctx, l, X(g), y - 78, { align: "center", size: 10.5 }); });
    [[S.x1, S.p.m1, "#2563eb", "1"], [S.x2, S.p.m2, "#dc2626", "2"]].forEach(([x, m, c, l]) => { const bw = 0.12 * sc; D.box(ctx, X(x) - bw / 2, y - 14, bw, 24, c, "#111"); D.box(ctx, X(x) - 2, y - 40, 4, 26, "#f59e0b"); D.text(ctx, l, X(x), y - 2, { align: "center", size: 11, color: "#fff", bold: true }); });
    if (!S.res.ok) D.text(ctx, "Glider 1 must be faster than glider 2 to catch it.", 20, 20, { size: 12.5, bold: true, color: "#b91c1c" });
    D.text(ctx, S.hit ? "after collision" : "before collision", w - 20, 20, { align: "right", size: 13, bold: true });
  },
  readouts: S => { const g = v => Math.abs(v) > 1e-6 ? (0.1 / Math.abs(v) * 1000).toFixed(1) : "–"; return [["Gate time, glider 1 before / after", g(S.p.u1) + " / " + g(S.res.v1), "ms"], ["Gate time, glider 2 before / after", g(S.p.u2) + " / " + g(S.res.v2), "ms"], ["Direction after (1, 2)", (S.res.v1 >= 0 ? "→" : "←") + " , " + (S.res.v2 >= 0 ? "→" : "←")]]; },
  record: { cols: ["bumpers", "m₁", "m₂", "u₁", "u₂", "v₁", "v₂"], dp: [null, 0, 0, 3, 3, 3, 3], row: S => [S.p.bp, S.p.m1, S.p.m2, S.p.u1, S.p.u2, VLab.meas(S.res.v1, .002, .002), VLab.meas(S.res.v2, .002, .002)] },
  checks: [{ label: "Velocity of glider 2 after the collision", unit: "m/s", answer: S => S.res.v2, tol: .02 }, { label: "Coefficient of restitution", unit: "", answer: S => S.res.e, tol: .03, abs: false }, { label: "Kinetic energy lost", unit: "mJ", answer: S => (S.res.KE0 - S.res.KE1) * 1000, tol: .05 }],
  checkNote: "For the Velcro bumpers e = 0; enter 0.",
  viva: [["Why use an air track?", "The air cushion removes almost all friction, so external forces are negligible and momentum is conserved."],
    ["Is momentum conserved in a plastic collision?", "Yes. Kinetic energy is not; the loss is greatest for e = 0."],
    ["What happens when equal masses collide elastically and one is at rest?", "They exchange velocities: the moving one stops and the other moves off with its speed."],
    ["Where does the lost kinetic energy go?", "Into deformation, heat and sound."]]
});
