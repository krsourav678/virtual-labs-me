VLab.lab({
  id: "evaporative-cooler", no: "6", title: "Evaporative (Desert) Cooler: Saturation Efficiency", unit: "Unit 2 · Air conditioning", std: true,
  blurb: "Blow hot, dry air through wet cooling pads. Measure the outlet dry-bulb temperature, find the saturation efficiency and water consumption, and see why it fails in humid weather.",
  aim: "To determine the <b>saturation efficiency</b>, cooling capacity and water consumption of a direct <b>evaporative cooler</b>, and its dependence on inlet humidity and air velocity.",
  theory: `<div class="eq">Saturation efficiency ε = (T<sub>db,in</sub> − T<sub>db,out</sub>)/(T<sub>db,in</sub> − T<sub>wb,in</sub>)</div>
  <div class="eq">Process follows a constant wet-bulb line: ω<sub>out</sub> from T<sub>db,out</sub> at the same wet-bulb</div>
  <div class="eq">Water evaporated = ṁ<sub>a</sub>(ω<sub>out</sub> − ω<sub>in</sub>), &nbsp; sensible cooling = ṁ<sub>a</sub>c<sub>p</sub>(T<sub>in</sub> − T<sub>out</sub>)</div>
  <p>Pad: 100 mm aspen/cellulose; effectiveness falls as face velocity rises (less contact time): ε = 1 − exp(−NTU), NTU ∝ 1/V.</p>`,
  procedure: ["Set the inlet dry-bulb and relative humidity (weather) and the fan speed.", "Measure inlet and outlet DBT and WBT.", "Compute ε, cooling and water use.", "Repeat at high humidity and compare."],
  hidden: r => ({ k: r.range(1.7, 2.2) }),
  params: [{ id: "T", label: "Outdoor dry-bulb", unit: "°C", min: 25, max: 46, step: 0.5, value: 40 }, { id: "RH", label: "Outdoor RH", unit: "%", min: 10, max: 90, step: 1, value: 20 }, { id: "V", label: "Face velocity through pads", unit: "m/s", min: 0.5, max: 3, step: 0.1, value: 1.2 }],
  compute(S) { const P = VLab.psy, w1 = P.w(S.p.T, S.p.RH / 100), Twb = P.Twb(S.p.T, w1), eps = 1 - Math.exp(-S.h.k / S.p.V), T2 = S.p.T - eps * (S.p.T - Twb), w2 = P.wFromWb(T2, Twb), ma = 1.15 * 0.6 * S.p.V; S.res = { w1, Twb, eps, T2, w2, rh2: P.rh(T2, w2), ma, water: ma * (w2 - w1) * 3600, Q: ma * 1.005 * (S.p.T - T2) }; },
  draw(ctx, w, h, S) { const D = VLab.draw, q = S.res, cx = w * 0.35, cy = h / 2; for (let i = 0; i < 6; i++) D.arrow(ctx, 20, 30 + i * 28, cx - 50, 30 + i * 28, "#ea580c", 2, 6); D.box(ctx, cx - 40, 20, 40, h - 40, "#a16207", "#713f12"); for (let k = 0; k < 10; k++) { ctx.fillStyle = "rgba(37,99,235,.6)"; ctx.fillRect(cx - 38 + (k % 4) * 10, 26 + ((S.t || 0) * 60 + k * 23) % (h - 52), 2, 6); } for (let i = 0; i < 6; i++) D.arrow(ctx, cx + 10, 30 + i * 28, cx + 80, 30 + i * 28, "#2563eb", 2, 6);
    const x = w * 0.62; D.text(ctx, "in: " + S.p.T + " °C, " + S.p.RH + "% RH (WBT " + q.Twb.toFixed(1) + ")", x, 34, { size: 12 }); D.text(ctx, "out: " + q.T2.toFixed(1) + " °C, " + (100 * q.rh2).toFixed(0) + "% RH", x, 60, { size: 15, bold: true, color: "#1d4ed8" }); D.text(ctx, "water use " + q.water.toFixed(2) + " kg/h", x, 88, { size: 12.5 }); },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  canvasH: 200,
  readouts: S => [["Inlet WBT", S.res.Twb.toFixed(2), "°C"], ["Outlet DBT", S.res.T2.toFixed(2), "°C"], ["Outlet RH", (100 * S.res.rh2).toFixed(1), "%"], ["Air flow (0.6 m² pad)", S.res.ma.toFixed(3), "kg/s"]],
  record: { cols: ["T in", "RH in", "V", "T out"], dp: [1, 0, 1, 2], row: S => [S.p.T, S.p.RH, S.p.V, VLab.meas(S.res.T2, .05, .1)] },
  checks: [{ label: "Saturation efficiency", unit: "", answer: S => S.res.eps, tol: .03 }, { label: "Water evaporated", unit: "kg/h", answer: S => S.res.water, tol: .05 }, { label: "Sensible cooling", unit: "kW", answer: S => S.res.Q, tol: .03 }],
  viva: [["Why don't desert coolers work well in the monsoon?", "Humid air has a wet-bulb close to its dry-bulb, so little evaporative cooling is possible."],
    ["Why does efficiency fall at high air velocity?", "Air spends less time in contact with the wet pad."],
    ["Is total enthalpy changed in direct evaporative cooling?", "Nearly constant: sensible heat converts to latent heat in the added vapour."],
    ["What is indirect evaporative cooling?", "Cooling the supply air through a heat exchanger wetted on the other side, so no moisture is added."]]
});
