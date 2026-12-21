VLab.lab({
  id: "rolling-bodies-incline", no: "15", title: "Rolling Bodies on an Inclined Plane", unit: "Unit 7 · Kinetics of rigid bodies", std: true,
  blurb: "Race a ring, a disc, a solid sphere, a hollow sphere and a sliding block down the same slope. Measure the times and find each body's k²/r².",
  aim: "To study the <b>rolling motion</b> of rigid bodies on an inclined plane and determine their <b>radius of gyration</b> ratio k²/r² from the measured acceleration.",
  theory: `<p>A body rolling without slipping down an incline of angle θ:</p>
  <div class="eq">a = g sin θ / (1 + k²/r²) &nbsp;&nbsp; from rest over length L: a = 2L/t²</div>
  <p>k²/r² = 1 (thin ring), ½ (solid disc or cylinder), ⅖ (solid sphere), ⅔ (thin hollow sphere). A frictionless sliding block has k²/r² = 0 effectively (a = g sin θ). Rolling is possible without slipping only while tan θ ≤ μ(1 + r²/k²).</p>`,
  procedure: ["Set the incline angle. Release each body from rest at the top of the 1.5 m track.", "Time each one to the bottom (the photogate stops the clock).", "Compute a and k²/r². Compare with theory.", "Race them all at once and explain the finishing order."],
  hidden: r => ({ rr: r.range(0.003, 0.008) }),
  params: [{ id: "th", label: "Incline angle θ", unit: "°", min: 2, max: 20, step: 0.5, value: 8, reset: true }, { id: "b", label: "Body to time", type: "select", options: [["ring", "Thin ring"], ["disc", "Solid disc"], ["sph", "Solid sphere"], ["hsph", "Hollow sphere"], ["block", "Sliding block (frictionless)"]], value: "disc", reset: true }, { id: "race", label: "Race all five", type: "check", value: false, reset: true }],
  speeds: [0.5, 1], speed: 1,
  K: { ring: 1, disc: 0.5, sph: 0.4, hsph: 2 / 3, block: 0 },
  col: { ring: "#f59e0b", disc: "#2563eb", sph: "#dc2626", hsph: "#16a34a", block: "#475569" },
  reset(S) { S.t = 0; S.done = false; },
  acc(S, b) { const th = S.p.th * Math.PI / 180; return 9.81 * (Math.sin(th) - (b === "block" ? 0 : S.h.rr * Math.cos(th))) / (1 + this.K[b]); },
  compute(S) { if (S.done === undefined) this.reset(S); const a = this.acc(S, S.p.b); S.res = { a, tL: Math.sqrt(2 * 1.5 / a), kr: 9.81 * Math.sin(S.p.th * Math.PI / 180) / a - 1 }; },
  step(S, dt) { S.t += dt; if (0.5 * this.acc(S, S.p.b) * S.t * S.t >= 1.5 && (!S.p.race || Object.keys(this.K).every(b => 0.5 * this.acc(S, b) * S.t * S.t >= 1.5))) { S.done = true; S.stop && S.stop(); } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, th = S.p.th * Math.PI / 180, L = w - 60, x0 = 30, yb = h - 20, yt = yb - L * Math.tan(th) * 0 - Math.min(h - 60, L * Math.sin(th) / Math.cos(th));
    const ang = Math.atan2(yb - yt, L); ctx.fillStyle = "#e7d7bd"; ctx.beginPath(); ctx.moveTo(x0, yt); ctx.lineTo(x0 + L, yb); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#78350f"; ctx.stroke();
    const bodies = S.p.race ? Object.keys(this.K) : [S.p.b];
    bodies.forEach((b, i) => { const s = Math.min(1.5, 0.5 * this.acc(S, b) * S.t * S.t) / 1.5, px = x0 + s * L * 0.95 + 14, py = yt + (yb - yt) * (s * 0.95 + 14 / L) - 12 - i * 0; const r = 11, c = this.col[b], rot = s * L / r;
      if (b === "block") { ctx.save(); ctx.translate(px, py); ctx.rotate(ang); D.box(ctx, -12, -10 + 12, 24, 16, c, "#111"); ctx.restore(); } else { ctx.globalAlpha = S.p.race ? 0.85 : 1; D.disc(ctx, px, py + 2, r, rot, b === "ring" || b === "hsph" ? "#fff" : c); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py + 2, r, 0, 7); ctx.stroke(); ctx.lineWidth = 1; ctx.globalAlpha = 1; } });
    D.text(ctx, "t = " + S.t.toFixed(3) + " s", w - 10, 18, { align: "right", size: 14, bold: true, color: "#c2410c" }); if (S.p.race) Object.keys(this.K).forEach((b, i) => D.text(ctx, "● " + { ring: "ring", disc: "disc", sph: "solid sphere", hsph: "hollow sphere", block: "block" }[b], 10, 16 + i * 16, { size: 11, color: this.col[b] }));
  },
  readouts: S => [["Time", S.t.toFixed(3), "s"], ["Track length", "1.50", "m"], ["Status", S.done ? "finished" : "rolling"]],
  record: { cols: ["body", "θ (°)", "t (s)"], dp: [null, 1, 3], row: S => [S.p.b, S.p.th, VLab.meas(S.res.tL, .005, .005)], note: "Records the photogate time for the selected body." },
  checks: [{ label: "Acceleration of the selected body", unit: "m/s²", answer: S => S.res.a, tol: .03 }, { label: "k²/r² of the selected body from your timing", unit: "", answer: S => S.res.kr, tol: .05, abs: true }],
  viva: [["Why does a solid sphere beat a hollow one?", "Less of its mass is far from the axis, so less energy goes into rotation."],
    ["Does the mass or radius of the body matter?", "No. Only the shape factor k²/r² affects the acceleration."],
    ["What does friction do in rolling without slipping?", "It provides the torque for angular acceleration but does no work (the contact point is momentarily at rest)."],
    ["Why are measured k²/r² values slightly larger than theory?", "Rolling resistance from deformation of the body and the track."]]
});
