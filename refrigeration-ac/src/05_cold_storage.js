VLab.lab({
  id: "cold-storage-design", no: "5", title: "Cold Storage: Refrigeration Load for Produce", unit: "Unit 3 · Applications",
  blurb: "Size a cold store for potatoes, apples or mangoes: transmission through insulated walls, product cooling, respiration heat, air changes, people, lights and fans.",
  aim: "To estimate the <b>refrigeration load</b> of a <b>cold storage</b> and choose the insulation thickness and plant capacity.",
  theory: `<div class="eq">Transmission: Q = A ΔT / (1/h<sub>o</sub> + x/k + 1/h<sub>i</sub>), puf k = 0.023 W/m·K</div>
  <div class="eq">Product cooling: ṁ c<sub>p</sub> (T<sub>in</sub> − T<sub>store</sub>)/t<sub>pull-down</sub>; respiration: ṁ × r (W/tonne)</div>
  <div class="eq">Air changes: n V ρ (h<sub>out</sub> − h<sub>in</sub>)/3600; miscellaneous: people, lights, fan motors</div>
  <p>Store 20 × 12 × 6 m, ambient 38 °C (h = 95 kJ/kg air), inside air h ≈ 10 kJ/kg at 2–4 °C. Daily loading 10% of capacity, pull-down in 24 h. Total load × 1.1, run 20 h/day.</p>`,
  procedure: ["Pick the product. The store temperature and properties are filled in.", "Choose the insulation thickness and compute transmission.", "Compute product, respiration, air-change and miscellaneous loads.", "Size the plant in TR."],
  params: [{ id: "pr", label: "Product", type: "seg", options: [["pot", "Potatoes"], ["app", "Apples"], ["man", "Mangoes"]], value: "pot" }, { id: "x", label: "PUF insulation", unit: "mm", min: 50, max: 200, step: 10, value: 100 }, { id: "cap", label: "Stored quantity", unit: "tonnes", min: 100, max: 1500, step: 50, value: 600 }, { id: "ac", label: "Air changes", unit: "per day", min: 1, max: 10, step: 0.5, value: 4 }],
  P: { pot: { T: 3, cp: 3.4, r: 20 }, app: { T: 0, cp: 3.6, r: 15 }, man: { T: 12, cp: 3.5, r: 60 } },
  compute(S) { const p = this.P[S.p.pr], A = 2 * (20 * 12 + 20 * 6 + 12 * 6), dT = 38 - p.T, U = 1 / (1 / 23 + S.p.x / 1000 / 0.023 + 1 / 9), Qt = U * A * dT, m = 0.1 * S.p.cap * 1000, Qp = m * p.cp * 1000 * (30 - p.T) / 86400, Qr = S.p.cap * p.r, Qa = S.p.ac * 1440 * 1.2 * (95 - 10 - (12 - p.T) * 1.0) * 1000 / 86400, Qm = 4 * 200 + 1500 + 3000, tot = (Qt + Qp + Qr + Qa + Qm) * 1.1 * 24 / 20;
    S.res = { U, A, Qt, Qp, Qr, Qa, Qm, tot, TR: tot / 3517, items: [["Transmission", Qt], ["Product cooling", Qp], ["Respiration", Qr], ["Air changes", Qa], ["People, lights, fans", Qm]] }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, mx = Math.max(...q.items.map(i => i[1])); q.items.forEach(([l, v], i) => { const y = 24 + i * 28; D.text(ctx, l, 10, y, { size: 12 }); D.box(ctx, 170, y - 9, (w - 290) * v / mx, 16, "#0ea5e9"); D.text(ctx, (v / 1000).toFixed(2) + " kW", 176 + (w - 290) * v / mx, y, { size: 11 }); }); D.text(ctx, "Plant capacity: " + (q.tot / 1000).toFixed(1) + " kW = " + q.TR.toFixed(1) + " TR (20 h/day, +10%)", 10, h - 14, { size: 13, bold: true, color: "#c2410c" }); },
  canvasH: 190,
  readouts: S => [["Store temperature", S.cfg.P[S.p.pr].T, "°C"], ["U-value of walls", S.res.U.toFixed(3), "W/m²K"], ["Surface area", S.res.A, "m²"]],
  record: { cols: ["product", "insulation (mm)", "TR"], dp: [null, 0, 1], row: S => [S.p.pr, S.p.x, S.res.TR] },
  checks: [{ label: "Transmission load", unit: "kW", answer: S => S.res.Qt / 1000, tol: .02 }, { label: "Product cooling load", unit: "kW", answer: S => S.res.Qp / 1000, tol: .02 }, { label: "Plant capacity", unit: "TR", answer: S => S.res.TR, tol: .03 }],
  checkNote: "h<sub>o</sub> = 23, h<sub>i</sub> = 9 W/m²K. Product enters at 30 °C. Respiration (W/tonne): potatoes 20, apples 15, mangoes 60. Miscellaneous: 4 people × 200 W, lights 1.5 kW, fans 3 kW.",
  viva: [["Why are mangoes stored warmer than apples?", "Tropical fruit suffer chilling injury below about 10–13 °C."],
    ["Why does produce generate heat in storage?", "It is alive and respires, oxidising sugars."],
    ["How is the economic insulation thickness chosen?", "Where the extra insulation cost equals the saved running cost over the life of the store."],
    ["Why limit air changes?", "Each change brings in warm, humid air that adds sensible and latent load."]]
});
