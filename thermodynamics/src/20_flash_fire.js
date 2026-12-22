VLab.lab({
  id: "flash-fire-point", no: "20", title: "Flash and Fire Point (Pensky–Martens Closed Cup)", unit: "Unit 5 · Refrigeration, psychrometry and compressors", std: true,
  blurb: "Heat a fuel sample steadily and dip the test flame at every degree. Spot the first flash and the sustained fire.",
  aim: "To determine the <b>flash point</b> and <b>fire point</b> of a fuel or lubricating oil with the Pensky–Martens closed-cup apparatus.",
  theory: `<p>The sample is heated at about 5–6 °C per minute while being stirred. At every 1 °C rise the stirring stops and a small test flame is dipped into the vapour space.</p>
  <div class="eq">Flash point: the lowest temperature at which the vapour ignites momentarily (a brief blue flash)</div>
  <div class="eq">Fire point: the lowest temperature at which the vapour keeps burning for at least 5 s (open cup, lid removed), usually 5–20 °C above the flash point</div>
  <p class="note">The flash point governs safe storage and transport: fuels with a flash point below about 23 °C are highly flammable. Lubricating oils have high flash points (above 200 °C).</p>
  <p><b>Choices:</b> at low barometric pressure (a hill station, or a stormy day) the liquid vaporises more readily and flashes at a lower temperature; the standard correction is T<sub>c</sub> = T<sub>obs</sub> + 0.25(101.3 − p<sub>b</sub>) with p<sub>b</sub> in kPa. Heating too fast lets the bulk thermometer lag the surface vapour, so the reading overshoots — the standard rate is 5–6 °C/min.</p>`,
  procedure: ["Fill the cup with the sample and start heating.", "From well below the expected flash point, press <b>Apply test flame</b> at every 1 °C rise.", "Note the temperature of the first flash. Then open the lid and continue for the fire point.", "Repeat with a fresh sample and report the mean."],
  hidden: r => ({ f: { kero: r.range(38, 46), diesel: r.range(52, 68), lube: r.range(200, 225) }, d: { kero: r.range(8, 14), diesel: r.range(8, 15), lube: r.range(15, 25) } }),
  params: [{ id: "s", label: "Sample", type: "seg", options: [["kero", "Kerosene"], ["diesel", "Diesel"], ["lube", "Lubricating oil"]], value: "diesel", reset: true }, { id: "lid", label: "Lid", type: "seg", options: [["closed", "Closed cup"], ["open", "Lid open (fire point)"]], value: "closed" },
    { id: "rt", label: "Heating rate", type: "seg", options: [["2.5", "2.5 °C/min"], ["5.5", "5.5 °C/min (standard)"], ["12", "12 °C/min (too fast)"]], value: "5.5", reset: true },
    { id: "pb", label: "Barometric pressure", unit: "kPa", min: 80, max: 104, step: 0.5, value: 101.3 }],
  speeds: [1, 5, 15], speed: 5, timeLabel: false,
  reset(S) { S.t = 0; S.T = 28; S.flash = 0; S.fire = 0; },
  compute(S) { if (S.T === undefined) this.reset(S); const Tf = S.h.f[S.p.s], Tfi = Tf + S.h.d[S.p.s]; S.res = { Tf, Tfi }; },
  step(S, dt) { S.t += dt; S.T += dt * (+S.p.rt / 60); S.flash = Math.max(0, S.flash - dt); },
  shift(S) { return -0.25 * (101.3 - S.p.pb) + 0.6 * (+S.p.rt - 5.5); },
  test(S) { const r = S.res, sh = this.shift(S); let out = "nothing"; if (S.p.lid === "open" ? S.T >= r.Tfi + sh : false) { S.fire = 1; out = "FIRE (sustained)"; } else if (S.T >= r.Tf + sh - (S.p.lid === "open" ? 3 : 0)) { S.flash = 1.5; out = "flash"; } return out; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.3, cy = h * 0.6;
    D.box(ctx, cx - 50, cy - 30, 100, 70, "#a16207", "#111", 2); ctx.fillStyle = S.p.s === "lube" ? "#78350f" : "#fcd34d"; ctx.fillRect(cx - 46, cy - 10, 92, 46);
    if (S.p.lid === "closed") D.box(ctx, cx - 54, cy - 40, 108, 10, "#475569");
    D.flame(ctx, cx, cy + 80, 14, S.t); D.text(ctx, "heater", cx, cy + 92, { align: "center", size: 10.5 });
    D.flame(ctx, cx + 70, cy - 50, 4, S.t);
    if (S.flash > 0) { ctx.fillStyle = `rgba(59,130,246,${0.6 * S.flash / 1.5})`; ctx.beginPath(); ctx.ellipse(cx, cy - 20, 50, 16, 0, 0, 7); ctx.fill(); }
    if (S.fire) D.flame(ctx, cx, cy - 12, 22, S.t);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 20, 10); ctx.lineTo(cx - 20, cy + 10); ctx.stroke(); ctx.lineWidth = 1;
    const x = w * 0.6; D.text(ctx, "Thermometer", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, S.T.toFixed(1) + " °C", x, 68, { size: 24, bold: true, color: "#c2410c" }); D.text(ctx, "heating ≈ 5.5 °C/min", x, 96, { size: 12 });
  },
  readouts: S => [["Sample T", S.T.toFixed(1), "°C"], ["Lid", S.p.lid], ["Sample", { kero: "kerosene", diesel: "diesel", lube: "lubricating oil" }[S.p.s]]],
  record: { cols: ["T (°C)", "lid", "observation", "p<sub>b</sub> (kPa)", "rate"], dp: [1, null, null, 1, 1], button: "Apply test flame", row: S => [+S.T.toFixed(1), S.p.lid, S.cfg.test(S), S.p.pb, +S.p.rt] },
  checks: [{ label: "Observed flash point (at this pressure and heating rate)", unit: "°C", answer: S => S.res.Tf + S.cfg.shift(S), tol: 2, abs: true }, { label: "Flash point corrected to 101.3 kPa: T<sub>obs</sub> + 0.25(101.3 − p<sub>b</sub>)", unit: "°C", answer: S => S.res.Tf + 0.6 * (+S.p.rt - 5.5), tol: 2, abs: true }, { label: "Fire point of the current sample", unit: "°C", answer: S => S.res.Tfi, tol: 3, abs: true }],
  checkNote: "Tip: for lubricating oil, use × 15 speed to reach 200 °C.",
  viva: [["Why is the closed-cup flash point lower than the open-cup value?", "Vapour accumulates under the lid instead of dispersing, so a flammable mixture forms at a lower temperature."],
    ["Why must the heating rate be controlled?", "Too fast a rate gives high readings, because the vapour concentration lags behind the liquid temperature."],
    ["Why is a high flash point required for lubricating oils?", "They work against hot engine parts. A low flash point would risk fire and mean excessive vaporisation losses."],
    ["What is the difference between flash point and auto-ignition temperature?", "Flash point needs an external flame. Auto-ignition is the temperature at which the vapour ignites on its own."]]
});
