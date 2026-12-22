VLab.lab({
  id: "heat-balance-sheet", no: "13", title: "Heat Balance Sheet of a Diesel Engine", unit: "Unit 4 · Power cycles and IC engines", std: true,
  blurb: "Where does the fuel energy go? Brake power, jacket cooling water, exhaust gas (via exhaust calorimeter) and unaccounted losses.",
  aim: "To prepare the <b>heat balance sheet</b> of a single-cylinder diesel engine at a given load, accounting for brake power, heat to cooling water, heat carried by exhaust gases, and unaccounted losses.",
  theory: `<p>The engine of Exp 12 also has a jacket-cooling water circuit and an exhaust-gas calorimeter (a water-cooled heat exchanger on the exhaust pipe). Flows are read on rotameters (LPH) and temperatures by thermocouples.</p>
  <div class="eq">Heat supplied: Q<sub>s</sub> = ṁ<sub>f</sub> × CV</div>
  <div class="eq">Cooling water: Q<sub>cw</sub> = ṁ<sub>w</sub>c<sub>w</sub>(T₂ − T₁)</div>
  <div class="eq">Exhaust: Q<sub>ex</sub> = ṁ<sub>we</sub>c<sub>w</sub>(T₄ − T₃) + (ṁ<sub>a</sub> + ṁ<sub>f</sub>)c<sub>pg</sub>(T₆ − T<sub>amb</sub>), c<sub>pg</sub> = 1.05 kJ/kg·K</div>
  <div class="eq">Unaccounted = Q<sub>s</sub> − BP − Q<sub>cw</sub> − Q<sub>ex</sub> (radiation, lube oil, incomplete combustion…)</div>
  <p>T₅ is the exhaust temperature entering the calorimeter and T₆ is the gas leaving it. The air flow ṁ<sub>a</sub> is read from the air box as in Exp 12 (given here directly).</p>
  <p><b>Choices:</b> scale in the cooling-jacket passages insulates the cylinder walls, so less heat reaches the jacket water and the engine runs hotter — the "unaccounted" share (radiation and convection from the hot block) grows. A bare exhaust calorimeter loses heat to the room, so the exhaust heat worked out from its water and gas temperatures comes out too low; compare it with the true value.</p>`,
  procedure: ["Set the load. Wait until all temperatures are steady.", "Record W, the fuel time, ṁ<sub>a</sub>, both water flows and T₁–T₆.", "Compute each heat quantity per minute (or as kW) and its percentage of Q<sub>s</sub>.", "Repeat at 3 loads and compare."],
  hidden: r => ({ fc: r.range(0.26, 0.31), fe: r.range(0.26, 0.31), eti: r.range(0.33, 0.37), FP: r.range(0.8, 1.05) }),
  params: [{ id: "W", label: "Dynamometer load W", unit: "kg", min: 2, max: 14, step: 0.5, value: 10 }, { id: "cw", label: "Jacket water flow", unit: "LPH", min: 150, max: 500, step: 10, value: 300 }, { id: "ew", label: "Exhaust calorimeter water flow", unit: "LPH", min: 100, max: 400, step: 10, value: 200 },
    { id: "sc", label: "Cooling-jacket passages", type: "seg", options: [["c", "Clean"], ["s", "Scaled"]], value: "c" },
    { id: "lg", label: "Exhaust calorimeter", type: "seg", options: [["l", "Lagged"], ["b", "Bare"]], value: "l" }],
  speeds: [10, 60], speed: 60,
  reset(S) { S.t = 0; S.k = 0; },
  compute(S) { const N = 1500 - 4 * S.p.W, BP = 2 * Math.PI * N * S.p.W * 9.81 * 0.185 / 60000, IP = BP + S.h.FP, Qs = IP / S.h.eti, mf = Qs / 42000, ma = 0.0075 * (1 - 0.01 * S.p.W);
    const Qcw = S.h.fc * Qs * (S.p.sc === "s" ? 0.8 : 1), Qex = S.h.fe * Qs * (1 + 0.1 * S.p.W / 14), Tamb = 29, mw = S.p.cw / 3600, me = S.p.ew / 3600, T1 = 28, T2 = T1 + Qcw / (mw * 4.187), Tg = Tamb + Qex / ((ma + mf) * 1.05);
    const T6 = Tamb + 0.45 * (Tg - Tamb), Qwe = Qex - (ma + mf) * 1.05 * (T6 - Tamb), T3 = 28, T4 = T3 + Qwe * (S.p.lg === "b" ? 0.85 : 1) / (me * 4.187);
    S.res = { N, BP, Qs, mf, ma, Qcw, Qex, T1, T2, T3, T4, T5: Tg, T6, Tamb, t10: 10e-6 * 830 / mf, un: Qs - BP - Qcw - Qex }; if (S.k === undefined) this.reset(S); },
  step(S, dt) { S.t += dt; S.k = 1 - Math.exp(-S.t / 400); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, k = S.k, cur = (T, base) => base + (T - base) * k;
    const items = [["T₁ jacket in", r.T1], ["T₂ jacket out", cur(r.T2, r.T1)], ["T₃ calorimeter water in", r.T3], ["T₄ calorimeter water out", cur(r.T4, r.T3)], ["T₅ exhaust in", cur(r.T5, r.Tamb)], ["T₆ exhaust out", cur(r.T6, r.Tamb)]];
    D.text(ctx, "Thermocouple selector (steady after ~30 min)", 14, 20, { size: 12, bold: true });
    items.forEach(([l, v], i) => { D.text(ctx, l, 14, 48 + i * 24, { size: 12, color: "#6b7280" }); D.text(ctx, v.toFixed(1) + " °C", 210, 48 + i * 24, { size: 13, bold: true, color: "#c2410c" }); });
    const x = Math.max(w * 0.55, 330), tot = r.Qs, parts = [["Brake power", r.BP, "#16a34a"], ["Cooling water", r.Qcw, "#2563eb"], ["Exhaust", r.Qex, "#ea580c"], ["Unaccounted", r.un, "#9ca3af"]];
    if (S.k > 0.95) { let y = 40; D.text(ctx, "Energy split (true, at steady state)", x, 20, { size: 12, bold: true }); parts.forEach(([l, v, c]) => { D.box(ctx, x, y, (w - x - 20) * v / tot, 16, c); D.text(ctx, l + " " + (100 * v / tot).toFixed(1) + "%", x, y + 28, { size: 11 }); y += 44; }); }
    else D.text(ctx, "warming up… " + (100 * S.k).toFixed(0) + "%", x, 40, { size: 13, color: "#b45309" });
  },
  readouts: S => [["Load W", S.p.W, "kg"], ["Speed", S.res.N.toFixed(0), "rpm"], ["Fuel 10 cc in", S.res.t10.toFixed(1), "s"], ["Air flow", (S.res.ma * 3600).toFixed(1), "kg/h"], ["Jacket water", S.p.cw, "LPH"], ["Calorimeter water", S.p.ew, "LPH"]],
  record: { cols: ["set-up", "W (kg)", "t<sub>10cc</sub> (s)", "T₁", "T₂", "T₃", "T₄", "T₅", "T₆"], dp: [null, 1, 1, 1, 1, 1, 1, 1, 1], row: S => S.k < 0.9 ? null : [S.p.sc + "/" + S.p.lg, S.p.W, VLab.meas(S.res.t10, .2, .1), S.res.T1, VLab.meas(S.res.T2, .2, .1), S.res.T3, VLab.meas(S.res.T4, .2, .1), VLab.meas(S.res.T5, 1, 1), VLab.meas(S.res.T6, .5, 1)], note: "Readings are accepted only after warm-up (steady state)." },
  checks: [{ label: "Heat supplied by fuel Q<sub>s</sub>", unit: "kW", answer: S => S.res.Qs, tol: .03 }, { label: "Heat to jacket cooling water", unit: "kW", answer: S => S.res.Qcw, tol: .05 }, { label: "True heat carried away by exhaust", unit: "kW", answer: S => S.res.Qex, tol: .07 }, { label: "Unaccounted losses (% of Q<sub>s</sub>)", unit: "%", answer: S => 100 * S.res.un / S.res.Qs, tol: 3, abs: true }],
  viva: [["Why is only about a third of the fuel energy converted to brake power?", "The second law requires heat rejection, and real engines also lose heat to the cooling water, exhaust and friction."],
    ["How could exhaust heat be recovered?", "Turbocharging, waste-heat boilers, or organic Rankine cycles."],
    ["What makes up the 'unaccounted' losses?", "Radiation and convection from the engine surfaces, heat to lube oil, incomplete combustion and measurement errors."],
    ["Why must the engine reach steady state before readings are taken?", "During warm-up the engine block stores heat, so the flows to water and exhaust are temporarily underestimated."]]
});
