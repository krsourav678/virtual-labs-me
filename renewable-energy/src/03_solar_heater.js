VLab.lab({
  id: "flat-plate-collector", no: "3", title: "Flat-Plate Solar Water Heater: Efficiency Curve", unit: "Unit 1 · Solar energy", std: true,
  blurb: "Run water through a flat-plate collector at steady conditions and measure inlet and outlet temperatures. Build the Hottel–Whillier efficiency line and find F<sub>R</sub>(τα) and F<sub>R</sub>U<sub>L</sub>.",
  aim: "To determine the <b>instantaneous efficiency</b> of a flat-plate solar collector at different inlet temperatures and obtain its <b>Hottel–Whillier–Bliss</b> characteristic.",
  theory: `<div class="eq">Useful gain Q<sub>u</sub> = ṁc<sub>p</sub>(T<sub>o</sub> − T<sub>i</sub>) = A<sub>c</sub>F<sub>R</sub>[G(τα) − U<sub>L</sub>(T<sub>i</sub> − T<sub>a</sub>)]</div>
  <div class="eq">Efficiency η = Q<sub>u</sub>/(A<sub>c</sub>G) = F<sub>R</sub>(τα) − F<sub>R</sub>U<sub>L</sub>(T<sub>i</sub> − T<sub>a</sub>)/G</div>
  <p>Plotting η against (T<sub>i</sub> − T<sub>a</sub>)/G gives a straight line: intercept F<sub>R</sub>(τα) (optical efficiency) and slope −F<sub>R</sub>U<sub>L</sub>. Collector area 2 m².</p>`,
  procedure: ["Set the flow rate. Adjust the inlet temperature with the tank heater.", "At steady state, record G, T<sub>a</sub>, T<sub>i</sub> and T<sub>o</sub>.", "Compute η and (T<sub>i</sub> − T<sub>a</sub>)/G. Repeat for 5–6 inlet temperatures.", "Fit the line and find F<sub>R</sub>(τα) and F<sub>R</sub>U<sub>L</sub>. Try a double glazing cover."],
  hidden: r => ({ ta: r.range(0.7, 0.78), UL: r.range(5.5, 7.5) }),
  params: [{ id: "G", label: "Irradiance G", unit: "W/m²", min: 400, max: 1000, step: 50, value: 850 }, { id: "Ti", label: "Inlet temperature", unit: "°C", min: 25, max: 85, step: 1, value: 40 }, { id: "m", label: "Flow rate", unit: "kg/min", min: 0.5, max: 3, step: 0.1, value: 1.5 }, { id: "gl", label: "Glazing", type: "seg", options: [["1", "Single"], ["2", "Double"]], value: "1" }],
  compute(S) { const Ta = 30, A = 2, m = S.p.m / 60, cp = 4186, F = 0.92, ta = S.h.ta * (S.p.gl === "2" ? 0.9 : 1), UL = S.h.UL * (S.p.gl === "2" ? 0.62 : 1), Qu = Math.max(0, A * F * (S.p.G * ta - UL * (S.p.Ti - Ta))), To = S.p.Ti + Qu / (m * cp); S.res = { Ta, Qu, To, eta: Qu / (A * S.p.G), x: (S.p.Ti - Ta) / S.p.G, FRta: F * ta, FRUL: F * UL }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 30, y0 = 30, W = w * 0.4, H = h - 60; ctx.save(); ctx.translate(x0, y0); D.box(ctx, 0, 0, W, H, "#1e293b", "#111"); for (let i = 0; i < 8; i++) { const x = 12 + i * (W - 24) / 7; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, H - 10); ctx.stroke(); } ctx.lineWidth = 1; ctx.fillStyle = "rgba(186,230,253,.25)"; ctx.fillRect(0, 0, W, H); ctx.restore();
    D.text(ctx, "T_i = " + S.p.Ti.toFixed(1) + " °C", x0, y0 + H + 18, { size: 12, bold: true, color: "#2563eb" }); D.text(ctx, "T_o = " + q.To.toFixed(2) + " °C", x0 + W - 90, y0 - 10, { size: 12, bold: true, color: "#dc2626" });
    const x = w * 0.55; D.text(ctx, "Pyranometer " + S.p.G + " W/m²", x, 34, { size: 13 }); D.text(ctx, "Ambient " + q.Ta + " °C", x, 58, { size: 13 }); D.text(ctx, "Useful gain " + q.Qu.toFixed(0) + " W", x, 86, { size: 15, bold: true, color: "#c2410c" }); },
  canvasH: 220,
  readouts: S => [["Outlet temperature", S.res.To.toFixed(2), "°C"], ["Useful heat gain", S.res.Qu.toFixed(0), "W"], ["Efficiency", (100 * S.res.eta).toFixed(1), "%"]],
  plots: [{ id: "e", title: "Efficiency vs (Tᵢ − Tₐ)/G (your readings)", make: S => ({ xlabel: "(Ti − Ta)/G (m²K/W)", ylabel: "η", ylim: [0, 0.8], series: [{ name: "readings", type: "scatter", pts: S.rows.filter(r => r[4] === S.p.gl).map(r => [(r[1] - 30) / r[0], r[3] / 60 * 4186 * (r[2] - r[1]) / (2 * r[0])]) }] }) }],
  record: { cols: ["G", "Tᵢ", "Tₒ", "ṁ (kg/min)", "glazing"], dp: [0, 1, 2, 1, null], row: S => [S.p.G, S.p.Ti, VLab.meas(S.res.To, .05, .05), S.p.m, S.p.gl] },
  checks: [{ label: "Optical efficiency F<sub>R</sub>(τα)", unit: "", answer: S => S.res.FRta, tol: .03 }, { label: "Loss coefficient F<sub>R</sub>U<sub>L</sub>", unit: "W/m²K", answer: S => S.res.FRUL, tol: .06 }, { label: "Efficiency at the current point", unit: "%", answer: S => 100 * S.res.eta, tol: .03 }],
  viva: [["Why does efficiency fall as the inlet temperature rises?", "Heat losses grow with the plate–ambient temperature difference."],
    ["What does double glazing trade off?", "Lower heat loss (smaller U<sub>L</sub>) but lower transmittance (smaller τα)."],
    ["What is the stagnation temperature?", "The plate temperature at zero flow, where all absorbed energy is lost: η = 0."],
    ["What is F<sub>R</sub>?", "The heat-removal factor: the ratio of actual gain to the gain if the whole plate were at the inlet temperature."]]
});
