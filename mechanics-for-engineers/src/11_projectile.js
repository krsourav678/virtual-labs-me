VLab.lab({
  id: "projectile-motion", no: "11", title: "Projectile Motion (with and without Air Drag)", unit: "Unit 5 · Kinematics and kinetics of particles",
  blurb: "Launch a ball at any speed, angle and height. Range, time of flight and maximum height, and what quadratic air drag does to the ideal parabola.",
  aim: "To study the <b>motion of a projectile</b>, verify the equations for range, time of flight and maximum height, and see the effect of <b>air resistance</b>.",
  theory: `<p>Launch speed u at angle α from height h₀, g = 9.81 m/s². Without drag:</p>
  <div class="eq">x = u cos α · t, &nbsp; y = h₀ + u sin α · t − ½gt²</div>
  <div class="eq">H<sub>max</sub> = h₀ + u² sin² α/(2g) &nbsp;&nbsp; From ground level (h₀ = 0): R = u² sin 2α/g, T = 2u sin α/g</div>
  <p>From a height, solve y = 0 for t. Maximum range from height h₀ is at tan α = u/√(u² + 2gh₀), less than 45°. With quadratic drag (F = ½ρC<sub>D</sub>Av², a 50 g, 60 mm ball), the path is no longer symmetric: it falls more steeply.</p>`,
  procedure: ["Set u = 15 m/s, h₀ = 0, drag off. Fire at 15°, 30°, 45°, 60° and 75°. Record the range.", "Check that complementary angles give equal ranges.", "Raise the launch height and find the angle for maximum range.", "Turn on drag and compare range and shape."],
  params: [{ id: "u", label: "Launch speed u", unit: "m/s", min: 2, max: 30, step: 0.5, value: 15, reset: true }, { id: "al", label: "Launch angle α", unit: "°", min: 0, max: 90, step: 1, value: 45, reset: true },
    { id: "h0", label: "Launch height h₀", unit: "m", min: 0, max: 20, step: 0.5, value: 0, reset: true }, { id: "drag", label: "Air drag", type: "check", value: false, reset: true }],
  speeds: [0.25, 0.5, 1], speed: 0.5,
  traj(S, al, drag) { const a = al * Math.PI / 180, k = drag ? 0.5 * 1.2 * 0.47 * Math.PI * 0.03 ** 2 / 0.05 : 0; let x = 0, y = S.p.h0, vx = S.p.u * Math.cos(a), vy = S.p.u * Math.sin(a), t = 0, dt = 0.002, pts = [[0, y]], H = y;
    while (y >= 0 && t < 20) { const v = Math.hypot(vx, vy); vx += -k * v * vx * dt; vy += (-9.81 - k * v * vy) * dt; const px = x, py = y; x += vx * dt; y += vy * dt; t += dt; H = Math.max(H, y); if (y < 0) { const f = py / (py - y); x = px + f * (x - px); t = t - dt + f * dt; y = 0; pts.push([x, 0]); break; } if (pts.length < 4000 && Math.round(t / dt) % 5 === 0) pts.push([x, y]); }
    return { pts, R: x, T: t, H }; },
  reset(S) { S.t = 0; },
  compute(S) { const d = this.traj(S, S.p.al, S.p.drag), nd = this.traj(S, S.p.al, false); let best = 0, ba = 0; for (let a = 1; a < 90; a += 0.25) { const r = this.traj(S, a, false).R; if (r > best) { best = r; ba = a; } } S.res = { ...d, ideal: nd, bestA: ba, bestR: best }; if (S.t === undefined) S.t = 0; },
  step(S, dt) { S.t += dt; if (S.t > S.res.T) S.t = S.res.T; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, q = S.res, xm = Math.max(q.ideal.R, 5) * 1.05, ym = Math.max(q.ideal.H, 3) * 1.15, sc = Math.min((w - 50) / xm, (h - 40) / ym), X = x => 30 + x * sc, Y = y => h - 20 - y * sc;
    ctx.fillStyle = "#dcfce7"; ctx.fillRect(0, h - 20, w, 20); if (S.p.h0 > 0) D.box(ctx, 14, Y(S.p.h0), 16, S.p.h0 * sc, "#a8a29e");
    ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([4, 4]); ctx.beginPath(); q.ideal.pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); ctx.setLineDash([]);
    const n = Math.max(0, Math.min(q.pts.length - 1, Math.round(S.t / q.T * (q.pts.length - 1)) || 0)); ctx.strokeStyle = "#ea580c"; ctx.lineWidth = 2; ctx.beginPath(); q.pts.slice(0, n + 1).forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); ctx.lineWidth = 1;
    const b = q.pts[n]; ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(X(b[0]), Y(b[1]), 5, 0, 7); ctx.fill();
    for (let m = 0; m <= xm; m += xm > 40 ? 10 : 5) { D.text(ctx, m + " m", X(m), h - 8, { align: "center", size: 9.5, color: "#166534" }); }
    D.text(ctx, "t = " + S.t.toFixed(2) + " s", w - 10, 16, { align: "right", size: 13, bold: true }); if (S.p.drag) D.text(ctx, "dashed: no-drag path", w - 10, 34, { align: "right", size: 11, color: "#6b7280" });
  },
  readouts: S => [["Range", S.res.R.toFixed(2), "m"], ["Time of flight", S.res.T.toFixed(3), "s"], ["Maximum height", S.res.H.toFixed(2), "m"]],
  plots: [{ id: "r", title: "Range vs launch angle (no drag)", make(S) { const as = VLab.linspace(0, 90, 91); return { xlabel: "α (°)", ylabel: "R (m)", xlim: [0, 90], series: [{ name: "range", pts: as.map(a => [a, S.cfg.traj(S, a, false).R]) }, { name: "your readings", type: "scatter", pts: S.rows.filter(r => r[3] === "off").map(r => [r[0], r[4]]) }], vlines: [{ x: S.p.al, label: "now" }] }; } }],
  record: { cols: ["α (°)", "u (m/s)", "h₀ (m)", "drag", "R (m)", "T (s)", "H (m)"], dp: [0, 1, 1, null, 2, 3, 2], row: S => [S.p.al, S.p.u, S.p.h0, S.p.drag ? "on" : "off", S.res.R, S.res.T, S.res.H] },
  checks: [{ label: "Range without drag", unit: "m", answer: S => S.res.ideal.R, tol: .01 }, { label: "Time of flight without drag", unit: "s", answer: S => S.res.ideal.T, tol: .01 }, { label: "Launch angle for maximum range from this height", unit: "°", answer: S => S.res.bestA, tol: 0.6, abs: true }],
  viva: [["Why is the range the same for α and 90° − α (from ground level)?", "sin 2α = sin(180° − 2α)."],
    ["Why is the best angle less than 45° when launched from a height?", "The extra fall time favours a flatter, faster horizontal launch."],
    ["How does drag change the path?", "It shortens the range and height, and makes the descent steeper than the ascent."],
    ["What is the velocity at the top of the path?", "Purely horizontal, u cos α (without drag)."]]
});
