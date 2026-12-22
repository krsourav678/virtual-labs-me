VLab.lab({
  id: "vapour-compression-refrigeration", no: "17", title: "Vapour-Compression Refrigeration Test Rig", unit: "Unit 5 · Refrigeration, psychrometry and compressors", std: true,
  blurb: "R-134a test rig chilling a water tank. Measure the refrigerating effect from the water's temperature drop and compressor input from the energy meter. Actual and Carnot COP.",
  aim: "To determine the <b>actual COP</b> of a vapour-compression refrigeration system and compare it with the <b>Carnot COP</b> between its evaporating and condensing temperatures.",
  theory: `<p>The evaporator coil sits in an insulated tank holding 10 kg of water. The refrigerating effect is the rate at which heat is drawn from the water. The compressor input is read from an energy meter (3200 imp/kWh, motor efficiency 85%). Suction and discharge gauges give the evaporating and condensing pressures.</p>
  <div class="eq">Q<sub>L</sub> = m<sub>w</sub>c<sub>w</sub> ΔT<sub>w</sub>/Δt &nbsp;&nbsp; W = (impulses × 3600/3200)/Δt × 0.85 kW &nbsp;&nbsp; COP<sub>act</sub> = Q<sub>L</sub>/W</div>
  <div class="eq">COP<sub>Carnot</sub> = T<sub>evap</sub>/(T<sub>cond</sub> − T<sub>evap</sub>) &nbsp; (kelvin)</div>
  <p>R-134a saturation (absolute pressure → temperature): 133 kPa → −20 °C, 164 → −15, 201 → −10, 244 → −5, 293 → 0, 350 → 5, 415 → 10, 572 → 20, 770 → 30, 887 → 35, 1017 → 40, 1160 → 45, 1318 → 50, 1682 → 60 °C (interpolate on ln p). Gauges read above 101 kPa.</p>
  <p class="note">As the water cools, the evaporating temperature falls and so does the COP. Readings over a short interval give the COP at that instant.</p>
  <p><b>Choices:</b> a hotter room raises the condensing temperature and pressure, lowering the COP; switching the condenser fan off makes this much worse. More water in the tank takes longer to cool but gives a steadier reading (use your own water mass in Q<sub>L</sub>). An undercharged system (after a leak) runs with a low suction pressure, a cold but starved evaporator and poor cooling capacity — the suction gauge is the technician's first clue.</p>`,
  procedure: ["Start the compressor. Every 5 minutes record the water temperature, the two gauge pressures and the energy-meter impulses counted.", "From each interval compute Q<sub>L</sub>, W and COP<sub>act</sub>.", "Convert the gauge pressures to saturation temperatures, then compute COP<sub>Carnot</sub> and the relative COP."],
  hidden: r => ({ k: r.range(0.42, 0.5), UA: r.range(0.09, 0.12) }),
  params: [{ id: "fan", label: "Condenser fan", type: "seg", options: [["on", "Fan on"], ["off", "Fan off (poor condensing)"]], value: "on" },
    { id: "mwk", label: "Water in the evaporator tank", type: "seg", options: [["5", "5 kg"], ["10", "10 kg"], ["15", "15 kg"]], value: "10", reset: true },
    { id: "Ta", label: "Room temperature", unit: "°C", min: 20, max: 42, step: 1, value: 29, reset: true },
    { id: "chg", label: "Refrigerant charge", type: "seg", options: [["ok", "Correct"], ["lo", "Undercharged (leak)"]], value: "ok" }],
  speeds: [60, 300, 900], speed: 300,
  init(S) { S.mw = 10; },
  reset(S) { S.mw = +S.p.mwk; S.t = 0; S.Tw = S.p.Ta + 1; S.E = 0; S.hist = [[0, 30]]; },
  Psat(T) { const tb = [[-20, 133], [-15, 164], [-10, 201], [-5, 244], [0, 293], [5, 350], [10, 415], [20, 572], [30, 770], [35, 887], [40, 1017], [45, 1160], [50, 1318], [60, 1682]]; for (let i = 1; i < tb.length; i++) if (T <= tb[i][0] || i === tb.length - 1) { const a = tb[i - 1], b = tb[i], f = (T - a[0]) / (b[0] - a[0]); return Math.exp(Math.log(a[1]) + f * (Math.log(b[1]) - Math.log(a[1]))); } },
  state(S) { const lo = S.p.chg === "lo", Tw = S.Tw, Te = Tw - (lo ? 16 : 10), Tc = (S.p.fan === "on" ? 13 : 23) + S.p.Ta + 0.1 * (Tw - 20), car = (Te + 273.15) / (Tc - Te), cop = car * S.h.k * (lo ? 0.8 : 1), QL = Math.max(0.02, S.h.UA * (Tw - Te) * (lo ? 0.55 : 1)), W = QL / cop; return { Te, Tc, car, cop, QL, W, ps: this.Psat(Te) - 101.3, pd: this.Psat(Tc) - 101.3 }; },
  compute(S) { if (S.Tw === undefined) this.reset(S); S.res = this.state(S); },
  step(S, dt) { const n = Math.ceil(dt / 2), hh = dt / n; for (let i = 0; i < n; i++) { const s = this.state(S); S.Tw -= (s.QL - 0.004 * (S.p.Ta - S.Tw)) * hh / (S.mw * 4.187); S.E += s.W / 0.85 * hh; S.t += hh; } if (S.t - S.hist.at(-1)[0] > 30) S.hist.push([S.t, S.Tw]); if (S.Tw < 2) S.stop(); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res;
    D.box(ctx, 20, h * 0.45, w * 0.3, h * 0.45, "rgba(59,130,246,.35)", "#475569", 2); D.text(ctx, "water tank " + S.Tw.toFixed(2) + " °C", 26, h * 0.45 - 8, { size: 12, bold: true }); D.coil(ctx, 40, h * 0.7, 20 + w * 0.3 - 20, 8, "#1d4ed8");
    D.box(ctx, w * 0.42, h * 0.55, 60, 50, "#475569"); D.text(ctx, "compressor", w * 0.42 + 30, h * 0.55 + 62, { align: "center", size: 10.5 });
    D.box(ctx, w * 0.62, 20, w * 0.3, 60, "#fecaca", "#b91c1c"); D.coil(ctx, w * 0.64, 50, w * 0.9, 8, "#b91c1c"); D.text(ctx, "condenser " + (S.p.fan === "on" ? "(fan on)" : "(fan off)"), w * 0.62, 94, { size: 11 });
    const gauge = (x, y, v, l) => { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill(); ctx.stroke(); D.text(ctx, l, x, y - 28, { align: "center", size: 10.5 }); D.text(ctx, v.toFixed(0) + " kPa(g)", x, y + 32, { align: "center", size: 11, bold: true, color: "#c2410c" }); };
    gauge(w * 0.38, 60, r.ps, "suction"); gauge(w * 0.52, 60, r.pd, "discharge");
    D.text(ctx, "energy meter: " + Math.floor(S.E / 3600 * 3200) + " imp", w * 0.62, h - 20, { size: 12, bold: true });
  },
  readouts: S => [["Elapsed", (S.t / 60).toFixed(1), "min"], ["Water T", S.Tw.toFixed(2), "°C"], ["Suction gauge", S.res.ps.toFixed(0), "kPa(g)"], ["Discharge gauge", S.res.pd.toFixed(0), "kPa(g)"], ["Energy meter", Math.floor(S.E / 3600 * 3200), "impulses"]],
  plots: [{ id: "t", title: "Water temperature vs time", make: S => ({ xlabel: "time (min)", ylabel: "T_w (°C)", series: [{ name: "water", pts: S.hist.map(p => [p[0] / 60, p[1]]) }] }) }],
  record: { cols: ["t (min)", "T<sub>w</sub> (°C)", "p<sub>s</sub> (kPa g)", "p<sub>d</sub> (kPa g)", "impulses"], dp: [1, 2, 0, 0, 0], row: S => [+(S.t / 60).toFixed(1), VLab.meas(S.Tw, .02, .01), VLab.meas(S.res.ps, 2, 5), VLab.meas(S.res.pd, 5, 10), Math.floor(S.E / 3600 * 3200)] },
  pair(S) { const r = S.rows; if (r.length < 2) return null; const a = r.at(-2), b = r.at(-1), dt = (b[0] - a[0]) * 60; if (dt <= 0) return null; const QL = S.mw * 4.187 * (a[1] - b[1]) / dt, W = (b[4] - a[4]) * 3600 / 3200 / dt * 0.85; return { QL, W, cop: QL / W }; },
  checks: [{ label: "Actual COP over your last interval", unit: "", answer: S => { const p = S.cfg.pair(S); return p ? p.cop : NaN; }, tol: .08, unavailable: "record two readings" }, { label: "Carnot COP at the current pressures", unit: "", answer: S => S.res.car, tol: .06 }],
  viva: [["Why is the actual COP well below the Carnot COP?", "Compressor irreversibility, throttling loss in the expansion valve, superheat, and the finite ΔT needed in both heat exchangers."],
    ["Why does COP fall as the water gets colder?", "The evaporating temperature falls, which widens the temperature lift the compressor must provide."],
    ["Why does a blocked condenser fan hurt performance?", "Condensing pressure and temperature rise, raising compressor work and lowering the refrigerating effect."],
    ["Why was R-134a chosen to replace R-12?", "It has zero ozone-depletion potential. It is now being replaced by low-GWP refrigerants such as R-1234yf and R-600a."]]
});
