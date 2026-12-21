VLab.lab({
  id: "cooling-load-estimation", no: "3", title: "Summer Cooling Load Estimation for a Room", unit: "Unit 2 · Air conditioning",
  blurb: "Estimate the cooling load of a classroom: walls and roof (CLTD), glass, people, lights, equipment, infiltration and ventilation. Get the room sensible heat factor, tonnage and supply-air quantity.",
  aim: "To estimate the <b>summer cooling load</b> of a room by components, and to determine the <b>room sensible heat factor</b>, <b>refrigeration capacity</b> and <b>supply air quantity</b>.",
  theory: `<div class="eq">Walls/roof: Q = UA·CLTD; &nbsp; glass: Q = A·SHGF·SC·CLF + UAΔT</div>
  <div class="eq">People: sensible 75 W, latent 55 W each (seated, light work); lights: W × 1.25 (fluorescent ballast); equipment as rated</div>
  <div class="eq">Outdoor air (sensible): 1.2 × V̇ × 1.02 × ΔT; &nbsp; latent: 1.2 × V̇ × 2501 × Δω (V̇ in m³/s)</div>
  <div class="eq">RSHF = RSH/(RSH + RLH), &nbsp; supply air V̇<sub>s</sub> = RSH/(1.2 × 1.02 × (T<sub>room</sub> − T<sub>supply</sub>))</div>
  <p>Outdoor 40 °C, ω = 0.020; indoor 25 °C, 50% RH (ω = 0.0099). Room 10 × 8 × 3 m, roof exposed.</p>`,
  procedure: ["Enter occupancy, lighting, glass area and orientation, and the fresh-air rate.", "Compute each load component.", "Sum the sensible and latent loads; find RSHF and tonnage (add 10% safety).", "Find the supply-air flow for a 12 K supply temperature difference."],
  params: [{ id: "n", label: "Occupants", min: 5, max: 80, step: 1, value: 40 }, { id: "L", label: "Lighting", unit: "W", min: 200, max: 2000, step: 50, value: 800 }, { id: "eq", label: "Equipment (projector, PCs)", unit: "W", min: 0, max: 3000, step: 50, value: 600 }, { id: "Ag", label: "Glass area", unit: "m²", min: 0, max: 20, step: 0.5, value: 8 }, { id: "or", label: "Glass faces", type: "seg", options: [["N", "North"], ["E", "East"], ["S", "South"], ["W", "West"]], value: "W" }, { id: "oa", label: "Fresh air per person", unit: "L/s", min: 2.5, max: 10, step: 0.5, value: 7.5 }],
  compute(S) { const SHGF = { N: 120, E: 520, S: 300, W: 580 }[S.p.or], walls = 0.6 * (2 * (10 + 8) * 3 - S.p.Ag) * 12, roof = 0.5 * 80 * 25, glassS = S.p.Ag * SHGF * 0.7 * 0.8, glassC = S.p.Ag * 5.8 * 15, ppl = 75 * S.p.n, pplL = 55 * S.p.n, lts = S.p.L * 1.25, eqp = S.p.eq, V = S.p.oa * S.p.n / 1000, oaS = 1.2 * V * 1020 * 15, oaL = 1.2 * V * 2501e3 * (0.020 - 0.0099);
    const RSH = walls + roof + glassS + glassC + ppl + lts + eqp, RLH = pplL, TS = RSH + oaS, TL = RLH + oaL, total = (TS + TL) * 1.1; S.res = { items: [["Walls", walls], ["Roof", roof], ["Glass solar", glassS], ["Glass conduction", glassC], ["People sensible", ppl], ["People latent", pplL], ["Lights", lts], ["Equipment", eqp], ["Outdoor air sensible", oaS], ["Outdoor air latent", oaL]], RSH, RLH, RSHF: RSH / (RSH + RLH), total, TR: total / 3517, Vs: RSH / (1.2 * 1020 * 12) }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, mx = Math.max(...q.items.map(i => i[1])); q.items.forEach(([l, v], i) => { const y = 16 + i * 19; D.text(ctx, l, 10, y, { size: 11 }); D.box(ctx, 150, y - 7, (w - 260) * v / mx, 13, l.includes("latent") ? "#3b82f6" : "#f97316"); D.text(ctx, (v / 1000).toFixed(2) + " kW", 150 + (w - 260) * v / mx + 6, y, { size: 10.5 }); }); D.text(ctx, "Total (with 10% safety): " + (q.total / 1000).toFixed(2) + " kW = " + q.TR.toFixed(2) + " TR", 10, h - 10, { size: 13, bold: true, color: "#c2410c" }); },
  canvasH: 230,
  readouts: S => [["Room sensible heat", (S.res.RSH / 1000).toFixed(2), "kW"], ["Room latent heat", (S.res.RLH / 1000).toFixed(2), "kW"], ["RSHF", S.res.RSHF.toFixed(3)], ["Supply air", S.res.Vs.toFixed(3), "m³/s"]],
  record: { cols: ["occupants", "glass", "TR", "RSHF"], dp: [0, null, 2, 3], row: S => [S.p.n, S.p.Ag + " m² " + S.p.or, S.res.TR, S.res.RSHF] },
  checks: [{ label: "Room sensible heat factor", unit: "", answer: S => S.res.RSHF, tol: .01 }, { label: "Required capacity", unit: "TR", answer: S => S.res.TR, tol: .02 }, { label: "Supply air flow", unit: "m³/s", answer: S => S.res.Vs, tol: .02 }],
  checkNote: "U-values: walls 0.6, roof 0.5, glass 5.8 W/m²K. CLTD walls 12 K, roof 25 K. SC 0.7, CLF 0.8. Glass conduction ΔT 15 K.",
  viva: [["Why is west-facing glass the worst in summer?", "It receives strong low-angle afternoon sun when outdoor temperature also peaks."],
    ["What does a low RSHF imply for coil selection?", "A large latent load needs a colder coil (lower ADP) to dehumidify."],
    ["Why is fresh air needed despite its load?", "To dilute CO₂ and odours; standards set a minimum per person."],
    ["What is CLTD?", "Cooling load temperature difference: an equivalent ΔT that accounts for solar heating and the wall's thermal storage."]]
});
