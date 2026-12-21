VLab.lab({
  id: "load-curve-plant-economics", no: "6", title: "Load Curve, Load Factor and Cost of Generation", unit: "Unit 3 · Thermal power plants",
  blurb: "A town's daily load curve. Find the maximum demand, average load, load factor and capacity factor, draw the load duration curve, and choose a mix of base-load and peaking plants that minimises cost.",
  aim: "To analyse a daily <b>load curve</b>: determine <b>load factor</b>, <b>capacity factor</b> and <b>plant use factor</b>, draw the <b>load duration curve</b>, and compare the cost of generation for different plant mixes.",
  theory: `<div class="eq">Load factor = average load / maximum demand &nbsp;&nbsp; Capacity factor = average load / installed capacity</div>
  <div class="eq">Annual cost = fixed cost (₹/kW·yr × capacity) + running cost (₹/kWh × energy)</div>
  <p>Base-load plants (e.g. coal) have high fixed cost and low running cost; peaking plants (e.g. gas turbine) the reverse. The cheapest split follows from where their cost lines cross on the load duration curve.</p>
  <p>Data: coal ₹9000/kW·yr fixed, ₹3.0/kWh running; gas turbine ₹3000/kW·yr fixed, ₹7.0/kWh running.</p>`,
  procedure: ["Read the hourly load from the curve.", "Compute the energy, average load, maximum demand and load factor.", "Draw the load duration curve.", "Find the base-load capacity that minimises the total annual cost."],
  hidden: r => ({ base: r.range(28, 40), pk1: r.range(15, 25), pk2: r.range(25, 40) }),
  params: [{ id: "inst", label: "Installed capacity", unit: "MW", min: 60, max: 120, step: 5, value: 90 }, { id: "Pb", label: "Base-load (coal) capacity", unit: "MW", min: 0, max: 100, step: 1, value: 40 }],
  load(S, t) { const { base, pk1, pk2 } = S.h; return base + pk1 * Math.exp(-(((t - 9.5) / 2.5) ** 2)) + pk2 * Math.exp(-(((t - 20) / 2.2) ** 2)) + 6 * Math.sin(Math.PI * t / 24); },
  compute(S) { const L = []; for (let t = 0; t < 24; t += 1) L.push(this.load(S, t + 0.5)); const E = L.reduce((a, b) => a + b, 0), Pmax = Math.max(...L), avg = E / 24, sorted = L.slice().sort((a, b) => b - a);
    const cost = Pb => { const Ec = L.reduce((s, l) => s + Math.min(l, Pb), 0) * 365, Eg = (E * 365 - Ec), Pg = Math.max(0, Pmax - Pb); return 9000 * Pb * 1000 + 3.0 * Ec * 1000 + 3000 * Pg * 1000 + 7.0 * Eg * 1000; };
    let best = 0, cb = Infinity; for (let p = 0; p <= Pmax; p += 0.1) { const c = cost(p); if (c < cb) { cb = c; best = p; } } S.res = { L, E, Pmax, avg, LF: avg / Pmax, CF: avg / S.p.inst, sorted, cost: cost(S.p.Pb), best, cb }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, x0 = 40, gw = w - 60, top = 20, gh = h - 50, sc = gh / (q.Pmax * 1.1), X = t => x0 + gw * t / 24, Y = p => top + gh - p * sc;
    q.L.forEach((l, t) => { ctx.fillStyle = "rgba(37,99,235,.35)"; ctx.fillRect(X(t) + 1, Y(l), gw / 24 - 2, l * sc); ctx.fillStyle = "rgba(234,88,12,.55)"; const b = Math.min(l, S.p.Pb); ctx.fillRect(X(t) + 1, Y(b), gw / 24 - 2, b * sc); });
    ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, top + gh); ctx.lineTo(x0 + gw, top + gh); ctx.stroke(); for (let t = 0; t <= 24; t += 4) D.text(ctx, t + ":00", X(t), top + gh + 12, { align: "center", size: 9.5 }); for (let p = 0; p <= q.Pmax; p += 20) D.text(ctx, String(p), x0 - 4, Y(p), { align: "right", size: 9.5 });
    D.text(ctx, "orange: coal (base), blue: gas turbine (peak)  [MW]", x0, 12, { size: 11 }); },
  canvasH: 240,
  readouts: S => [["Hourly loads (MW)", S.res.L.map(v => v.toFixed(1)).join(", ")], ["Maximum demand", S.res.Pmax.toFixed(2), "MW"], ["Energy per day", S.res.E.toFixed(1), "MWh"], ["Load factor", S.res.LF.toFixed(3)], ["Annual cost at this split", (S.res.cost / 1e7).toFixed(2), "₹ crore"]],
  plots: [{ id: "ld", title: "Load duration curve", make: S => ({ xlabel: "hours", ylabel: "MW", series: [{ name: "LDC", pts: S.res.sorted.flatMap((l, i) => [[i, l], [i + 1, l]]) }], hlines: [{ y: S.p.Pb, label: "coal capacity" }] }) }],
  record: { cols: ["coal capacity (MW)", "annual cost (₹ crore)"], dp: [1, 3], row: S => [S.p.Pb, S.res.cost / 1e7] },
  checks: [{ label: "Load factor", unit: "", answer: S => S.res.LF, tol: .01 }, { label: "Capacity factor (installed capacity as set)", unit: "", answer: S => S.res.CF, tol: .01 }, { label: "Coal capacity for minimum annual cost", unit: "MW", answer: S => S.res.best, tol: 1, abs: true }],
  checkNote: "Hourly loads are shown as bars; read them at the bar tops (or use the readouts).",
  viva: [["Why is a high load factor desirable?", "The same plant generates more energy, spreading fixed costs over more kWh."],
    ["What is the load duration curve?", "The load sorted from highest to lowest; its area is the energy and it shows how many hours each load level is exceeded."],
    ["Why are gas turbines used for peaking?", "Low capital cost and fast start-up, despite high fuel cost."],
    ["What is diversity factor?", "Sum of individual maximum demands / maximum demand of the system: ≥ 1, because peaks don't coincide."]]
});
