VLab.lab({
  id: "psychrometry-air-conditioning", no: "18", title: "Psychrometry and Air-Conditioning Processes", unit: "Unit 5 · Refrigeration, psychrometry and compressors", std: true,
  blurb: "Sling psychrometer readings, then an air-conditioning test rig: cooling and dehumidifying, heating, humidifying and mixing on a live psychrometric chart.",
  aim: "To determine the properties of moist air from dry- and wet-bulb temperatures, and to analyse <b>air-conditioning processes</b> (cooling with dehumidification, sensible heating, humidification) on the <b>psychrometric chart</b>.",
  theory: `<div class="eq">ω = 0.622 p<sub>v</sub>/(p − p<sub>v</sub>), &nbsp; φ = p<sub>v</sub>/p<sub>ws</sub>(T) &nbsp;&nbsp; h = 1.006T + ω(2501 + 1.86T) kJ/kg dry air</div>
  <div class="eq">Wet bulb (adiabatic saturation): ω = [(2501 − 2.326T<sub>wb</sub>)ω<sub>s</sub>(T<sub>wb</sub>) − 1.006(T − T<sub>wb</sub>)]/(2501 + 1.86T − 4.186T<sub>wb</sub>)</div>
  <div class="eq">Coil load: Q = ṁ<sub>a</sub>(h₁ − h₂) − ṁ<sub>a</sub>(ω₁ − ω₂)h<sub>f</sub> &nbsp;&nbsp; bypass factor BF = (T₂ − T<sub>ADP</sub>)/(T₁ − T<sub>ADP</sub>)</div>
  <p>The test rig draws room air through a cooling coil, then a reheater and a steam humidifier. Dry- and wet-bulb thermometers are fitted before and after each section. The air mass flow comes from the duct orifice meter.</p>`,
  procedure: ["Part A: whirl the sling psychrometer and record DBT and WBT of the room. Find φ, ω, h and the dew point.", "Part B: switch on the cooling coil. Record DBT and WBT at inlet and outlet and the air flow. Compute the coil load and the bypass factor.", "Add reheat and humidification and follow the states on the chart."],
  hidden: r => ({ T: r.range(30, 36), RH: r.range(0.45, 0.65), BF: r.range(0.1, 0.2), ma: r.range(0.18, 0.24) }),
  params: [{ id: "coil", label: "Cooling coil (ADP)", unit: "°C", min: 5, max: 16, step: 0.5, value: 10 }, { id: "on", label: "Cooling coil on", type: "check", value: true },
    { id: "rh", label: "Reheater power", unit: "kW", min: 0, max: 3, step: 0.1, value: 0 }, { id: "hum", label: "Steam humidifier", unit: "g/s", min: 0, max: 1, step: 0.02, value: 0 }],
  compute(S) { const P = VLab.psy, T1 = S.h.T, w1 = P.w(T1, S.h.RH), h1 = P.h(T1, w1); let T2 = T1, w2 = w1; if (S.p.on) { const BF = S.h.BF, Ta = S.p.coil, wa = P.w(Ta, 1); T2 = Ta + BF * (T1 - Ta); w2 = Math.min(w1, wa + BF * (w1 - wa)); } const h2 = P.h(T2, w2), ma = S.h.ma;
    const h3 = h2 + S.p.rh / ma, w3 = w2, T3 = (h3 - 2501 * w3) / (1.006 + 1.86 * w3); const w4 = w3 + S.p.hum / 1000 / ma, h4 = h3 + S.p.hum / 1000 / ma * 2676, T4 = (h4 - 2501 * w4) / (1.006 + 1.86 * w4);
    const st = (T, w) => ({ T, w, rh: P.rh(T, w), h: P.h(T, w), wb: P.Twb(T, w), dp: P.Tdp(w) }); S.res = { s: [st(T1, w1), st(T2, w2), st(T3, w3), st(T4, w4)], ma, Qc: ma * (h1 - h2) - ma * (w1 - w2) * 4.187 * S.p.coil }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, names = ["room / inlet", "after coil", "after reheater", "after humidifier"];
    const x0 = 10, dx = (w - 20) / 4; D.box(ctx, x0, 30, w - 20, 70, "#f1f5f9", "#475569", 2);
    ["coil " + (S.p.on ? S.p.coil + " °C" : "off"), "reheat " + S.p.rh + " kW", "steam " + S.p.hum + " g/s"].forEach((l, i) => { D.box(ctx, x0 + dx * (i + 1) - 14, 34, 28, 62, ["#bfdbfe", "#fecaca", "#e0e7ff"][i], "#475569"); D.text(ctx, l, x0 + dx * (i + 1), 112, { align: "center", size: 10.5 }); });
    r.s.forEach((s, i) => { const x = x0 + dx * i + dx / 2 - (i === 0 ? 10 : 0); D.text(ctx, names[i], x, 140, { align: "center", size: 11, bold: true }); D.text(ctx, "DBT " + s.T.toFixed(1) + " · WBT " + s.wb.toFixed(1), x, 160, { align: "center", size: 11, color: "#c2410c" }); D.text(ctx, "φ " + (100 * s.rh).toFixed(0) + "%", x, 178, { align: "center", size: 11 }); });
    D.text(ctx, "air flow " + (r.ma).toFixed(3) + " kg/s (orifice)", w - 12, h - 10, { align: "right", size: 11 });
  },
  readouts: S => S.res.s.map((s, i) => ["Station " + (i + 1) + " DBT / WBT", s.T.toFixed(1) + " / " + s.wb.toFixed(1), "°C"]).concat([["Air mass flow", S.res.ma.toFixed(3), "kg/s"]]),
  plots: [{ id: "c", title: "Psychrometric chart (101.325 kPa)", height: 320, make(S) { const P = VLab.psy, Ts = VLab.linspace(0, 45, 60); const rhs = [0.2, 0.4, 0.6, 0.8, 1].map(f => ({ name: (f * 100) + "% RH", color: f === 1 ? "#111" : "#94a3b8", width: f === 1 ? 2 : 1, pts: Ts.map(T => [T, 1000 * P.w(T, f)]).filter(p => p[1] < 32) })); const pts = S.res.s.map(s => [s.T, 1000 * s.w]); return { xlabel: "dry-bulb T (°C)", ylabel: "ω (g/kg dry air)", xlim: [0, 45], ylim: [0, 30], series: rhs.concat([{ name: "process", color: "#c2410c", width: 2.5, pts }, { name: "states", type: "scatter", color: "#c2410c", pts }]), legend: "left" }; } }],
  record: { cols: ["station", "DBT (°C)", "WBT (°C)"], dp: [0, 1, 1], row: S => { const i = S.rows.length % 4, s = S.res.s[i]; return [i + 1, VLab.meas(s.T, .1, .1), VLab.meas(s.wb, .1, .1)]; }, button: "Record next station", note: "Each press records the next station (1 → 4)." },
  checks: [{ label: "Relative humidity of the room air", unit: "%", answer: S => 100 * S.res.s[0].rh, tol: 2, abs: true }, { label: "Specific humidity of the room air", unit: "g/kg", answer: S => 1000 * S.res.s[0].w, tol: .04 }, { label: "Cooling-coil load", unit: "kW", answer: S => S.res.Qc, tol: .06 }, { label: "Bypass factor of the coil", unit: "", answer: S => S.h.BF, tol: .15 }],
  viva: [["Why is the wet-bulb temperature lower than the dry-bulb?", "Water evaporating from the wick takes latent heat from it. The drier the air, the larger the depression."],
    ["Why is reheat needed after a cooling coil in summer air-conditioning?", "To dehumidify, the air must be cooled below its dew point, which leaves it too cold; reheat brings it back to a comfortable temperature."],
    ["What is the apparatus dew point (ADP)?", "The effective coil surface temperature that the leaving air would reach with a perfect (zero bypass) coil."],
    ["When are DBT, WBT and dew point equal?", "At 100% relative humidity (saturated air)."]]
});
