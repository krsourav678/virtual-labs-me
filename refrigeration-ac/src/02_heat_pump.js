VLab.lab({
  id: "heat-pump-test", no: "2", title: "Water-to-Water Heat Pump Test Rig", unit: "Unit 1 · Refrigeration cycles", std: true,
  blurb: "A heat pump lifts heat from a cold-water circuit to a hot-water circuit. Measure flows, temperatures and the energy meter, find COP for heating and cooling, and see COP fall as the lift increases.",
  aim: "To determine the <b>coefficient of performance</b> of a <b>heat pump</b> for heating and cooling, and to study its variation with source and sink temperatures.",
  theory: `<div class="eq">Q<sub>H</sub> = ṁ<sub>h</sub>c<sub>p</sub>(T<sub>h,out</sub> − T<sub>h,in</sub>), &nbsp; Q<sub>L</sub> = ṁ<sub>c</sub>c<sub>p</sub>(T<sub>c,in</sub> − T<sub>c,out</sub>)</div>
  <div class="eq">COP<sub>HP</sub> = Q<sub>H</sub>/W, &nbsp; COP<sub>R</sub> = Q<sub>L</sub>/W, &nbsp; energy balance Q<sub>H</sub> ≈ Q<sub>L</sub> + W (minus losses)</div>
  <p>The compressor input W is read from the energy meter. Both water flows are 12 L/min.</p>`,
  procedure: ["Set the source (cold-side) inlet temperature and the sink (hot-side) inlet temperature.", "At steady state, record all four water temperatures and the energy-meter time for 10 revolutions (600 rev/kWh).", "Compute Q<sub>H</sub>, Q<sub>L</sub>, W and both COPs.", "Repeat at other temperatures; plot COP against the temperature lift."],
  hidden: r => ({ k: r.range(0.42, 0.5), loss: r.range(0.03, 0.07) }),
  params: [{ id: "Ts", label: "Source water inlet", unit: "°C", min: 5, max: 30, step: 1, value: 15 }, { id: "Tk", label: "Sink water inlet", unit: "°C", min: 25, max: 55, step: 1, value: 35 }],
  compute(S) { const m = 12 / 60, cp = 4.186, Te = S.p.Ts - 8, Tc = S.p.Tk + 8, carnot = (Tc + 273.15) / (Tc - Te), copH = 1 + (carnot - 1) * S.h.k, W = 1.2 * (1 + 0.012 * (Tc - Te - 30)), QH = copH * W * (1 - S.h.loss), QL = (copH - 1) * W; S.res = { W, QH, QL, Tho: S.p.Tk + QH / (m * cp), Tco: S.p.Ts - QL / (m * cp), copH: QH / W, copR: QL / W, t10: 10 * 3600 / (600 * W) }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.35, cy = h / 2; D.box(ctx, cx - 140, cy - 40, 80, 80, "#bfdbfe", "#1e3a8a"); D.text(ctx, "evaporator", cx - 100, cy + 52, { align: "center", size: 10.5 }); D.box(ctx, cx + 60, cy - 40, 80, 80, "#fecaca", "#991b1b"); D.text(ctx, "condenser", cx + 100, cy + 52, { align: "center", size: 10.5 }); D.box(ctx, cx - 25, cy - 70, 50, 40, "#475569"); D.text(ctx, "comp.", cx, cy - 50, { align: "center", size: 10, color: "#fff" });
    D.text(ctx, "in " + S.p.Ts + " → out " + q.Tco.toFixed(2) + " °C", cx - 100, cy - 54, { align: "center", size: 11, bold: true, color: "#1d4ed8" }); D.text(ctx, "in " + S.p.Tk + " → out " + q.Tho.toFixed(2) + " °C", cx + 100, cy - 54, { align: "center", size: 11, bold: true, color: "#b91c1c" }); D.text(ctx, "energy meter: 10 rev in " + q.t10.toFixed(1) + " s", 12, h - 12, { size: 12, bold: true }); },
  canvasH: 200,
  readouts: S => [["Cold side out", S.res.Tco.toFixed(2), "°C"], ["Hot side out", S.res.Tho.toFixed(2), "°C"], ["Energy meter, 10 rev", S.res.t10.toFixed(1), "s"]],
  plots: [{ id: "c", title: "COP (heating) vs temperature lift (your readings)", make: S => ({ xlabel: "sink in − source in (K)", ylabel: "COP_HP", series: [{ name: "readings", type: "scatter", pts: S.rows.map(r => { const W = 10 * 3600 / (600 * r[5]), QH = 0.2 * 4.186 * (r[4] - r[1]); return [r[1] - r[0], QH / W]; }) }] }) }],
  record: { cols: ["Tₛ in", "Tₖ in", "Tc out", "—", "Th out", "t₁₀ (s)"], dp: [0, 0, 2, null, 2, 1], row: S => [S.p.Ts, S.p.Tk, VLab.meas(S.res.Tco, .05, .05), "", VLab.meas(S.res.Tho, .05, .05), VLab.meas(S.res.t10, .1, .2)] },
  checks: [{ label: "COP for heating", unit: "", answer: S => S.res.copH, tol: .03 }, { label: "COP for cooling", unit: "", answer: S => S.res.copR, tol: .04 }, { label: "Heat lost from the rig (Qₗ + W − Qₕ)", unit: "kW", answer: S => S.res.QL + S.res.W - S.res.QH, tol: .15 }],
  viva: [["Why is COP<sub>HP</sub> = COP<sub>R</sub> + 1 ideally?", "All the compressor work also ends up as heat delivered to the hot side."],
    ["Why is a heat pump better than an electric heater?", "It delivers 3–4 kW of heat per kW of electricity by moving heat from the environment."],
    ["Why does COP fall in cold weather?", "The temperature lift between source and sink increases."],
    ["What is a reversible heat pump?", "One with a four-way valve that swaps the roles of the two heat exchangers, for heating or cooling."]]
});
