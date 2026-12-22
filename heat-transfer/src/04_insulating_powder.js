VLab.lab({
  id: "insulating-powder", no: "4", title: "Thermal Conductivity of Insulating Powder (Concentric Spheres)", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Heated inner copper sphere surrounded by powder inside an outer sphere. Choose the powder, how tightly it is packed and the outer-sphere size, and see k change with mean temperature.",
  aim: "To determine the thermal conductivity of an insulating powder packed between two concentric copper spheres.",
  theory: `<p>A heater sits at the centre of an inner copper sphere (r₁ = 50 mm). The gap up to the outer sphere (r₂, which you choose) is filled with the powder you select, loosely or tightly packed. Copper is so conductive that each sphere is nearly isothermal, so four thermocouples on each sphere are averaged.</p>
  <div class="eq">Q = 4πk r₁r₂ (T<sub>i</sub> − T<sub>o</sub>) / (r₂ − r₁)</div>
  <div class="eq">k = Q (r₂ − r₁) / [4π r₁ r₂ (T<sub>i</sub> − T<sub>o</sub>)]</div>
  <p class="note">This is the purest one-dimensional geometry: heat can only go radially outward, so there are no end losses to correct for.</p>
  <p><b>Real powders:</b> k depends on packing (tighter packing means more grain-to-grain contact and higher k) and rises with temperature, k = k₀[1 + β(T<sub>m</sub> − 30)]. The value you measure is k at the mean temperature T<sub>m</sub> = (T<sub>i</sub> + T<sub>o</sub>)/2, so repeat at several voltages and plot k against T<sub>m</sub> to find k₀ and β.</p>`,
  procedure: ["Set the heater voltage and press Start.", "Wait for steady state (it can take over two hours of apparatus time because powder stores a lot of heat).",
    "Record V, I and the eight thermocouple readings.", "Average T1–T4 (inner) and T5–T8 (outer), then compute k and the mean temperature.", "Repeat at two more voltages and plot k against T<sub>m</sub>. Then change the packing or the powder."],
  hidden: r => ({ k: r.range(0.08, 0.16), kmg: r.range(0.055, 0.075), ksd: r.range(0.05, 0.068), ksa: r.range(0.26, 0.34), beta: r.range(0.0015, 0.003), h: r.range(9, 13), Rh: r.range(110, 130), e: Array.from({ length: 8 }, () => r.range(-0.02, 0.02)) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 120, step: 1, value: 60 }, { id: "pw", label: "Powder", type: "seg", options: [["as", "Asbestos"], ["mg", "Magnesia"], ["sd", "Sawdust"], ["sa", "Dry sand"]], value: "as", reset: true }, { id: "pk", label: "Packing", type: "seg", options: [["l", "Loose"], ["t", "Tightly packed"]], value: "l", reset: true }, { id: "r2", label: "Outer sphere radius r₂", unit: "mm", min: 70, max: 150, step: 5, value: 100, reset: true }, { id: "Ta", label: "Room temperature", unit: "°C", min: 15, max: 40, step: 1, value: 28, reset: true }],
  speeds: [10, 60, 300], speed: 300,
  init(S) { S.r1 = 0.05; S.r2 = 0.1; S.Ta = 28; },
  k0(S) { return { as: S.h.k, mg: S.h.kmg, sd: S.h.ksd, sa: S.h.ksa }[S.p.pw] * (S.p.pk === "t" ? 1.25 : 1); },
  reset(S) { S.r2 = S.p.r2 / 1000; S.Ta = S.p.Ta; S.t = 0; S.Ti = S.Ta; S.To = S.Ta; S.hist = []; },
  compute(S) {
    S.r2 = S.p.r2 / 1000; S.Ta = S.p.Ta; const h = S.h, I = S.p.V / h.Rh, Q = S.p.V * I, k0 = this.k0(S), Rc = 1 / (h.h * 4 * Math.PI * S.r2 * S.r2);
    let km = k0, Rp, To = S.Ta + Q * Rc, Ti = To; for (let it = 0; it < 30; it++) { Rp = (S.r2 - S.r1) / (4 * Math.PI * km * S.r1 * S.r2); Ti = To + Q * Rp; km = k0 * (1 + h.beta * ((Ti + To) / 2 - 30)); }
    S.res = { I, Q, To, Ti, Rp, Rc, km, k0 };
    if (S.Ti === undefined) this.reset(S);
  },
  step(S, dt) {
    S.Ti += (S.res.Ti - S.Ti) * (1 - Math.exp(-dt / 2400)); S.To += (S.res.To - S.To) * (1 - Math.exp(-dt / 3000)); S.t += dt;
    if (!S.hist.length || S.t - S.hist.at(-1)[0] > 60) S.hist.push([S.t, S.Ti, S.To]);
  },
  tcs: S => [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const T = i < 4 ? S.Ti : S.To; return S.Ta + (T - S.Ta) * (1 + S.h.e[i]); }),
  draw(ctx, w, h, S) {
    const D = VLab.draw, cx = w / 2, cy = h / 2 + 5, R2 = Math.min(h / 2 - 22, w / 2 - 80), R1 = R2 / 2, lo = S.Ta, hi = Math.max(50, S.res.Ti + 5);
    const g = ctx.createRadialGradient(cx, cy, R1, cx, cy, R2);
    for (let i = 0; i <= 10; i++) { const r = S.r1 + (S.r2 - S.r1) * i / 10, f = (1 / S.r1 - 1 / r) / (1 / S.r1 - 1 / S.r2); g.addColorStop(i / 10, VLab.heatT(S.Ti + (S.To - S.Ti) * f, lo, hi)); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#b45309"; ctx.beginPath(); ctx.arc(cx, cy, R2, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R1, 0, 7); ctx.fillStyle = VLab.heatT(S.Ti, lo, hi); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.arc(cx, cy, R1 * 0.3, 0, 7); ctx.fill();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.fillStyle = "rgba(120,90,50,.35)"; for (let j = 0; j < 6; j++) { const rr = R1 + 6 + (R2 - R1 - 12) * ((i * 7 + j * 13) % 17) / 17; ctx.fillRect(cx + rr * Math.cos(a + j * .3), cy + rr * Math.sin(a + j * .3), 2, 2); } }
    const tc = this.tcs(S);
    [0, 1, 2, 3].forEach(i => { const a = -Math.PI / 4 + i * Math.PI / 2; D.tc(ctx, cx + R1 * Math.cos(a), cy + R1 * Math.sin(a), "T" + (i + 1), tc[i]); D.tc(ctx, cx + R2 * Math.cos(a + .35), cy + R2 * Math.sin(a + .35), "T" + (i + 5), tc[i + 4]); });
    D.text(ctx, "powder", cx, cy - (R1 + R2) / 2, { align: "center", size: 11, color: "#78350f", bold: true });
    D.text(ctx, "Q = " + S.res.Q.toFixed(1) + " W", 10, 14, { size: 12, bold: true });
    D.colorbar(ctx, w - 130, 6, 120, 8, lo, hi);
  },
  readouts(S) { const t = this.tcs(S); return [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(3), "A"], ["Inner avg (T1–T4)", ((t[0] + t[1] + t[2] + t[3]) / 4).toFixed(1), "°C"], ["Outer avg (T5–T8)", ((t[4] + t[5] + t[6] + t[7]) / 4).toFixed(1), "°C"]]; },
  plots: [{ id: "tt", title: "Sphere temperatures vs time", make: S => ({ xlabel: "time (h)", ylabel: "T (°C)", legend: "br", series: [{ name: "inner sphere", pts: S.hist.map(p => [p[0] / 3600, p[1]]) }, { name: "outer sphere", pts: S.hist.map(p => [p[0] / 3600, p[2]]) }] }) },
    { id: "tr", title: "Radial profile (hyperbolic in r)", make: S => ({ xlabel: "r (mm)", ylabel: "T (°C)", series: [{ name: "T(r)", pts: VLab.linspace(50, S.p.r2, 40).map(r => [r, S.Ti + (S.To - S.Ti) * (1 / 50 - 1 / r) / (1 / 50 - 1 / S.p.r2)]) }, { name: "linear (wrong)", dash: true, color: "#9ca3af", pts: [[50, S.Ti], [S.p.r2, S.To]] }] }) },
    { id: "km", title: "k vs mean temperature (your readings)", make: S => ({ xlabel: "T_m (°C)", ylabel: "k (W/m·K)", series: [{ name: "readings", type: "scatter", pts: S.rows.map(r => { const Ti = (r[2] + r[3] + r[4] + r[5]) / 4, To = (r[6] + r[7] + r[8] + r[9]) / 4; return [(Ti + To) / 2, r[0] * r[1] * (S.r2 - S.r1) / (4 * Math.PI * S.r1 * S.r2 * (Ti - To))]; }) }] }) }],
  record: { cols: ["V", "I (A)", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "set-up"], dp: [0, 3, 1, 1, 1, 1, 1, 1, 1, 1, null],
    row: S => [VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .002, .001), ...S.cfg.tcs(S).map(T => VLab.meas(T, .12, .1)), S.p.pw + "/" + S.p.pk + "/r₂ " + S.p.r2] },
  checks: [{ label: "Heat input Q", unit: "W", answer: S => S.rows.length ? S.rows.at(-1)[0] * S.rows.at(-1)[1] : NaN, tol: .04 },
    { label: "Thermal conductivity of the powder at this mean temperature, k", unit: "W/m·K", answer: S => S.res.km, tol: .08 },
    { label: "Mean powder temperature T<sub>m</sub>", unit: "°C", answer: S => (S.res.Ti + S.res.To) / 2, tol: .03 }],
  viva: [["Why are copper spheres used?", "Copper's high k keeps each sphere surface nearly isothermal, so a single T<sub>i</sub> and T<sub>o</sub> describe the boundaries."],
    ["Write the conduction resistance of a spherical shell.", "R = (r₂ − r₁)/(4πk r₁ r₂)."],
    ["Why does this test take so long to reach steady state?", "The powder has a low thermal diffusivity (low k, large heat capacity), so the time constant ~ r²/α is long."],
    ["Is k of a powder a fixed property?", "No. It depends on packing density, moisture and the gas in the pores, and it usually increases with temperature."]]
});
