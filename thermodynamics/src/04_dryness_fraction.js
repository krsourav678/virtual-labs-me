VLab.lab({
  id: "dryness-fraction", no: "4", title: "Dryness Fraction of Steam: Separating and Throttling Calorimeter", unit: "Unit 1 · Properties of substances", std: true,
  blurb: "Wet steam passes through a separator, then a throttling valve. Weigh the water, read the throttled temperature and combine for the true dryness fraction.",
  aim: "To determine the <b>dryness fraction</b> of wet steam from a boiler using a <b>combined separating and throttling calorimeter</b>.",
  theory: `<p>Steam from the main (gauge pressure read on a Bourdon gauge) first enters a <b>separating calorimeter</b>, which removes part of the water mechanically (mass M<sub>w</sub> collected). It then passes through a <b>throttling valve</b> into a small chamber at about atmospheric pressure, where it becomes slightly superheated. The steam is finally condensed and weighed (M<sub>s</sub>).</p>
  <div class="eq">Separator: x₁ = M<sub>s</sub>/(M<sub>s</sub> + M<sub>w</sub>)</div>
  <div class="eq">Throttling (h constant): h<sub>f1</sub> + x₂ h<sub>fg1</sub> = h<sub>sup</sub>(p₂, T₂) &nbsp;⇒&nbsp; x₂ = (h<sub>sup</sub> − h<sub>f1</sub>)/h<sub>fg1</sub></div>
  <div class="eq">True dryness fraction: x = x₁ · x₂</div>
  <p>Use p₁ = gauge + 101.3 kPa, and p₂ = 101.3 kPa + manometer reading. Take h<sub>sup</sub>(p₂, T₂) from the lab steam table (Exp 3).</p>
  <p class="note">The throttling calorimeter alone only works if the steam is dry enough to become superheated after throttling (x above about 0.95). That's why the separator comes first.</p>
  <p><b>Choices:</b> steam picks up moisture as it flows through a long uninsulated main (condensation on the cold pipe walls), so sample near the point of use. The throttling calorimeter assumes adiabatic throttling (h₁ = h₂); if it is bare, heat loss lowers h₂ and T₂, and the x₂ you calculate is too low.</p>`,
  procedure: ["Open the steam valve and run for a few minutes to warm the calorimeters.", "Run for a timed period (e.g. 5 minutes). Record p₁ (gauge), the throttling-chamber pressure (manometer) and T₂.", "Weigh the water collected from the separator (M<sub>w</sub>) and the condensate (M<sub>s</sub>).", "Compute x₁, x₂ and x."],
  hidden: r => ({ x: r.range(0.86, 0.95), e: r.range(0.7, 0.85) }),
  params: [{ id: "pg", label: "Boiler steam pressure (gauge)", unit: "bar", min: 4, max: 10, step: 0.1, value: 7 }, { id: "t", label: "Run duration", unit: "min", min: 2, max: 10, step: 1, value: 5 },
    { id: "loc", label: "Sampling point", type: "seg", options: [["n", "Near boiler"], ["f", "End of a long bare steam main"]], value: "n" },
    { id: "lag", label: "Throttling calorimeter", type: "seg", options: [["l", "Well lagged"], ["b", "Bare (heat loss)"]], value: "l" }],
  xt(S) { return S.h.x * (S.p.loc === "f" ? 0.95 : 1); },
  compute(S) { const P1 = S.p.pg * 100 + 101.3, x = this.xt(S), x2 = x / (x + (1 - x) * (1 - S.h.e)), q = VLab.steam.satP(P1), hh = q.hf + x2 * q.hfg - (S.p.lag === "b" ? 9 : 0), P2 = 101.3 + 1.2, s2 = VLab.steam.ph(P2, hh), mdot = 0.004 + 0.0006 * S.p.pg, mt = mdot * S.p.t * 60, Ms = mt * x / x2 * x2 / (x / x2) * 0 + mt * (x + (1 - x) * (1 - S.h.e)), Mw = mt - Ms; S.res = { P1, P2, x2, T2: s2.T, superheated: s2.phase === "superheated", Ms, Mw }; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, y = h * 0.4;
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w * 0.25, y); ctx.moveTo(w * 0.3, y); ctx.lineTo(w * 0.5, y); ctx.stroke(); ctx.lineWidth = 1;
    D.box(ctx, w * 0.22, y - 40, 50, 110, "#cbd5e1", "#334155", 2); D.text(ctx, "separator", w * 0.22 + 25, y - 48, { align: "center", size: 11 }); D.box(ctx, w * 0.22 + 10, y + 75, 30, 30, "rgba(37,99,235,.5)", "#334155"); D.text(ctx, "M_w " + r.Mw.toFixed(3) + " kg", w * 0.22 + 25, y + 118, { align: "center", size: 11, bold: true });
    D.box(ctx, w * 0.48, y - 10, 16, 20, "#111"); D.text(ctx, "throttle", w * 0.48 + 8, y - 18, { align: "center", size: 10.5 });
    D.box(ctx, w * 0.55, y - 30, 70, 60, "#fecaca", "#334155", 2); D.text(ctx, "T₂ " + r.T2.toFixed(1) + " °C", w * 0.55 + 35, y, { align: "center", size: 12, bold: true, color: "#b91c1c" });
    D.box(ctx, w * 0.75, y - 20, 60, 90, "#e0f2fe", "#334155"); D.text(ctx, "condenser", w * 0.75 + 30, y - 28, { align: "center", size: 11 }); D.box(ctx, w * 0.75 + 15, y + 80, 30, 30, "rgba(37,99,235,.5)", "#334155"); D.text(ctx, "M_s " + r.Ms.toFixed(3) + " kg", w * 0.75 + 30, y + 124, { align: "center", size: 11, bold: true });
    D.text(ctx, "Bourdon gauge p₁ = " + S.p.pg.toFixed(1) + " bar (g)", 10, 20, { size: 12, bold: true }); D.text(ctx, "manometer in chamber: +1.2 kPa", w * 0.55, y + 46, { size: 10.5 });
    if (!r.superheated) D.text(ctx, "⚠ steam not superheated after throttling: x₂ cannot be found", w / 2, h - 10, { align: "center", size: 12, bold: true, color: "#b91c1c" });
  },
  readouts: S => [["p₁ (gauge)", S.p.pg.toFixed(1), "bar"], ["Chamber pressure", (S.res.P2).toFixed(1), "kPa abs"], ["T₂", S.res.T2.toFixed(1), "°C"], ["Separator water M<sub>w</sub>", S.res.Mw.toFixed(3), "kg"], ["Condensate M<sub>s</sub>", S.res.Ms.toFixed(3), "kg"]],
  record: { cols: ["p₁ (bar g)", "T₂ (°C)", "M<sub>w</sub> (kg)", "M<sub>s</sub> (kg)", "set-up"], dp: [1, 1, 3, 3, null], row: S => [S.p.pg, VLab.meas(S.res.T2, .2, .1), VLab.meas(S.res.Mw, .002, .001), VLab.meas(S.res.Ms, .002, .001), (S.p.loc === "f" ? "far, " : "near, ") + (S.p.lag === "b" ? "bare" : "lagged")] },
  checks: [{ label: "x₁ (separator)", unit: "", answer: S => { const r = S.rows.at(-1); return r ? r[3] / (r[2] + r[3]) : NaN; }, tol: .01 }, { label: "x₂ (throttling)", unit: "", answer: S => S.res.x2, tol: .01 }, { label: "True dryness fraction x of the steam at the sampling point", unit: "", answer: S => S.cfg.xt(S), tol: .02 }],
  viva: [["Why is the enthalpy the same before and after throttling?", "Throttling is adiabatic, does no work, and the kinetic energy change is negligible, so h₁ = h₂."],
    ["Why can't a separating calorimeter alone give the true dryness fraction?", "It can't remove all the water droplets, so it overestimates x."],
    ["Why must the steam be superheated after throttling?", "Only then do p₂ and T₂ fix its enthalpy. A wet state would need another property."],
    ["Why is the steam allowed to flow for some time before readings?", "To heat the calorimeters to steady state so that condensation on cold walls doesn't add water."]]
});
