VLab.lab({
  id: "cooling-tower", no: "21", title: "Performance of a Forced-Draft Cooling Tower", unit: "Unit 5 · Refrigeration, psychrometry and compressors",
  blurb: "Hot water sprayed against an air stream. Range, approach, effectiveness, evaporation loss and the L/G ratio.",
  aim: "To evaluate a <b>forced-draft cooling tower</b>: its range, approach, effectiveness, cooling capacity and make-up water, and how they depend on the water and air flows.",
  theory: `<p>Hot water is sprayed at the top of the packing while a fan blows air upward. Water cools mainly by evaporation, so it can approach the air's wet-bulb temperature, never its dry-bulb.</p>
  <div class="eq">Range = T<sub>w,in</sub> − T<sub>w,out</sub> &nbsp;&nbsp; Approach = T<sub>w,out</sub> − T<sub>wb,in</sub> &nbsp;&nbsp; Effectiveness = Range/(Range + Approach)</div>
  <div class="eq">Heat rejected Q = ṁ<sub>w</sub>c<sub>w</sub>(T<sub>w,in</sub> − T<sub>w,out</sub>) ≈ ṁ<sub>a</sub>(h<sub>a,out</sub> − h<sub>a,in</sub>) &nbsp;&nbsp; Evaporation = ṁ<sub>a</sub>(ω<sub>out</sub> − ω<sub>in</sub>)</div>
  <p>Air entering is room air. Air leaving is nearly saturated (measure its DBT and WBT).</p>
  <p><b>Choices:</b> the ambient wet-bulb temperature sets the floor: the water can never be cooled below it, so on a humid monsoon day the approach and outlet temperature rise even with the same fan. Dry weather gives the best cooling (and the most evaporation). Fouled or algae-covered fill has less wetted area, so the effective NTU drops and the approach grows.</p>`,
  procedure: ["Set the water flow, inlet water temperature and fan speed. Wait for steady state.", "Record the water inlet and outlet temperatures, the DBT and WBT of air in and out, and the air flow.", "Compute range, approach, effectiveness, Q and the evaporation rate.", "Vary L/G (water-to-air mass ratio) and see the approach change."],
  hidden: r => ({ T: r.range(30, 34), RH: r.range(0.4, 0.6), NTU: r.range(1.0, 1.4) }),
  amb(S) { return [S.p.Ta, S.p.RH / 100, S.h.NTU * (S.p.pk === "f" ? 0.7 : 1)]; },
  params: [{ id: "mw", label: "Water flow", unit: "LPM", min: 2, max: 12, step: 0.5, value: 6 }, { id: "Twi", label: "Hot water inlet", unit: "°C", min: 38, max: 55, step: 0.5, value: 45 }, { id: "fan", label: "Fan (air flow)", unit: "kg/min", min: 4, max: 15, step: 0.5, value: 9 },
    { id: "Ta", label: "Ambient dry-bulb", unit: "°C", min: 20, max: 42, step: 0.5, value: 32 },
    { id: "RH", label: "Ambient relative humidity", unit: "%", min: 15, max: 95, step: 1, value: 50 },
    { id: "pk", label: "Packing (fill)", type: "seg", options: [["c", "Clean"], ["f", "Fouled / algae"]], value: "c" }],
  compute(S) { const P = VLab.psy, [Ta, RHa, NTUe] = this.amb(S), wa = P.w(Ta, RHa), ha = P.h(Ta, wa), Twb = P.Twb(Ta, wa), mw = S.p.mw / 60, ma = S.p.fan / 60;
    // Merkel-style effectiveness model: effectiveness of approaching wet bulb rises with NTU·(G/L)^0.6
    const LG = mw / ma, eff = 1 - Math.exp(-NTUe * Math.pow(1 / LG, 0.6) * 1.1); const Two = S.p.Twi - eff * (S.p.Twi - Twb), Q = mw * 4.187 * (S.p.Twi - Two), hout = ha + Q / ma;
    let Tout = Ta; const f = t => P.h(t, P.w(t, 0.95)) - hout; Tout = VLab.bisect(f, 0, 60); const wout = P.w(Tout, 0.95);
    S.res = { Twb, Two, Q, LG, range: S.p.Twi - Two, appr: Two - Twb, evap: ma * (wout - wa), Tout, wbout: P.Twb(Tout, wout), Ta, wa }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, cx = w * 0.3, top = 30, bot = h - 40, tw = 120;
    D.box(ctx, cx - tw / 2, top, tw, bot - top, "#f1f5f9", "#475569", 2); for (let i = 0; i < 6; i++) { ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(cx - tw / 2, top + 60 + i * 18); ctx.lineTo(cx + tw / 2, top + 50 + i * 18); ctx.stroke(); }
    for (let k = 0; k < 18; k++) { const x = cx - tw / 2 + 8 + (k * 29) % (tw - 16), y = top + 20 + ((S.t || 0) * 80 + k * 23) % (bot - top - 40); ctx.fillStyle = "rgba(37,99,235,.6)"; ctx.fillRect(x, y, 2, 6); }
    for (let k = 0; k < 4; k++) D.arrow(ctx, cx - 30 + k * 20, bot - 4, cx - 30 + k * 20, bot - 30, "rgba(100,116,139,.7)", 1.5, 5);
    D.text(ctx, "hot water " + S.p.Twi + " °C →", cx, top - 10, { align: "center", size: 11, bold: true, color: "#b91c1c" }); D.text(ctx, "cooled water " + r.Two.toFixed(1) + " °C", cx, bot + 16, { align: "center", size: 11, bold: true, color: "#1d4ed8" });
    const x = w * 0.6; [["Air in DBT/WBT", r.Ta.toFixed(1) + " / " + r.Twb.toFixed(1) + " °C"], ["Air out DBT/WBT", r.Tout.toFixed(1) + " / " + r.wbout.toFixed(1) + " °C"], ["L/G", r.LG.toFixed(2)], ["Range", r.range.toFixed(2) + " K"], ["Approach", r.appr.toFixed(2) + " K"]].forEach(([k, v], i) => { D.text(ctx, k, x, 40 + i * 26, { size: 12, color: "#6b7280" }); D.text(ctx, v, x + 130, 40 + i * 26, { size: 13, bold: true }); });
  },
  speeds: [1], timeLabel: false, step(S, dt) { S.t += dt; },
  readouts: S => [["Water in", S.p.Twi, "°C"], ["Water out", S.res.Two.toFixed(2), "°C"], ["Air in DBT", S.res.Ta.toFixed(1), "°C"], ["Air in WBT", S.res.Twb.toFixed(1), "°C"], ["Air out DBT", S.res.Tout.toFixed(1), "°C"], ["Air out WBT", S.res.wbout.toFixed(1), "°C"]],
  plots: [{ id: "a", title: "Approach vs L/G", make(S) { const save = S.p.mw, pts = []; for (let m = 2; m <= 12; m += 0.5) { S.p.mw = m; S.cfg.compute(S); pts.push([S.res.LG, S.res.appr]); } S.p.mw = save; S.cfg.compute(S); return { xlabel: "L/G", ylabel: "approach (K)", series: [{ name: "model", pts }, { name: "readings", type: "scatter", pts: S.rows.map(r => [r[0] / r[5], r[2] - r[4]]) }] }; } }],
  record: { cols: ["water (kg/min)", "T<sub>w,in</sub>", "T<sub>w,out</sub>", "air DBT in", "air WBT in", "air (kg/min)", "packing"], dp: [1, 1, 2, 1, 1, 1, null], row: S => [S.p.mw, S.p.Twi, VLab.meas(S.res.Two, .05, .1), VLab.meas(S.res.Ta, .05, .1), VLab.meas(S.res.Twb, .05, .1), S.p.fan, S.p.pk] },
  checks: [{ label: "Range", unit: "K", answer: S => S.res.range, tol: .04 }, { label: "Effectiveness", unit: "", answer: S => S.res.range / (S.res.range + S.res.appr), tol: .04 }, { label: "Heat rejected", unit: "kW", answer: S => S.res.Q, tol: .04 }, { label: "Evaporation (make-up) rate", unit: "g/s", answer: S => S.res.evap * 1000, tol: .1 }],
  viva: [["Why can't the water be cooled below the air's wet-bulb temperature?", "At the wet bulb the air is saturated at the water surface, so there's no driving force for further evaporation."],
    ["Why does a lower L/G give a smaller approach?", "More air per kg of water can absorb more moisture and heat."],
    ["Why is make-up water needed beyond the evaporation loss?", "Drift losses, and blowdown to stop dissolved salts concentrating."],
    ["Name two applications of cooling towers.", "Condenser cooling water for power plants and for large air-conditioning chillers."]]
});
