VLab.lab({
  id: "exergy", no: "10", title: "Exergy (Availability) and Second-Law Efficiency", unit: "Unit 3 · Second law and entropy",
  blurb: "How much work can a hot block, a hot gas or a heat source actually deliver? Exergy, exergy destruction and why electric heaters score badly.",
  aim: "To calculate the <b>exergy</b> (maximum useful work) of heat, of a hot body and of a flowing stream relative to the dead state, and to compare <b>first-law</b> and <b>second-law efficiencies</b> of space-heating options.",
  theory: `<div class="eq">Exergy of heat Q from a source at T: X<sub>Q</sub> = Q(1 − T₀/T)</div>
  <div class="eq">Exergy of a hot body (closed, incompressible): X = mc[(T − T₀) − T₀ ln(T/T₀)]</div>
  <div class="eq">Flow exergy of an ideal-gas stream: ψ = c<sub>p</sub>[(T − T₀) − T₀ ln(T/T₀)] + RT₀ ln(p/p₀)</div>
  <div class="eq">Exergy destroyed: X<sub>dest</sub> = T₀ S<sub>gen</sub> &nbsp;&nbsp; η<sub>II</sub> = exergy recovered / exergy supplied</div>
  <p>Heating a room at T<sub>room</sub> needs heat Q, whose exergy is only Q(1 − T₀/T<sub>room</sub>). An electric heater spends W = Q of pure exergy, so η<sub>II</sub> is tiny. A heat pump spends W = Q/COP.</p>`,
  procedure: ["Pick an exergy source and set its temperature and amount.", "Record the energy and the exergy, and note the ratio.", "In heating mode, compare an electric heater, a gas furnace and a heat pump."],
  params: [{ id: "k", label: "Case", type: "seg", options: [["block", "Hot steel block"], ["gas", "Hot exhaust gas stream"], ["heat", "Space heating options"]], value: "block" },
    { id: "T", label: "Temperature T (block/gas) or room T", unit: "°C", min: 20, max: 800, step: 5, value: 400 },
    { id: "m", label: "Mass (kg) or flow (kg/s)", min: 0.1, max: 10, step: 0.1, value: 1 },
    { id: "T0", label: "Dead-state (ambient) T₀", unit: "°C", min: -10, max: 40, step: 1, value: 25 },
    { id: "cop", label: "Heat pump COP", min: 1.5, max: 6, step: 0.1, value: 3.5 }],
  compute(S) { const T = S.p.T + 273.15, T0 = S.p.T0 + 273.15, m = S.p.m, K = S.p.k;
    if (K === "block") { const c = 0.5, E = m * c * (T - T0), X = m * c * ((T - T0) - T0 * Math.log(T / T0)); S.res = { E, X, r: X / E }; }
    else if (K === "gas") { const cp = 1.1, E = m * cp * (T - T0), X = m * cp * ((T - T0) - T0 * Math.log(T / T0)); S.res = { E, X, r: X / E }; }
    else { const Tr = Math.max(T, T0 + 1), Q = 10, Xq = Q * (1 - T0 / Tr); S.res = { Q, Xq, heater: Xq / Q, furnace: Xq / (Q / 0.9 * 0.93), hp: Xq / (Q / S.p.cop) }; } },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, x0 = 40, bw = w - 80;
    if (S.p.k !== "heat") { const y = 60; D.text(ctx, "Energy above the dead state: " + r.E.toFixed(1) + (S.p.k === "gas" ? " kW" : " kJ"), x0, y - 14, { size: 13, bold: true }); D.box(ctx, x0, y, bw, 30, "#fde68a", "#a16207"); D.box(ctx, x0, y, bw * r.r, 30, "#ea580c", "#9a3412"); D.text(ctx, "exergy " + r.X.toFixed(1) + " (" + (100 * r.r).toFixed(1) + "%)", x0 + 6, y + 15, { size: 12, bold: true, color: "#fff" }); D.text(ctx, "anergy (unusable) " + (r.E - r.X).toFixed(1), x0 + bw - 6, y + 15, { size: 12, align: "right" }); D.text(ctx, "Only the orange part could be turned into work by a perfect (reversible) engine.", x0, y + 60, { size: 12, color: "#374151" }); }
    else { D.text(ctx, "Deliver Q = 10 kW to a room at " + S.p.T + " °C (outdoors " + S.p.T0 + " °C): exergy needed " + r.Xq.toFixed(2) + " kW", x0, 26, { size: 12, bold: true }); [["Electric heater", r.heater], ["Gas furnace (90%)", r.furnace], ["Heat pump COP " + S.p.cop, r.hp]].forEach(([l, v], i) => { const y = 60 + i * 50; D.text(ctx, l + ": η_II = " + (100 * v).toFixed(1) + "%", x0, y, { size: 13 }); D.box(ctx, x0, y + 10, bw * Math.min(1, v), 18, "#16a34a"); D.box(ctx, x0, y + 10, bw, 18, null, "#94a3b8"); }); }
  },
  readouts: S => S.p.k === "heat" ? [["Exergy of 10 kW at room T", S.res.Xq.toFixed(3), "kW"], ["η<sub>II</sub> heater", (100 * S.res.heater).toFixed(2), "%"], ["η<sub>II</sub> heat pump", (100 * S.res.hp).toFixed(2), "%"]] : [["Energy", S.res.E.toFixed(2)], ["Exergy", S.res.X.toFixed(2)], ["Exergy/energy", S.res.r.toFixed(4)]],
  plots: [{ id: "x", title: "Exergy fraction (1 − T₀/T and block value) vs temperature", make(S) { const T0 = S.p.T0 + 273.15, ts = VLab.linspace(S.p.T0 + 1, 1000, 100); return { xlabel: "T (°C)", ylabel: "exergy / energy", ylim: [0, 1], series: [{ name: "heat from a reservoir: 1 − T₀/T", pts: ts.map(t => [t, 1 - T0 / (t + 273.15)]) }, { name: "hot body cooled to T₀", pts: ts.map(t => { const T = t + 273.15; return [t, ((T - T0) - T0 * Math.log(T / T0)) / (T - T0)]; }) }] }; } }],
  record: { cols: ["case", "T (°C)", "m", "T₀ (°C)", "exergy ratio"], dp: [null, 0, 1, 0, 4], row: S => [S.p.k, S.p.T, S.p.m, S.p.T0, S.p.k === "heat" ? S.res.hp : S.res.r] },
  checks: [{ label: "Exergy of the current block or gas stream", unit: "kJ or kW", answer: S => S.p.k === "heat" ? NaN : S.res.X, tol: .02, unavailable: "choose block or gas" }, { label: "Second-law efficiency of the heat pump (heating case)", unit: "", answer: S => { const T = S.p.T + 273.15, T0 = S.p.T0 + 273.15; return (1 - T0 / Math.max(T, T0 + 1)) * S.p.cop; }, tol: .03 }],
  viva: [["Why is exergy not conserved?", "Every real process generates entropy, and the destroyed exergy equals T₀S<sub>gen</sub>."],
    ["Why is waste heat at 60 °C hard to use?", "Its exergy fraction (1 − 298/333 ≈ 10%) is tiny, so very little work can be extracted."],
    ["Why does η<sub>II</sub> rank energy systems better than η<sub>I</sub>?", "It compares performance with the best possible (reversible) one, exposing where quality is wasted."],
    ["What is the dead state?", "The state in equilibrium with the environment (T₀, p₀): there the system can do no more work."]]
});
