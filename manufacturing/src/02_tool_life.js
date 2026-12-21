VLab.lab({
  id: "tool-life-taylor", no: "2", title: "Tool Wear, Taylor's Tool-Life Equation and Machining Economics", unit: "Unit 1 · Metal cutting", std: true,
  blurb: "Turn steel at several cutting speeds and track flank wear under the toolmaker's microscope. Find Taylor's n and C, then the cutting speed for minimum cost and maximum production.",
  aim: "To determine <b>tool life</b> at different cutting speeds from <b>flank wear</b> measurements, evaluate the constants of <b>Taylor's equation</b> VTⁿ = C, and find the <b>economic cutting speed</b>.",
  theory: `<p>Flank wear VB grows rapidly at first, then steadily, then rapidly again. Tool life T is the cutting time to reach VB = 0.3 mm (ISO criterion).</p>
  <div class="eq">Taylor: VTⁿ = C; &nbsp; log V + n log T = log C (a straight line on log–log axes)</div>
  <div class="eq">Minimum cost: T<sub>c</sub> = (1/n − 1)(t<sub>ct</sub> + C<sub>t</sub>/C<sub>m</sub>) &nbsp;&nbsp; Maximum production: T<sub>p</sub> = (1/n − 1)t<sub>ct</sub></div>
  <p>Tool change time t<sub>ct</sub> = 2 min, tool cost per edge C<sub>t</sub> = ₹150, machine + labour cost C<sub>m</sub> = ₹12/min. Then V = C/Tⁿ.</p>`,
  procedure: ["Pick a cutting speed. Start cutting and pause every minute to measure VB.", "Stop at VB = 0.3 mm and note the tool life.", "Repeat for 3–4 speeds. Plot log V against log T and find n and C.", "Compute the speeds for minimum cost and maximum production."],
  hidden: r => ({ n: r.range(0.2, 0.3), C: r.range(280, 360) }),
  params: [{ id: "V", label: "Cutting speed V", unit: "m/min", min: 100, max: 300, step: 10, value: 180, reset: true }],
  speeds: [10, 30, 100], speed: 30,
  reset(S) { S.t = 0; S.vb = 0; S.hist = [[0, 0]]; },
  compute(S) { if (S.vb === undefined) this.reset(S); const T = Math.pow(S.h.C / S.p.V, 1 / S.h.n), Tc = (1 / S.h.n - 1) * (2 + 150 / 12), Tp = (1 / S.h.n - 1) * 2; S.res = { T, Vc: S.h.C / Math.pow(Tc, S.h.n), Vp: S.h.C / Math.pow(Tp, S.h.n), Tc, Tp }; },
  vbAt(S, tmin) { const T = S.res.T, u = tmin / T; return 0.08 * (1 - Math.exp(-u * 12)) + 0.17 * u + 0.05 * Math.pow(u, 6); },
  step(S, dt) { S.t += dt; const tm = S.t / 60; S.vb = this.vbAt(S, tm); if (S.hist.length < 600) S.hist.push([tm, S.vb]); if (S.vb >= 0.45) S.stop && S.stop(); },
  draw(ctx, w, h, S) { const D = VLab.draw, cx = w * 0.3, cy = h * 0.5, s = Math.min(w * 0.4, h * 0.8); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, s / 2, 0, 7); ctx.fill(); ctx.fillStyle = "#94a3b8"; ctx.fillRect(cx - s * 0.35, cy - s * 0.3, s * 0.7, s * 0.25); const vbpx = S.vb / 0.6 * s * 0.4; ctx.fillStyle = "#e5e7eb"; ctx.fillRect(cx - s * 0.3, cy - s * 0.05, s * 0.6, vbpx); ctx.strokeStyle = "#dc2626"; ctx.beginPath(); ctx.moveTo(cx - s * 0.35, cy - s * 0.05 + 0.3 / 0.6 * s * 0.4); ctx.lineTo(cx + s * 0.35, cy - s * 0.05 + 0.3 / 0.6 * s * 0.4); ctx.stroke(); D.text(ctx, "0.3 mm", cx + s * 0.36, cy - s * 0.05 + 0.3 / 0.6 * s * 0.4, { size: 10, color: "#dc2626" }); D.text(ctx, "toolmaker's microscope: flank wear land", cx, cy - s / 2 - 6, { align: "center", size: 10.5 });
    D.text(ctx, "cutting time " + (S.t / 60).toFixed(2) + " min", w * 0.62, 40, { size: 14, bold: true }); D.text(ctx, "VB = " + S.vb.toFixed(3) + " mm", w * 0.62, 68, { size: 18, bold: true, color: S.vb >= 0.3 ? "#b91c1c" : "#c2410c" }); if (S.vb >= 0.3) D.text(ctx, "tool worn out (VB ≥ 0.3 mm)", w * 0.62, 94, { size: 12, color: "#b91c1c", bold: true }); },
  canvasH: 220,
  readouts: S => [["Cutting speed", S.p.V, "m/min"], ["Cutting time", (S.t / 60).toFixed(2), "min"], ["Flank wear VB", S.vb.toFixed(3), "mm"]],
  plots: [{ id: "w", title: "Wear curve", make: S => ({ xlabel: "time (min)", ylabel: "VB (mm)", series: [{ name: "VB", pts: S.hist }], hlines: [{ y: 0.3, label: "criterion" }] }) }, { id: "t", title: "Taylor plot (your tool lives)", make: S => ({ xlabel: "tool life T (min)", ylabel: "V (m/min)", logx: true, logy: true, series: [{ name: "readings", type: "scatter", pts: S.rows.map(r => [r[1], r[0]]) }] }) }],
  record: { cols: ["V (m/min)", "tool life T (min)"], dp: [0, 2], button: "Record tool life", row: S => S.vb >= 0.3 ? [S.p.V, VLab.meas(S.res.T, .05, .02)] : null, note: "Run until VB reaches 0.3 mm, then record." },
  checks: [{ label: "Taylor exponent n", unit: "", answer: S => S.h.n, tol: .05 }, { label: "Taylor constant C", unit: "m/min", answer: S => S.h.C, tol: .05 }, { label: "Cutting speed for minimum cost", unit: "m/min", answer: S => S.res.Vc, tol: .05 }, { label: "Cutting speed for maximum production", unit: "m/min", answer: S => S.res.Vp, tol: .05 }],
  viva: [["Why does tool life fall steeply with speed?", "Higher speed raises cutting temperature, which accelerates diffusion and abrasive wear."],
    ["What do typical n values tell you?", "HSS ≈ 0.1–0.15, carbide ≈ 0.2–0.3, ceramics ≈ 0.4–0.6: larger n means life is less sensitive to speed."],
    ["Why is the maximum-production speed higher than the minimum-cost speed?", "It ignores tool cost, so it accepts shorter tool life."],
    ["What is crater wear?", "Wear on the rake face from chip sliding and diffusion at high temperature."]]
});
