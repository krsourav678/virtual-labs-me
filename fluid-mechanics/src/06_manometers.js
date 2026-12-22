VLab.lab({
  id: "manometers", no: "6", title: "Pressure Measurement with Manometers", unit: "Unit 2 · Fluid statics",
  blurb: "Measure the pressure in an air duct with water and mercury U-tubes and an inclined manometer. Compare sensitivity and reading error.",
  aim: "To measure the gauge pressure in an air duct with different manometers, and to compare their <b>sensitivity</b> and <b>reading accuracy</b>.",
  theory: `<p>A manometer balances an unknown pressure against a column of liquid. For an air duct the weight of the air column is negligible:</p>
  <div class="eq">U-tube: p = ρ<sub>m</sub> g h &nbsp;&nbsp; (h = difference between the two limbs)</div>
  <div class="eq">Inclined (angle α, reading l along the tube, reservoir large): p = ρ<sub>m</sub> g l sin α</div>
  <div class="eq">Sensitivity ∝ 1/(ρ<sub>m</sub> sin α): low density and a small angle stretch the scale</div>
  <p>Each scale can only be read to 1 mm, so the relative error is about 1 mm / reading. A small pressure on a mercury U-tube gives a tiny, inaccurate reading.</p>
  <p><b>Choices:</b> a lighter manometer liquid (kerosene) gives a larger, more readable deflection for the same pressure; a heavier one (CCl₄ or mercury) suits larger pressures. If the manometer is not zeroed before the fan is started, every reading carries a fixed offset — at low pressure that can be a 20–50% error. Always read the zero first.</p>`,
  procedure: ["Set the fan speed: this sets the duct pressure (unknown to you).", "Read each manometer in turn and record it.", "Compute p from each reading and compare them.", "Find which manometer gives the smallest relative error at low and at high pressure."],
  hidden: r => ({ k: r.range(0.9, 1.1) }),
  RM: { w: 1000, k: 800, c: 1590 },
  params: [{ id: "fan", label: "Fan speed", unit: "%", min: 5, max: 100, step: 1, value: 40 },
    { id: "type", label: "Manometer", type: "seg", options: [["water", "Water U-tube"], ["hg", "Mercury U-tube"], ["inc", "Inclined (water)"]], value: "water" },
    { id: "al", label: "Inclination α (inclined)", unit: "°", min: 5, max: 60, step: 1, value: 15 },
    { id: "mf", label: "Liquid in water-type manometers", type: "seg", options: [["w", "Water (1000)"], ["k", "Kerosene (800)"], ["c", "CCl₄ (1590)"]], value: "w" },
    { id: "z", label: "Zero setting", type: "seg", options: [["ok", "Zeroed"], ["off", "Not zeroed (+3 mm)"]], value: "ok" }],
  compute(S) { const p = 1800 * (S.p.fan / 100) ** 2 * S.h.k; const g = 9.81; const rm = this.RM[S.p.mf]; S.res = { p, rm, hw: p / (rm * g) * 1000, hhg: p / (13600 * g) * 1000, li: p / (rm * g * Math.sin(S.p.al * Math.PI / 180)) * 1000 }; S.res.read = (S.p.type === "water" ? S.res.hw : S.p.type === "hg" ? S.res.hhg : S.res.li) + (S.p.z === "off" ? 3 : 0); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res;
    D.box(ctx, 10, 30, w * 0.35, 40, "#e2e8f0", "#475569", 2); D.text(ctx, "air duct", 20, 50, { size: 12 });
    for (let k = 0; k < 4; k++) D.arrow(ctx, 30 + k * 40 + (S.t * 60 % 40), 62, 52 + k * 40 + (S.t * 60 % 40), 62, "rgba(37,99,235,.5)", 1.5, 5);
    const x0 = w * 0.45, base = h - 40, sc = Math.min(1.6, (h - 120) / 200);
    ctx.strokeStyle = "#475569"; ctx.beginPath(); ctx.moveTo(w * 0.2, 70); ctx.lineTo(w * 0.2, 90); ctx.lineTo(x0, 90); ctx.stroke();
    const col = S.p.type === "hg" ? "#94a3b8" : "rgba(37,99,235,.6)";
    if (S.p.type !== "inc") {
      const hh = Math.min(r.read * sc, base - 110), y0 = base - 60;
      ctx.fillStyle = col; ctx.fillRect(x0 - 8, y0 + hh / 2, 16, base - y0 - hh / 2); ctx.fillRect(x0 + 52, y0 - hh / 2, 16, base - y0 + hh / 2); ctx.fillRect(x0 - 8, base - 8, 76, 8);
      ctx.strokeStyle = "#111"; ctx.strokeRect(x0 - 8, 90, 16, base - 90); ctx.strokeRect(x0 + 52, 60, 16, base - 60);
      for (let i = 0; i <= 10; i++) { const y = y0 - 100 * sc / 2 + i * 10 * sc; ctx.beginPath(); ctx.moveTo(x0 + 72, y); ctx.lineTo(x0 + (i % 5 ? 78 : 84), y); ctx.stroke(); }
      D.text(ctx, "h = " + r.read.toFixed(1) + " mm", x0 + 90, y0, { size: 14, bold: true, color: "#c2410c" });
    } else {
      const a = S.p.al * Math.PI / 180, L = Math.min(w * 0.45, 300), ox = x0, oy = base;
      D.box(ctx, ox - 30, oy - 30, 40, 30, col, "#111");
      ctx.strokeStyle = "#111"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ox + 10, oy - 6); ctx.lineTo(ox + 10 + L * Math.cos(a), oy - 6 - L * Math.sin(a)); ctx.stroke();
      const lr = Math.min(r.li, 300) / 300 * L; ctx.strokeStyle = "rgba(37,99,235,.9)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ox + 10, oy - 6); ctx.lineTo(ox + 10 + lr * Math.cos(a), oy - 6 - lr * Math.sin(a)); ctx.stroke(); ctx.lineWidth = 1;
      D.text(ctx, "l = " + (r.li > 300 ? "off scale" : r.li.toFixed(1) + " mm"), ox + 30, oy - 70, { size: 14, bold: true, color: r.li > 300 ? "#b91c1c" : "#c2410c" });
      D.text(ctx, "α = " + S.p.al + "°  (scale 300 mm)", ox + 30, oy - 50, { size: 11 });
    }
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Fan speed", S.p.fan, "%"], ["Manometer", ({ water: "water U-tube", hg: "mercury U-tube", inc: "inclined, α " + S.p.al + "°" })[S.p.type]], ["Reading", S.p.type === "inc" && S.res.li > 300 ? "off scale" : S.res.read.toFixed(1), "mm"]],
  plots: [{ id: "e", title: "Relative reading error (±0.5 mm) vs duct pressure", make(S) { const ps = VLab.linspace(10, 2000, 100), g = 9.81, s = Math.sin(S.p.al * Math.PI / 180); return { xlabel: "p (Pa)", ylabel: "error (%)", logy: true, series: [{ name: "water U-tube", pts: ps.map(p => [p, 50 / (p / (1000 * g) * 1000)]) }, { name: "mercury U-tube", pts: ps.map(p => [p, 50 / (p / (13600 * g) * 1000)]) }, { name: "inclined " + S.p.al + "°", pts: ps.map(p => [p, p / (1000 * g * s) * 1000 > 300 ? NaN : 50 / (p / (1000 * g * s) * 1000)]) }], vlines: [{ x: S.res.p, label: "now" }] }; } }],
  record: { cols: ["fan %", "manometer", "α (°)", "reading (mm)", "liquid", "zero"], dp: [0, null, 0, 1, null, null], row: S => (S.p.type === "inc" && S.res.li > 300) ? null : [S.p.fan, S.p.type, S.p.type === "inc" ? S.p.al : "—", VLab.meas(S.res.read, 0.25, 0.5), S.p.type === "hg" ? "Hg" : S.p.mf, S.p.z === "off" ? "not zeroed" : "zeroed"] },
  checks: [{ label: "Pressure calculated from your last reading (taking the reading as read)", unit: "Pa", answer: S => { const r = S.rows.at(-1); if (!r) return NaN; const rm = r[1] === "hg" ? 13600 : S.cfg.RM[r[4]]; return rm * 9.81 * r[3] / 1000 * (r[1] === "inc" ? Math.sin(r[2] * Math.PI / 180) : 1); }, tol: .04 },
    { label: "True duct gauge pressure at the current fan speed", unit: "Pa", answer: S => S.res.p, tol: .03 }],
  viva: [["Why is mercury used for large pressures?", "Its high density keeps the column short enough to fit on the board."],
    ["How does an inclined manometer increase sensitivity?", "The same vertical rise h is spread along l = h/sin α of tube, so it can be read more precisely."],
    ["Why may the reservoir level change be ignored in the inclined manometer?", "The reservoir is much wider than the tube, so its level drop is tiny. Exact formulas add (a/A) to sin α."],
    ["What is the difference between gauge and absolute pressure?", "Gauge pressure is measured relative to atmospheric; absolute = gauge + atmospheric."]]
});
