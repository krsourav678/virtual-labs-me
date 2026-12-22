VLab.lab({
  id: "flywheel-moment-of-inertia", no: "13", title: "Moment of Inertia of a Flywheel by the Falling-Weight Method", unit: "Unit 4 · Balancing", std: true,
  blurb: "A weight on a cord unwinds from the flywheel axle. Time the fall, count revolutions while falling and after the cord drops off, and find I with friction accounted for.",
  aim: "To determine the <b>mass moment of inertia</b> of a flywheel experimentally by the falling-weight method, allowing for bearing friction.",
  theory: `<p>A mass m on a cord wound n₁ turns round the axle (diameter d) falls a height h in time t and then detaches. The flywheel then turns n₂ more revolutions before friction stops it.</p>
  <div class="eq">Mean speed during fall = 2πn₁/t, so ω (at detachment) = 4πn₁/t and v = ω d/2</div>
  <div class="eq">Friction energy per revolution: E<sub>f</sub> = ½Iω²/n₂</div>
  <div class="eq">mgh = ½mv² + ½Iω² + n₁E<sub>f</sub> &nbsp;⇒&nbsp; I = (mgh − ½mv²)/[½ω²(1 + n₁/n₂)]</div>
  <p><b>Choices:</b> a larger axle gives more torque from the same falling mass, so the flywheel spins up faster. Dry or tight bearings triple the friction torque: the flywheel stops after far fewer turns n₂, which is exactly why the method measures n₂ — the friction correction in the energy balance removes its effect, and I still comes out right.</p>`,
  procedure: ["Wind the cord n₁ turns round the axle and hang the mass. Release it and start the stopwatch.", "Stop the watch when the cord detaches. Then count the flywheel's further revolutions n₂ until it stops.", "Repeat for three masses and find I each time. Compare with the value from the flywheel's dimensions."],
  hidden: r => ({ I: r.range(0.38, 0.52), Tf: r.range(0.05, 0.09) }),
  params: [{ id: "m", label: "Falling mass", unit: "kg", type: "select", options: [["1", "1 kg"], ["2", "2 kg"], ["3", "3 kg"], ["4", "4 kg"]], value: "2", reset: true }, { id: "n1", label: "Turns of cord n₁", min: 5, max: 15, step: 1, value: 10, reset: true },
    { id: "ad", label: "Axle diameter (where the cord is wound)", type: "seg", options: [["30", "30 mm"], ["40", "40 mm"], ["50", "50 mm"]], value: "40", reset: true },
    { id: "br", label: "Bearings", type: "seg", options: [["g", "Lubricated"], ["d", "Dry / tight"]], value: "g", reset: true }],
  speeds: [1, 3, 10], speed: 1,
  init(S) { S.d = 0.04; },
  tf(S) { return S.h.Tf * (S.p.br === "d" ? 3 : 1); },
  reset(S) { S.d = +S.p.ad / 1000; S.t = 0; S.phase = 0; S.ang = 0; S.w = 0; S.tf = 0; S.n2 = 0; },
  compute(S) { if (S.phase === undefined) this.reset(S); S.d = +S.p.ad / 1000; const m = +S.p.m, r = S.d / 2, h = S.p.n1 * Math.PI * S.d, I = S.h.I, a = (m * 9.81 * r - this.tf(S)) / (I + m * r * r) ; const t = Math.sqrt(2 * S.p.n1 * 2 * Math.PI / a), w = a * t, n2 = 0.5 * I * w * w / (this.tf(S) * 2 * Math.PI);
    S.res = { h, t, w, n2 }; },
  step(S, dt) { const m = +S.p.m, r = S.d / 2, I = S.h.I; if (S.phase === 2) return; const n = 20, hh = dt / n;
    for (let i = 0; i < n; i++) { if (S.phase === 0) { const a = (m * 9.81 * r - this.tf(S)) / (I + m * r * r); S.w += a * hh; S.ang += S.w * hh; if (S.ang >= S.p.n1 * 2 * Math.PI) { S.phase = 1; S.tf = S.t + i * hh; S.ang0 = S.ang; } }
      else { S.w -= this.tf(S) / I * hh; if (S.w <= 0) { S.w = 0; S.phase = 2; S.n2 = (S.ang - S.ang0) / (2 * Math.PI); S.stop && S.stop(); break; } S.ang += S.w * hh; } } S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h * 0.35, R = Math.min(w, h) * 0.26; D.disc(ctx, cx, cy, R, S.ang, "#cbd5e1"); D.disc(ctx, cx, cy, 10, S.ang, "#64748b");
    const fall = S.phase === 0 ? Math.min(1, S.ang / (S.p.n1 * 2 * Math.PI)) : 1, y = cy + 20 + fall * (h - cy - 50);
    if (S.phase === 0) { ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 10, y); ctx.stroke(); } D.box(ctx, cx + 10 - 14, y, 28, 24, "#334155", "#111"); D.text(ctx, S.p.m + " kg", cx + 10, y + 12, { align: "center", size: 10, color: "#fff" });
    const x = w * 0.58; D.text(ctx, "Stopwatch (fall)", x, 30, { size: 12, color: "#6b7280" }); D.text(ctx, (S.phase === 0 ? S.t : S.tf).toFixed(2) + " s", x, 54, { size: 20, bold: true, color: "#c2410c" });
    D.text(ctx, "Revolution counter", x, 90, { size: 12, color: "#6b7280" }); D.text(ctx, (S.ang / (2 * Math.PI)).toFixed(1), x, 114, { size: 20, bold: true });
    D.text(ctx, ["falling…", "cord detached, coasting…", "stopped: n₂ = " + S.n2.toFixed(1) + " rev"][S.phase], x, 148, { size: 12.5, bold: true });
  },
  readouts: S => [["Fall time", (S.phase === 0 ? S.t : S.tf).toFixed(2), "s"], ["Revolutions", (S.ang / (2 * Math.PI)).toFixed(2)], ["Phase", ["falling", "coasting", "stopped"][S.phase]]],
  record: { cols: ["m (kg)", "n₁", "t (s)", "n₂", "d (mm)", "bearings"], dp: [0, 0, 2, 1, 0, null], row: S => S.phase === 2 ? [+S.p.m, S.p.n1, VLab.meas(S.tf, .05, .1), Math.round(S.n2 * 2) / 2, +S.p.ad, S.p.br] : null, note: "Record after the flywheel has stopped. Use the axle diameter you selected." },
  red(r) { const d = (r[4] || 40) / 1000, h = r[1] * Math.PI * d, w = 4 * Math.PI * r[1] / r[2], v = w * d / 2; return (r[0] * 9.81 * h - 0.5 * r[0] * v * v) / (0.5 * w * w * (1 + r[1] / r[3])); },
  checks: [{ label: "Moment of inertia from your last reading", unit: "kg·m²", answer: S => S.rows.length ? S.cfg.red(S.rows.at(-1)) : NaN, tol: .03, unavailable: "record a run first" }, { label: "True moment of inertia of the flywheel", unit: "kg·m²", answer: S => S.h.I, tol: .06 }],
  viva: [["Why is the speed at detachment twice the mean speed?", "The flywheel accelerates uniformly from rest, so the final speed is twice the average."],
    ["How is bearing friction accounted for?", "The coasting revolutions n₂ give the friction energy per revolution, assumed the same during the fall."],
    ["Why use several different masses?", "To average out timing errors and check that friction is roughly constant."],
    ["What does I depend on?", "The mass distribution: I = Σ m r², dominated by the rim."]]
});
