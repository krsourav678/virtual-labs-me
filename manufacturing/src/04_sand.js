VLab.lab({
  id: "moulding-sand-testing", no: "4", title: "Testing of Moulding Sand: Permeability, Strength and Moisture", unit: "Unit 2 · Casting", std: true,
  blurb: "Ram a standard AFS specimen and test it. Permeability number from the air-flow time, green compression strength, and how both depend on moisture and clay content.",
  aim: "To determine the <b>permeability number</b>, <b>green compression strength</b> and <b>moisture content</b> of moulding sand, and find the moisture for best properties.",
  theory: `<p>Standard AFS specimen: Ø50.8 mm × 50.8 mm, rammed with three blows of a 6.35 kg weight.</p>
  <div class="eq">Permeability number P = V·H/(p·A·t), &nbsp; V = 2000 cm³ of air, H = 5.08 cm, A = 20.268 cm², p in g/cm² (water-gauge cm), t in min</div>
  <div class="eq">Moisture % = (mass before drying − after)/mass before × 100</div>
  <p>As moisture rises, clay is activated and strength increases to a peak (temper water), then falls as free water weakens the bond. Permeability rises to a peak at a slightly higher moisture, then falls as water fills the pores.</p>`,
  procedure: ["Prepare sand with the chosen clay and moisture. Ram a specimen.", "Permeability: pass 2000 cm³ of air through it; note the pressure and time.", "Compression: load the specimen until it fails; note the load.", "Dry a 50 g sample at 105 °C and weigh it. Repeat for several moisture levels and plot."],
  hidden: r => ({ k: r.range(0.92, 1.08), afs: r.range(55, 70) }),
  params: [{ id: "w", label: "Water added", unit: "%", min: 1, max: 9, step: 0.5, value: 4 }, { id: "c", label: "Bentonite clay", unit: "%", min: 4, max: 12, step: 1, value: 8 }],
  compute(S) { const w = S.p.w, c = S.p.c, wopt = 1.5 + 0.35 * c, GCS = S.h.k * (25 + 7 * c) * Math.exp(-(((w - wopt) / (1.6 + 0.08 * c)) ** 2)) * (w < wopt ? 1 : 1) + 5, Pm = S.h.k * (220 - 2.2 * S.h.afs - 4 * c) * Math.exp(-(((w - wopt - 0.7) / 2.4) ** 2)) + 20, p = 10, t = 2000 * 5.08 / (Pm * p * 20.268), m1 = 50, m2 = m1 * (1 - w / (100 + w) * 0.98); S.res = { GCS, Pm, p, t, m2, wopt }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res; D.box(ctx, 30, h * 0.3, 70, 70, "#d6c7a1", "#78350f"); D.text(ctx, "AFS specimen", 65, h * 0.3 - 10, { align: "center", size: 11 });
    const x = w * 0.4; D.text(ctx, "Permeameter: pressure " + q.p.toFixed(1) + " cm water, 2000 cm³ in " + (q.t * 60).toFixed(1) + " s", x, 34, { size: 12.5, bold: true }); D.text(ctx, "Compression tester: failed at " + q.GCS.toFixed(1) + " kPa", x, 62, { size: 12.5, bold: true }); D.text(ctx, "Moisture teller: 50.00 g → " + q.m2.toFixed(2) + " g after drying", x, 90, { size: 12.5, bold: true }); },
  canvasH: 160,
  readouts: S => [["Air time for 2000 cm³", (S.res.t * 60).toFixed(1), "s"], ["Manometer", S.res.p.toFixed(1), "cm water"], ["GCS", S.res.GCS.toFixed(1), "kPa"], ["Dry mass of 50 g sample", S.res.m2.toFixed(2), "g"]],
  plots: [{ id: "p", title: "Properties vs moisture (your readings)", make: S => ({ xlabel: "moisture (%)", ylabel: "GCS (kPa) / permeability no.", series: [{ name: "GCS", type: "scatter", pts: S.rows.filter(r => r[0] === S.p.c).map(r => [r[1], r[3]]) }, { name: "permeability", type: "scatter", marker: "square", pts: S.rows.filter(r => r[0] === S.p.c).map(r => [r[1], 2000 * 5.08 / (10 * 20.268 * r[2] / 60)]) }] }) }],
  record: { cols: ["clay (%)", "moisture (%)", "air time (s)", "GCS (kPa)"], dp: [0, 2, 1, 1], row: S => [S.p.c, 100 * (50 - S.res.m2) / 50, VLab.meas(S.res.t * 60, .3, .5), VLab.meas(S.res.GCS, .5, .5)] },
  checks: [{ label: "Permeability number at the current mix", unit: "", answer: S => S.res.Pm, tol: .03 }, { label: "Moisture content of the sample", unit: "%", answer: S => 100 * (50 - S.res.m2) / 50, tol: .03 }, { label: "Moisture for maximum green strength (this clay %)", unit: "%", answer: S => S.res.wopt, tol: .1 }],
  viva: [["Why must moulding sand be permeable?", "Steam and gases released when metal is poured must escape, or they cause blowholes."],
    ["Why does too much water lower strength?", "Excess free water separates the sand grains and weakens the clay bond."],
    ["What does the AFS grain fineness number tell you?", "The average grain size: higher numbers are finer sands, giving better finish but lower permeability."],
    ["What is the role of bentonite?", "It is the binder; with water it forms a plastic film that holds grains together."]]
});
