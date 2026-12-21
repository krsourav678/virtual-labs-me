VLab.lab({
  id: "natural-convection-cylinder", no: "21", title: "Natural Convection from a Vertical Cylinder", unit: "Unit 6 · Natural convection", std: true,
  blurb: "Heated vertical tube in still air with seven thermocouples. Find h, Gr, Ra and compare with laminar correlations.",
  aim: "To determine the natural convection heat transfer coefficient from a heated <b>vertical cylinder</b> in still air, and to compare it with the theoretical correlation.",
  theory: `<p>A polished brass tube (D = 38 mm, L = 500 mm) is heated by an internal element and stands in a glass-fronted enclosure. Seven thermocouples are spaced along its height. Heated air rises along the surface as a buoyant boundary layer.</p>
  <div class="eq">h<sub>exp</sub> = P / [πDL (T̄<sub>s</sub> − T<sub>∞</sub>)]</div>
  <div class="eq">Gr = gβ(T̄<sub>s</sub> − T<sub>∞</sub>)L³/ν², &nbsp; Ra = Gr·Pr, &nbsp; β = 1/T<sub>f</sub> (K)</div>
  <div class="eq">Laminar (10⁴ &lt; Ra &lt; 10⁹): Nu<sub>L</sub> = 0.59 Ra<sup>1/4</sup> &nbsp;&nbsp; Churchill–Chu (all Ra): Nu = {0.825 + 0.387Ra<sup>1/6</sup>/[1+(0.492/Pr)<sup>9/16</sup>]<sup>8/27</sup>}²</div>
  <p class="note">The surface temperature <b>rises with height</b>: the boundary layer thickens and h falls upward. h<sub>exp</sub> includes a little radiation, so it usually sits slightly above the pure-convection correlation.</p>`,
  procedure: ["Set the heater (dimmerstat) and press Start.", "Wait for steady state (about 45–60 min of apparatus time).", "Record V, I, T1–T7 and the enclosure air temperature T8.", "Average T1–T7, then compute h<sub>exp</sub>, Gr, Ra and h<sub>theory</sub>.", "Plot T against height and explain the trend."],
  hidden: r => ({ eps: r.range(0.06, 0.16), Rh: r.range(420, 480) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 200, step: 1, value: 100 }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.D = 0.038; S.L = 0.5; S.Ta = 28; S.ztc = [0.035, 0.105, 0.175, 0.245, 0.315, 0.385, 0.455]; },
  reset(S) { S.t = 0; S.T = S.ztc.map(() => S.Ta); S.hist = []; },
  hth(S, Tm) { const Tf = VLab.K((Tm + S.Ta) / 2), a = VLab.air(Tf), Ra = 9.81 / Tf * Math.max(0.1, Tm - S.Ta) * S.L ** 3 / (a.nu * a.alpha); return { Ra, Gr: Ra / a.Pr, h059: 0.59 * Ra ** .25 * a.k / S.L, hCC: Math.pow(0.825 + 0.387 * Math.pow(Ra, 1 / 6) / Math.pow(1 + Math.pow(0.492 / a.Pr, 9 / 16), 8 / 27), 2) * a.k / S.L, a }; },
  compute(S) {
    const P = S.p.V ** 2 / S.h.Rh, A = Math.PI * S.D * S.L; let Tm = S.Ta + 40;
    for (let i = 0; i < 30; i++) { const hc = this.hth(S, Tm).hCC, hr = S.h.eps * 5.67e-8 * (VLab.K(Tm) ** 2 + VLab.K(S.Ta) ** 2) * (VLab.K(Tm) + VLab.K(S.Ta)); Tm = S.Ta + 0.5 * (Tm - S.Ta) + 0.5 * P / ((hc + hr) * A); }
    const prof = S.ztc.map(z => Math.pow(z / S.L, 0.2)), mean = prof.reduce((a, b) => a + b) / prof.length;
    S.res = { P, I: S.p.V / S.h.Rh, Tm, TS: prof.map(f => S.Ta + (Tm - S.Ta) * f / mean) };
  },
  step(S, dt) { const f = 1 - Math.exp(-dt / 700); S.T = S.T.map((T, i) => T + (S.res.TS[i] - T) * f); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 20) S.hist.push([S.t, S.T[0], S.T[3], S.T[6]]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w * 0.32, y0 = 25, y1 = h - 20, r = 14, lo = S.Ta, hi = Math.max(60, ...S.res.TS) + 2;
    D.box(ctx, cx - 120, 10, 240, h - 20, "rgba(224,242,254,.35)", "#94a3b8");
    const n = 40; for (let i = 0; i < n; i++) { const z = i / n, T = S.Ta + (S.T[3] - S.Ta) * Math.pow(Math.max(z, .02), .2) / 0.86; ctx.fillStyle = VLab.heatT(T, lo, hi); ctx.fillRect(cx - r, y1 - (y1 - y0) * (i + 1) / n, 2 * r, (y1 - y0) / n + 1); }
    ctx.strokeStyle = "#374151"; ctx.strokeRect(cx - r, y0, 2 * r, y1 - y0);
    // boundary layer outline and rising plume particles
    const dT = Math.max(1, S.T[3] - S.Ta);
    ctx.fillStyle = "rgba(234,88,12,.08)"; ctx.beginPath(); ctx.moveTo(cx + r, y1); for (let i = 0; i <= 30; i++) { const z = i / 30; ctx.lineTo(cx + r + 6 + 40 * Math.pow(z, .25) * Math.pow(30 / dT, .25), y1 - (y1 - y0) * z); } ctx.lineTo(cx + r, y0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - r, y1); for (let i = 0; i <= 30; i++) { const z = i / 30; ctx.lineTo(cx - r - 6 - 40 * Math.pow(z, .25) * Math.pow(30 / dT, .25), y1 - (y1 - y0) * z); } ctx.lineTo(cx - r, y0); ctx.fill();
    for (let k = 0; k < 14; k++) { const s = ((S.t * Math.sqrt(dT) * 0.02 + k / 14) % 1), side = k % 2 ? 1 : -1, z = s; ctx.fillStyle = "rgba(234,88,12,.6)"; ctx.beginPath(); ctx.arc(cx + side * (r + 8 + 25 * Math.pow(z, .25) * Math.pow(30 / dT, .25) * 0.6), y1 - (y1 - y0) * z, 2, 0, 7); ctx.fill(); }
    S.ztc.forEach((z, i) => { const Y = y1 - (y1 - y0) * z / S.L; D.tc(ctx, cx + r, Y, ""); D.text(ctx, "T" + (i + 1) + " " + S.T[i].toFixed(1), cx + r + 60, Y, { size: 11, bg: "rgba(255,255,255,.85)" }); });
    D.tc(ctx, cx - 100, 40, "T8 air", S.Ta);
    const x = w * .7; D.text(ctx, "P = " + S.res.P.toFixed(1) + " W", x, 40, { size: 14, bold: true }); D.text(ctx, "mean T_s = " + (S.T.reduce((a, b) => a + b) / 7).toFixed(1) + " °C", x, 66, { size: 13 });
    D.colorbar(ctx, w - 130, h - 20, 120, 7, lo, hi);
  },
  readouts: S => [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(3), "A"], ["T8 enclosure air", S.Ta, "°C"], ["Mean T1–T7", (S.T.reduce((a, b) => a + b) / 7).toFixed(1), "°C"]],
  plots: [{ id: "z", title: "Surface temperature vs height", make: S => ({ xlabel: "T (°C)", ylabel: "height (mm)", series: [{ name: "T1–T7", pts: S.ztc.map((z, i) => [S.T[i], z * 1000]) }, { name: "points", type: "scatter", pts: S.ztc.map((z, i) => [S.T[i], z * 1000]) }] }) },
    { id: "t", title: "Approach to steady state", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: [["T1", 1], ["T4", 2], ["T7", 3]].map(([n, j]) => ({ name: n, pts: S.hist.map(p => [p[0] / 60, p[j]]) })) }) }],
  record: { cols: ["V", "I (A)", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"], dp: [0, 3, 1, 1, 1, 1, 1, 1, 1, 1], row: S => [VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .002, .001), ...S.T.map(T => VLab.meas(T, .12, .1)), S.Ta] },
  red(S, r) { const P = r[0] * r[1], Tm = r.slice(2, 9).reduce((a, b) => a + b) / 7, th = this.hth(S, Tm); return { h: P / (Math.PI * S.D * S.L * (Tm - r[9])), Ra: th.Ra, Gr: th.Gr, h059: th.h059 }; },
  checks: [{ label: "Experimental h", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).h : NaN, tol: .06 },
    { label: "Grashof number (L = 0.5 m)", unit: "", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).Gr : NaN, tol: .08 },
    { label: "Theoretical h from Nu = 0.59 Ra<sup>1/4</sup>", unit: "W/m²K", answer: S => S.rows.length ? S.cfg.red(S, S.rows.at(-1)).h059 : NaN, tol: .06 }],
  viva: [["What drives the flow in natural convection?", "Density differences caused by temperature differences in a gravity field (buoyancy)."],
    ["Why is the top of the cylinder hotter?", "The boundary layer thickens upward and carries already-heated air, so h falls with height."],
    ["What role does Gr play?", "It is the ratio of buoyancy to viscous forces, playing the part Re does in forced convection. Ra = Gr·Pr ≈ 10⁹ marks transition."],
    ["Can a vertical cylinder be treated as a vertical plate?", "Yes, if D ≥ 35L/Gr<sup>1/4</sup>, when the boundary layer is thin compared with the diameter."],
    ["Why is the tube polished?", "Low emissivity keeps the radiation loss small, so most of the heat leaves by convection."]]
});
