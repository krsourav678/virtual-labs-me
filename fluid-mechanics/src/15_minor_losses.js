VLab.lab({
  id: "minor-losses", no: "15", title: "Minor Losses in Pipe Fittings", unit: "Unit 5 · Flow through pipes", std: true,
  blurb: "Sudden expansion, sudden contraction, elbow, bend and gate valve on one rig. Piezometer readings give the loss coefficient K of each.",
  aim: "To determine the <b>loss coefficients K</b> of pipe fittings (sudden expansion and contraction, 90° elbow, long-radius bend, gate valve), and to compare them with theory and handbook values.",
  theory: `<p>The rig is mostly 20 mm bore, with a 40 mm section to give the expansion and contraction. Piezometers on either side of each fitting read the static heads h₁ and h₂ (mm of water). The flow rate comes from timing a 5 L collection.</p>
  <div class="eq">Head loss h<sub>L</sub> = (h₁ − h₂) + (V₁² − V₂²)/2g &nbsp;&nbsp; K = h<sub>L</sub> / (V²/2g) (V in the 20 mm pipe)</div>
  <div class="eq">Sudden expansion (theory): K = (1 − A₁/A₂)² = 0.5625 &nbsp;&nbsp; Sudden contraction: K ≈ 0.42(1 − d₂²/d₁²) ≈ 0.32</div>
  <p class="note">At a sudden expansion the downstream piezometer can read <b>higher</b> than the upstream one, because the velocity falls a lot. A loss still occurs: you must include the velocity-head term.</p>
  <p><b>Choices:</b> the large-pipe diameter sets the area ratio. Borda–Carnot gives K = (1 − A₁/A₂)² for a sudden expansion (0.31 for 20→30 mm, 0.56 for 20→40 mm, 0.71 for 20→50 mm); a sudden contraction has K ≈ 0.42(1 − A₂/A₁), based on the small-pipe velocity.</p>`,
  procedure: ["Pick a fitting. Set the flow.", "Record the 5 L time and the two piezometer heads.", "Repeat at three flows for every fitting, and at several gate-valve openings.", "Compute h<sub>L</sub> and K. Plot h<sub>L</sub> against V²/2g: the slope is K."],
  hidden: r => ({ k: { exp: r.range(0.95, 1.08), con: r.range(0.9, 1.15), elb: r.range(0.75, 1.0), bend: r.range(0.18, 0.3), valve: r.range(0.9, 1.15) } }),
  params: [{ id: "f", label: "Fitting", type: "select", options: [["exp", "Sudden expansion 20→40 mm"], ["con", "Sudden contraction 40→20 mm"], ["elb", "90° short elbow"], ["bend", "90° long-radius bend"], ["valve", "Gate valve"]], value: "exp" },
    { id: "Q", label: "Flow rate", unit: "L/s", min: 0.1, max: 0.6, step: 0.01, value: 0.4 },
    { id: "open", label: "Gate valve opening", unit: "%", min: 20, max: 100, step: 5, value: 50 },
    { id: "D2", label: "Large pipe diameter (expansion/contraction)", type: "seg", options: [["30", "30 mm"], ["40", "40 mm"], ["50", "50 mm"]], value: "40" }],
  ar(S) { return (0.02 / (+S.p.D2 / 1000)) ** 2; },
  Kt(S) { const k = S.h.k, f = S.p.f, ar = this.ar(S); if (f === "exp") return (1 - ar) ** 2 * k.exp; if (f === "con") return 0.42 * (1 - ar) * k.con; if (f === "elb") return k.elb; if (f === "bend") return k.bend; const o = S.p.open / 100; return k.valve * (0.15 + 0.85 * Math.pow((1 - o) / o, 1.6) * 6); },
  compute(S) { const Q = S.p.Q / 1000, A20 = Math.PI * 0.02 ** 2 / 4, A40 = Math.PI * (+S.p.D2 / 1000) ** 2 / 4, V = Q / A20, V4 = Q / A40, g = 9.81, K = this.Kt(S), hL = K * V * V / (2 * g);
    let V1 = V, V2 = V; if (S.p.f === "exp") V2 = V4; if (S.p.f === "con") V1 = V4;
    const h1 = 600, h2 = h1 - (hL - (V1 * V1 - V2 * V2) / (2 * g)) * 1000; S.res = { K, V, V1, V2, hL, h1, h2, t5: 5e-3 / Q }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h * 0.65, x0 = 30, x1 = w - 30, mid = (x0 + x1) / 2, f = S.p.f, r = S.res;
    const rA = f === "con" ? 22 : 11, rB = f === "exp" ? 22 : 11;
    ctx.fillStyle = "rgba(59,130,246,.45)"; ctx.fillRect(x0, cy - rA, mid - x0, 2 * rA); ctx.fillRect(mid, cy - rB, x1 - mid, 2 * rB);
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(x0, cy - rA, mid - x0, 2 * rA); ctx.strokeRect(mid, cy - rB, x1 - mid, 2 * rB); ctx.lineWidth = 1;
    if (f === "elb" || f === "bend") D.text(ctx, f === "elb" ? "↳ 90° elbow (drawn straightened)" : "↳ long-radius bend (drawn straightened)", mid, cy + 38, { align: "center", size: 11 });
    if (f === "valve") { D.box(ctx, mid - 12, cy - 30, 24, 30 - 11 + (1 - S.p.open / 100) * 22, "#475569", "#111"); D.text(ctx, "gate " + S.p.open + "% open", mid, cy + 30, { align: "center", size: 11 }); }
    if (f === "exp") { ctx.strokeStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(mid + 15 + k * 12, cy - 15, 6, S.t * 4 + k, S.t * 4 + k + 4.5); ctx.stroke(); ctx.beginPath(); ctx.arc(mid + 15 + k * 12, cy + 15, 6, -S.t * 4 - k, -S.t * 4 - k + 4.5); ctx.stroke(); } }
    const px1 = mid - 90, px2 = mid + 120, sc = (cy - 60) / 800;
    [[px1, r.h1, "h₁"], [px2, r.h2, "h₂"]].forEach(([x, hh, l]) => { ctx.strokeStyle = "#475569"; ctx.strokeRect(x - 4, 20, 8, cy - 22 - 20); ctx.fillStyle = "rgba(59,130,246,.7)"; const y = cy - 22 - hh * sc; ctx.fillRect(x - 3, y, 6, cy - 22 - y); D.text(ctx, l + " " + hh.toFixed(0) + " mm", x + 10, y, { size: 12, bold: true }); });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Time for 5 L", S.res.t5.toFixed(1), "s"], ["h₁", S.res.h1.toFixed(0), "mm"], ["h₂", S.res.h2.toFixed(0), "mm"], S.p.f === "valve" ? ["Valve opening", S.p.open, "%"] : null],
  plots: [{ id: "k", title: "h_L vs V²/2g for the current fitting (slope = K)", make(S) { const pts = S.rows.filter(r => r[0] === S.p.f && (S.p.f !== "valve" || r[1] === S.p.open)).map(r => { const Q = 5e-3 / r[2], A20 = Math.PI * 0.0001, A40 = Math.PI * (r[5] / 2000) ** 2, V = Q / A20; let V1 = V, V2 = V; if (r[0] === "exp") V2 = Q / A40; if (r[0] === "con") V1 = Q / A40; return [V * V / 19.62 * 1000, (r[3] - r[4]) + (V1 * V1 - V2 * V2) / 19.62 * 1000]; }); return { xlabel: "V²/2g (mm)", ylabel: "h_L (mm)", series: [{ name: "readings", type: "scatter", pts }], y0zero: true }; } }],
  record: { cols: ["fitting", "valve %", "t<sub>5L</sub> (s)", "h₁ (mm)", "h₂ (mm)", "D₂ (mm)"], dp: [null, 0, 1, 0, 0, 0], row: S => [S.p.f, S.p.f === "valve" ? S.p.open : 100, VLab.meas(S.res.t5, .12, .1), VLab.meas(S.res.h1, 1, 1), VLab.meas(S.res.h2, 1, 1), +S.p.D2] },
  checks: [{ label: "K of the current fitting (current valve opening)", unit: "", answer: S => S.res.K, tol: .1 }, { label: "Theoretical K for a sudden expansion 20 mm → your D₂ (Borda–Carnot)", unit: "", answer: S => (1 - S.cfg.ar(S)) ** 2, tol: .01 }],
  viva: [["Why is a long-radius bend better than a short elbow?", "The flow separates less on the inner wall and the secondary (Dean) vortices are weaker, so less energy is lost."],
    ["Why is the loss at a sudden expansion larger than at a sudden contraction of the same area ratio?", "The expanding jet mixes violently with the slow surrounding fluid. In a contraction the loss comes only from the vena contracta re-expansion."],
    ["When are minor losses not minor?", "In short pipe runs with many fittings, such as plant piping and HVAC systems, where they can exceed the friction losses."],
    ["What is equivalent length?", "The length of straight pipe with the same loss as the fitting: L<sub>e</sub> = K D / f."]]
});
