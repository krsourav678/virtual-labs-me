VLab.lab({
  id: "temperature-sensor-calibration", no: "2", title: "Calibration of a Thermocouple and an RTD", unit: "Unit 1 · Properties of substances",
  blurb: "Type K thermocouple and Pt100 RTD in a calibration bath against a reference thermometer. Seebeck coefficient, α of the RTD and cold-junction compensation.",
  aim: "To calibrate a <b>type K thermocouple</b> and a <b>Pt100 resistance thermometer</b> against a reference thermometer, and to find the Seebeck coefficient, the RTD's temperature coefficient α, and the effect of the cold-junction temperature.",
  theory: `<p>Both sensors sit in a stirred calibration bath (water up to 95 °C, oil beyond) next to a reference platinum thermometer.</p>
  <div class="eq">Thermocouple: E = f(T<sub>hot</sub>) − f(T<sub>cold</sub>), &nbsp; Seebeck coefficient S = dE/dT ≈ 41 μV/°C (type K)</div>
  <div class="eq">RTD: R = R₀(1 + αT) approximately, &nbsp; α = (R₁₀₀ − R₀)/(100 R₀) ≈ 0.00385 /°C (Pt100, R₀ = 100 Ω)</div>
  <p>With the cold junction in an ice bath (0 °C) the emf gives T directly from standard tables. With the cold junction at room temperature, the reading is low by f(T<sub>room</sub>). You can find that offset from the calibration line.</p>
  <p><b>Thermocouple types:</b> type J (iron–constantan) gives the largest output (≈ 54 μV/°C) but the iron rusts; type T (copper–constantan) is the most accurate at low temperatures; type K (≈ 41 μV/°C) is the general-purpose choice up to 1200 °C. Each has its own reference table (NIST ITS-90 polynomials), so always convert with the table for the type you are using.</p>`,
  procedure: ["Put the cold junction in the ice bath. Set the bath to 6–8 temperatures between 0 and 300 °C, recording T<sub>ref</sub>, E and R.", "Move the cold junction to room temperature and repeat a few points.", "Plot E and R against T. Find S near 100 °C, α of the RTD and the room temperature."],
  hidden: r => ({ Troom: r.range(24, 31), a: r.range(0.00381, 0.00389), R0: r.range(99.9, 100.1), off: r.range(-0.03, 0.03) }),
  params: [{ id: "T", label: "Bath temperature setpoint", unit: "°C", min: 0, max: 300, step: 5, value: 100 }, { id: "cj", label: "Cold junction", type: "seg", options: [["ice", "Ice bath (0 °C)"], ["room", "Room (not compensated)"]], value: "ice" },
    { id: "ty", label: "Thermocouple type", type: "seg", options: [["K", "K (chromel–alumel)"], ["J", "J (iron–constantan)"], ["T", "T (copper–constantan)"]], value: "K" }],
  E(T) { return 0.039450 * T + 2.0e-5 * T * T * (1 - T / 300) * 0.9 - 0.0000002 * 0; },
  emfK(T) { const a = 0.041085, b = -9.4e-6, c = 1.31e-8; return a * T + b * T * T + c * T ** 3; },
  emfJ(T) { return 5.0381187815e-2 * T + 3.0475836930e-5 * T * T - 8.5681065720e-8 * T ** 3 + 1.3228195295e-10 * T ** 4; },
  emfT(T) { return 3.8748106364e-2 * T + 3.3292227880e-5 * T * T + 2.0618243404e-7 * T ** 3 - 2.1882256846e-9 * T ** 4 + 1.0996880928e-11 * T ** 5; },
  emf(S, T) { return S.p.ty === "J" ? this.emfJ(T) : S.p.ty === "T" ? this.emfT(T) : this.emfK(T); },
  compute(S) { const T = S.p.T, Tc = S.p.cj === "ice" ? 0 : S.h.Troom; S.res = { E: this.emf(S, T) - this.emf(S, Tc) + S.h.off, R: S.h.R0 * (1 + S.h.a * T - 5.775e-7 * T * T), S: (this.emf(S, T + 0.5) - this.emf(S, T - 0.5)) * 1000 }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, bx = 40, by = 40, bw = w * 0.35, bh = h - 70;
    D.box(ctx, bx, by, bw, bh, S.p.T > 95 ? "rgba(217,119,6,.35)" : "rgba(59,130,246,.3)", "#475569", 2); D.text(ctx, (S.p.T > 95 ? "oil" : "water") + " bath " + S.p.T + " °C", bx + 4, by - 10, { size: 11 });
    [[bx + bw * 0.25, "ref"], [bx + bw * 0.5, "TC"], [bx + bw * 0.75, "RTD"]].forEach(([x, l]) => { ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, by + bh - 30); ctx.stroke(); ctx.lineWidth = 1; D.text(ctx, l, x, by + bh - 16, { align: "center", size: 11 }); });
    D.box(ctx, bx + bw + 30, by + 20, 60, 50, S.p.cj === "ice" ? "#e0f2fe" : "#fef3c7", "#475569"); D.text(ctx, S.p.cj === "ice" ? "ice 0 °C" : "room", bx + bw + 60, by + 45, { align: "center", size: 11 }); D.text(ctx, "cold junction", bx + bw + 60, by + 82, { align: "center", size: 10, color: "#6b7280" });
    const x = w * 0.68; D.text(ctx, "Reference thermometer", x, 40, { size: 12, color: "#6b7280" }); D.text(ctx, S.p.T.toFixed(2) + " °C", x, 62, { size: 16, bold: true });
    D.text(ctx, "Millivoltmeter", x, 92, { size: 12, color: "#6b7280" }); D.text(ctx, r.E.toFixed(3) + " mV", x, 114, { size: 18, bold: true, color: "#c2410c" });
    D.text(ctx, "Ohmmeter (RTD)", x, 144, { size: 12, color: "#6b7280" }); D.text(ctx, r.R.toFixed(2) + " Ω", x, 166, { size: 18, bold: true, color: "#1d4ed8" });
  },
  readouts: S => [["T<sub>ref</sub>", S.p.T, "°C"], ["Thermocouple emf", S.res.E.toFixed(3), "mV"], ["RTD resistance", S.res.R.toFixed(2), "Ω"], ["Cold junction", S.p.cj === "ice" ? "0 °C" : "room"]],
  plots: [{ id: "e", title: "Thermocouple emf vs temperature", make: S => ({ xlabel: "T_ref (°C)", ylabel: "E (mV)", series: [{ name: "ice cold junction", type: "scatter", pts: S.rows.filter(r => r[1] === "ice").map(r => [r[0], r[2]]) }, { name: "room cold junction", type: "scatter", marker: "square", pts: S.rows.filter(r => r[1] === "room").map(r => [r[0], r[2]]) }], y0zero: true }) },
    { id: "r", title: "RTD resistance vs temperature", make: S => ({ xlabel: "T_ref (°C)", ylabel: "R (Ω)", series: [{ name: "RTD", type: "scatter", pts: S.rows.map(r => [r[0], r[3]]) }] }) }],
  record: { cols: ["T<sub>ref</sub> (°C)", "cold jn.", "E (mV)", "R (Ω)", "type"], dp: [1, null, 3, 2, null], row: S => [VLab.meas(S.p.T, 0.03, 0.01), S.p.cj, VLab.meas(S.res.E, 0.003, 0.001), VLab.meas(S.res.R, 0.01, 0.01), S.p.ty] },
  checks: [{ label: "Seebeck coefficient at 100 °C (selected type)", unit: "μV/°C", answer: S => (S.cfg.emf(S, 100.5) - S.cfg.emf(S, 99.5)) * 1000, tol: .05 },
    { label: "α of your RTD (0–100 °C)", unit: "1/°C", answer: S => ((1 + S.h.a * 100 - 5.775e-3) - 1) / 100, tol: .02 },
    { label: "Room (cold-junction) temperature", unit: "°C", answer: S => S.h.Troom, tol: 1.5, abs: true }],
  viva: [["Why must the cold junction be at a known temperature?", "A thermocouple measures only the difference between its two junctions. Without a known reference the hot-junction temperature is ambiguous."],
    ["Why is an RTD more accurate but slower than a thermocouple?", "Platinum's resistance is very stable and nearly linear, but the element is bulkier, so it responds more slowly."],
    ["What is the law of intermediate metals?", "Inserting a third metal into the circuit doesn't change the emf if both of its junctions are at the same temperature, so copper meter leads are fine."],
    ["Why use a 3- or 4-wire RTD connection?", "To cancel the resistance of the lead wires, which would otherwise read as extra temperature."]]
});
