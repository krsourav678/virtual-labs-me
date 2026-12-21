VLab.lab({
  id: "belt-friction", no: "14", title: "Belt and Rope Friction: Verifying T₁/T₂ = e<sup>μθ</sup>", unit: "Unit 5 · Friction, belts and bearings", std: true,
  blurb: "Hang a weight on one side of a belt wrapped round a fixed pulley and add weight on the other until it slips. Find μ for flat and V-belts at different wrap angles.",
  aim: "To verify the belt tension relation <b>T₁/T₂ = e<sup>μθ</sup></b> and determine the <b>coefficient of friction</b> between a belt and pulley for different angles of lap, for a flat belt and a V-belt.",
  theory: `<div class="eq">Flat belt: T₁/T₂ = e<sup>μθ</sup> &nbsp;&nbsp; V-belt (groove half-angle β): T₁/T₂ = e<sup>μθ/sin β</sup></div>
  <p>The pulley is locked. With T₂ fixed (a hanger weight), weights are added to T₁ until the belt just slips. Then ln(T₁/T₂) plotted against θ gives a straight line through the origin with slope μ (or μ/sin β).</p>`,
  procedure: ["Set the lap angle and the tight-side load T₂.", "Add weights to the slack side in small steps until the belt slips. Record T₁ at slip.", "Repeat for lap angles 90°, 135°, 180°, 225° and 270°.", "Plot ln(T₁/T₂) against θ and find μ. Repeat with the V-belt."],
  hidden: r => ({ mf: r.range(0.22, 0.32), mv: r.range(0.18, 0.26) }),
  params: [{ id: "b", label: "Belt", type: "seg", options: [["flat", "Flat belt"], ["v", "V-belt (2β = 40°)"]], value: "flat" }, { id: "th", label: "Lap angle θ", unit: "°", min: 45, max: 270, step: 45, value: 180 },
    { id: "T2", label: "Load on the light side T₂", unit: "N", min: 5, max: 30, step: 5, value: 10 }, { id: "T1", label: "Load added on the heavy side T₁", unit: "N", min: 5, max: 300, step: 1, value: 15 }],
  compute(S) { const mu = S.p.b === "flat" ? S.h.mf : S.h.mv, k = S.p.b === "flat" ? 1 : 1 / Math.sin(20 * Math.PI / 180), Ts = S.p.T2 * Math.exp(mu * k * S.p.th * Math.PI / 180); S.res = { mu, Ts, slip: S.p.T1 >= Ts, k }; },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.35, cy = h * 0.32, R = Math.min(w, h) * 0.2, th = S.p.th * Math.PI / 180, a0 = Math.PI - (th - Math.PI) / 2, slipY = S.res.slip ? ((S.t * 60) % 40) : 0;
    D.disc(ctx, cx, cy, R, 0, "#e2e8f0"); D.pin(ctx, cx, cy, 6); D.text(ctx, "locked pulley", cx, cy + R + 14, { align: "center", size: 10.5 });
    const aL = Math.PI + (th - Math.PI) / 2, aR = -(th - Math.PI) / 2; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R + 3, -aL, -aR, false); ctx.stroke();
    const end = (a, len) => { const x = cx + (R + 3) * Math.cos(a), y = cy - (R + 3) * Math.sin(a), dx = Math.sin(a) * (a > Math.PI / 2 ? -1 : 1), tx = -Math.sin(a), ty = -Math.cos(a); return [x, y]; };
    const pL = [cx + (R + 3) * Math.cos(aL), cy - (R + 3) * Math.sin(aL)], pR = [cx + (R + 3) * Math.cos(aR), cy - (R + 3) * Math.sin(aR)];
    const tan = (p, a, s) => [p[0] + s * Math.sin(a) * 1, p[1] + s * Math.cos(a)]; const qL = [pL[0] - Math.sin(-aL + Math.PI) * 0 , h - 60 + slipY], qR = [pR[0], h - 60 - slipY];
    ctx.beginPath(); ctx.moveTo(pL[0], pL[1]); ctx.lineTo(pL[0], qL[1]); ctx.moveTo(pR[0], pR[1]); ctx.lineTo(pR[0], qR[1]); ctx.stroke(); ctx.lineWidth = 1;
    D.box(ctx, pL[0] - 18, qL[1], 36, 26, "#475569", "#111"); D.text(ctx, "T₂ " + S.p.T2 + " N", pL[0], qL[1] + 40, { align: "center", size: 11 }); D.box(ctx, pR[0] - 22, qR[1], 44, 34, "#1e293b", "#111"); D.text(ctx, "T₁ " + S.p.T1 + " N", pR[0], qR[1] + 48, { align: "center", size: 11 });
    if (th > Math.PI + 0.01 || th < Math.PI - 0.01) D.text(ctx, "(wrap shown schematically; hanging strands drawn vertical)", 10, h - 8, { size: 10, color: "#6b7280" });
    D.text(ctx, "lap " + S.p.th + "°", cx, cy - R - 16, { align: "center", size: 12, bold: true }); D.text(ctx, S.res.slip ? "BELT SLIPS" : "holding", w - 14, 24, { align: "right", size: 16, bold: true, color: S.res.slip ? "#b91c1c" : "#15803d" });
  },
  readouts: S => [["Lap angle", S.p.th, "°"], ["T₂", S.p.T2, "N"], ["T₁", S.p.T1, "N"], ["Status", S.res.slip ? "slipping" : "holding"]],
  plots: [{ id: "l", title: "ln(T₁/T₂) vs lap angle (your slip readings)", make(S) { const sel = S.rows.filter(r => r[0] === S.p.b && r[4] === "slip"); const pts = sel.map(r => [r[1] * Math.PI / 180, Math.log(r[3] / r[2])]); const f = pts.length > 1 ? VLab.linfit(pts.map(p => p[0]), pts.map(p => p[1])) : null; return { xlabel: "θ (rad)", ylabel: "ln(T₁/T₂)", xlim: [0, 5], y0zero: true, series: [{ name: "readings", type: "scatter", pts }, f ? { name: "fit slope " + f.m.toFixed(3), dash: true, pts: [[0, f.c], [5, f.c + 5 * f.m]] } : null] }; } }],
  record: { cols: ["belt", "θ (°)", "T₂ (N)", "T₁ (N)", "status"], dp: [null, 0, 0, 0, null], row: S => [S.p.b, S.p.th, S.p.T2, S.p.T1, S.res.slip ? "slip" : "hold"], note: "Increase T₁ one step at a time and record the first load that slips." },
  checks: [{ label: "Coefficient of friction μ for the selected belt", unit: "", answer: S => S.res.mu, tol: .06 }, { label: "Slip load T₁ at the current θ and T₂", unit: "N", answer: S => S.res.Ts, tol: .04 }],
  checkNote: "For the V-belt, μ = slope × sin 20°.",
  viva: [["Why does a V-belt transmit more power than a flat belt?", "The wedging action in the groove raises the normal force, multiplying the effective friction by 1/sin β."],
    ["Does the ratio T₁/T₂ depend on pulley diameter?", "No. It depends only on μ and the lap angle (ignoring centrifugal tension)."],
    ["What is creep?", "The slow relative motion of the belt over the pulley caused by the belt stretching differently on the tight and slack sides."],
    ["How is the lap angle increased in practice?", "With an idler pulley, a crossed belt, or larger centre distance."]]
});
