VLab.lab({
  id: "forced-convection-pipe", no: "17", title: "Forced Convection inside a Heated Pipe", unit: "Unit 5 · Forced convection", std: true,
  blurb: "Air blown through an electrically heated tube. Orifice meter, wall and bulk temperatures, h and Nu against Dittus–Boelter.",
  aim: "To determine the <b>convective heat transfer coefficient</b> for turbulent air flow through a uniformly heated pipe, and to compare the experimental Nusselt number with the <b>Dittus–Boelter</b> correlation.",
  theory: `<p>A copper tube (inner diameter and heated length you choose; standard set-up ID 25 mm × 400 mm) is wrapped with a band heater and lagged. Air from a blower passes through an orifice meter (d<sub>o</sub> = 25 mm in a 50 mm line, C<sub>d</sub> = 0.64) before entering the tube. Five thermocouples (T1–T5) measure the wall; T6 and T7 measure air in and out.</p>
  <div class="eq">Q<sub>air</sub> = C<sub>d</sub>A<sub>o</sub>√(2gh<sub>w</sub>ρ<sub>w</sub>/ρ<sub>a</sub>) &nbsp;&nbsp; ṁ = ρ<sub>a</sub>Q<sub>air</sub> &nbsp;&nbsp; V = Q<sub>air</sub>/(πD²/4)</div>
  <div class="eq">Q = ṁc<sub>p</sub>(T<sub>7</sub> − T<sub>6</sub>) &nbsp;&nbsp; h = Q / [πDL(T̄<sub>w</sub> − T̄<sub>b</sub>)], &nbsp; T̄<sub>b</sub> = (T₆ + T₇)/2</div>
  <div class="eq">Nu = hD/k, &nbsp; Re = VD/ν, &nbsp; Dittus–Boelter (heating): Nu = 0.023 Re<sup>0.8</sup> Pr<sup>0.4</sup></div>
  <p class="note">Use air properties at the mean bulk temperature. Expect your Nu to come out slightly above Dittus–Boelter, because a short heated length (16 diameters in the standard tube) keeps much of the tube in the entrance region, where h is higher.</p>
  <p><b>Things to try:</b> a longer tube (L/D &gt; 40) brings Nu down towards Dittus–Boelter; a rough (corroded or ribbed) tube raises h well above the smooth-tube correlation; a smaller diameter at the same flow gives a higher Re; warmer inlet air changes the properties and the Re for the same orifice reading.</p>`,
  procedure: ["Switch on the blower, set the valve, then set the heater voltage. Press Start.", "Wait for steady state: wall and outlet temperatures stop changing.",
    "Record the manometer, V, I and T1–T7.", "Repeat for 4–5 valve settings at the same heater voltage.", "For each reading compute Re, h and Nu. Plot Nu against Re on log-log axes against Dittus–Boelter."],
  hidden: r => ({ f: r.range(1.0, 1.06), rough: r.range(1.3, 1.5), loss: r.range(0.04, 0.1), Rh: r.range(95, 110) }),
  params: [{ id: "valve", label: "Blower valve opening", unit: "%", min: 15, max: 100, step: 5, value: 60 },
    { id: "V", label: "Heater voltage", unit: "V", min: 0, max: 200, step: 1, value: 120 },
    { id: "Dmm", label: "Tube inner diameter", type: "seg", options: [["20", "20 mm"], ["25", "25 mm"], ["32", "32 mm"]], value: "25", reset: true },
    { id: "Lt", label: "Heated length", unit: "m", min: 0.3, max: 1.5, step: 0.1, value: 0.4, reset: true },
    { id: "srf", label: "Tube inner surface", type: "seg", options: [["s", "Smooth"], ["r", "Rough / ribbed"]], value: "s", reset: true },
    { id: "Tin", label: "Inlet air temperature", unit: "°C", min: 15, max: 45, step: 1, value: 30, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  geo(S) { S.D = +S.p.Dmm / 1000; S.L = S.p.Lt; S.Ti = S.p.Tin; S.xtc = [0.1, 0.3, 0.5, 0.7, 0.9].map(f => f * S.L); },
  init(S) { S.D = 0.025; S.L = 0.4; S.Ti = 30; S.Ao = Math.PI * 0.025 * 0.025 / 4; S.Cd = 0.64; S.xtc = [0.04, 0.12, 0.2, 0.28, 0.36]; },
  reset(S) { this.geo(S); S.t = 0; S.Tw = S.xtc.map(() => S.Ti); S.To = S.Ti; S.hist = []; },
  compute(S) {
    this.geo(S); const hw = 0.008 + 0.16 * (S.p.valve / 100) ** 2, rhoA = VLab.air(VLab.K(S.Ti)).rho;
    const Qv = S.Cd * S.Ao * Math.sqrt(2 * 9.81 * hw * 1000 / rhoA), md = rhoA * Qv, Ap = Math.PI * S.D * S.D / 4;
    const P = S.p.V ** 2 / S.h.Rh, Q = P * (1 - S.h.loss);
    const To = S.Ti + Q / (md * 1007), Tb = (S.Ti + To) / 2, a = VLab.air(VLab.K(Tb));
    const Re = 4 * md / (Math.PI * S.D * a.mu), Nu = 0.023 * Re ** 0.8 * a.Pr ** 0.4, hfd = Nu * a.k / S.D * S.h.f * (S.p.srf === "r" ? S.h.rough : 1);
    const qf = Q / (Math.PI * S.D * S.L);
    const Tw = S.xtc.map(x => S.Ti + (To - S.Ti) * x / S.L + qf / (hfd * (1 + 1.4 / (x / S.D + 1))));
    S.res = { hw, md, Vp: Qv / Ap, P, Q, ToS: To, TwS: Tw, Re, NuDB: Nu, hfd, I: S.p.V / S.h.Rh };
  },
  step(S, dt) { const f = 1 - Math.exp(-dt / 500); S.Tw = S.Tw.map((T, i) => T + (S.res.TwS[i] - T) * f); S.To += (S.res.ToS - S.To) * (1 - Math.exp(-dt / 300)); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 15) S.hist.push([S.t, ...S.Tw, S.To]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 90, x1 = w - 70, cy = h / 2, r = 26, lo = S.Ti, hi = Math.max(80, ...S.res.TwS) + 2;
    D.box(ctx, x0 - 10, cy - r - 22, x1 - x0 + 20, 2 * r + 44, "#f3f4f6", "#d1d5db");
    D.coil(ctx, x0, cy - r - 10, x1, 5); D.coil(ctx, x0, cy + r + 10, x1, 5);
    const n = 50; for (let i = 0; i < n; i++) { const x = S.L * i / n, Tb = S.Ti + (S.To - S.Ti) * x / S.L; const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); const Tw = S.Ti + (S.Tw[Math.min(4, Math.floor(i / 10))] - S.Ti); g.addColorStop(0, VLab.heatT(Tw, lo, hi)); g.addColorStop(.25, VLab.heatT(Tb, lo, hi)); g.addColorStop(.75, VLab.heatT(Tb, lo, hi)); g.addColorStop(1, VLab.heatT(Tw, lo, hi)); ctx.fillStyle = g; ctx.fillRect(x0 + (x1 - x0) * i / n, cy - r, (x1 - x0) / n + 1, 2 * r); }
    ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.strokeRect(x0, cy - r, x1 - x0, 2 * r); ctx.lineWidth = 1;
    const sp = S.res.Vp * 6; for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) { const X = x0 + ((S.t * sp + k * (x1 - x0) / 6 + j * 25) % (x1 - x0 - 20)); D.arrow(ctx, X, cy - 12 + j * 12, X + 16, cy - 12 + j * 12, "rgba(255,255,255,.75)", 1.5, 5); }
    S.xtc.forEach((x, i) => D.tc(ctx, x0 + (x1 - x0) * x / S.L, cy - r, "T" + (i + 1), S.Tw[i]));
    D.tc(ctx, x0 - 40, cy, "T6 in", S.Ti); D.tc(ctx, x1 + 35, cy, "T7 out", S.To);
    D.arrow(ctx, 10, cy, x0 - 50, cy, "#2563eb", 3); D.text(ctx, "air from orifice meter", 10, cy + 20, { size: 10.5, color: "#2563eb" });
    D.text(ctx, "manometer h_w = " + (S.res.hw * 1000).toFixed(0) + " mm H₂O", 10, 14, { size: 12, bold: true });
    D.colorbar(ctx, w - 130, h - 20, 120, 7, lo, hi);
  },
  readouts: S => [["Manometer h<sub>w</sub>", (S.res.hw * 1000).toFixed(1), "mm H₂O"], ["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(2), "A"]].concat(S.Tw.map((T, i) => ["T" + (i + 1) + " wall", T.toFixed(1), "°C"])).concat([["T6 air in", S.Ti.toFixed(1), "°C"], ["T7 air out", S.To.toFixed(1), "°C"]]),
  plots: [{ id: "x", title: "Wall and bulk temperature along the pipe", make: S => ({ xlabel: "x (mm)", ylabel: "T (°C)", series: [{ name: "wall T1–T5", type: "scatter", pts: S.xtc.map((x, i) => [x * 1000, S.Tw[i]]) }, { name: "bulk air", pts: [[0, S.Ti], [400, S.To]] }] }) },
    { id: "nu", title: "Nu vs Re (your readings)", make(S) { const pts = S.rows.map(r => S.cfg.reduce(S, r)).filter(Boolean); const Re = VLab.logspace(5e3, 1e5, 40); return { xlabel: "Re", ylabel: "Nu", logx: true, logy: true, series: [{ name: "Dittus–Boelter", dash: true, pts: Re.map(x => [x, 0.023 * x ** 0.8 * 0.7 ** 0.4]) }, { name: "experiment", type: "scatter", pts: pts.map(p => [p.Re, p.Nu]) }] }; } }],
  record: { cols: ["h<sub>w</sub> (mm)", "V", "I (A)", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "tube"], dp: [1, 0, 2, 1, 1, 1, 1, 1, 1, 1, null],
    row: S => [VLab.meas(S.res.hw * 1000, .4, .5), VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .005, .01), ...S.Tw.map(T => VLab.meas(T, .12, .1)), S.Ti, VLab.meas(S.To, .1, .1), "Ø" + S.p.Dmm + " L" + S.p.Lt + (S.p.srf === "r" ? " rough" : "")] },
  reduce(S, r) { const rhoA = VLab.air(VLab.K(r[8])).rho, Qv = S.Cd * S.Ao * Math.sqrt(2 * 9.81 * r[0] / 1000 * 1000 / rhoA), md = rhoA * Qv; const Tb = (r[8] + r[9]) / 2, a = VLab.air(VLab.K(Tb)); const Q = md * a.cp * (r[9] - r[8]); const Tw = (r[3] + r[4] + r[5] + r[6] + r[7]) / 5; const h = Q / (Math.PI * S.D * S.L * (Tw - Tb)); const V = Qv / (Math.PI * S.D * S.D / 4); return { Re: V * S.D / a.nu, h, Nu: h * S.D / a.k, Q, NuDB: 0.023 * (V * S.D / a.nu) ** 0.8 * a.Pr ** 0.4 }; },
  checks: [{ label: "Reynolds number (last reading)", unit: "", answer: S => S.rows.length ? S.cfg.reduce(S, S.rows.at(-1)).Re : NaN, tol: .05 },
    { label: "Experimental h", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.reduce(S, S.rows.at(-1)).h : NaN, tol: .08 },
    { label: "Experimental Nu", unit: "", answer: S => S.rows.length ? S.cfg.reduce(S, S.rows.at(-1)).Nu : NaN, tol: .08 },
    { label: "Nu from Dittus–Boelter", unit: "", answer: S => S.rows.length ? S.cfg.reduce(S, S.rows.at(-1)).NuDB : NaN, tol: .05 }],
  viva: [["Why is Q computed from the air's temperature rise, not from V·I?", "Part of the electrical power leaks through the lagging. The air enthalpy rise measures what was actually convected."],
    ["Why does the wall temperature rise along the pipe?", "With uniform heat flux, the bulk air warms linearly. T<sub>w</sub> − T<sub>b</sub> = q″/h stays nearly constant once the flow is fully developed."],
    ["What is the exponent on Pr in Dittus–Boelter, and why does it differ for cooling?", "0.4 for heating and 0.3 for cooling. It accounts for viscosity changing near a hot or cold wall."],
    ["What are the validity limits of Dittus–Boelter?", "Re &gt; 10 000, 0.6 &lt; Pr &lt; 160, L/D &gt; 10, and moderate wall-to-bulk temperature differences."],
    ["How does h scale with velocity in turbulent pipe flow?", "h ∝ V<sup>0.8</sup>, so doubling the flow raises h by about 74%."]]
});
