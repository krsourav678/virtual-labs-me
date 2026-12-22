VLab.lab({
  id: "pin-fin", no: "8", title: "Pin Fin: Natural and Forced Convection", unit: "Unit 2 · Extended surfaces", std: true,
  blurb: "Pin fin (brass, aluminium, copper or stainless; any diameter) in a duct with blower. Temperature profile, h from correlations, fin efficiency and effectiveness.",
  aim: "To measure the temperature distribution along a pin fin under <b>natural</b> and <b>forced</b> convection, compare it with fin theory, and find the fin efficiency and effectiveness.",
  theory: `<p>A pin fin (L = 150 mm) of the material and diameter you choose — brass (handbook k ≈ 110 W/m·K), aluminium (205), copper (385) or stainless steel (16) — projects across a rectangular duct (150 × 100 mm). It is heated at its base, and five thermocouples are spaced 37.5 mm apart; T6 reads the duct air. A blower drives air through an orifice (d<sub>o</sub> = 70 mm, C<sub>d</sub> = 0.62) and a water manometer measures the pressure drop.</p>
  <div class="eq">m = √(hP/kA), &nbsp; P = πd, &nbsp; A = πd²/4</div>
  <div class="eq">(T − T<sub>∞</sub>)/(T₀ − T<sub>∞</sub>) = cosh m(L−x) / cosh mL &nbsp;(insulated tip)</div>
  <div class="eq">Q = √(hPkA)·θ₀·tanh mL &nbsp;&nbsp; η = tanh(mL)/(mL) &nbsp;&nbsp; ε = Q/(hAθ₀)</div>
  <p><b>Natural convection</b> (horizontal cylinder): Nu = {0.60 + 0.387 Ra<sup>1/6</sup>/[1+(0.559/Pr)<sup>9/16</sup>]<sup>8/27</sup>}², with properties at the film temperature (T̄<sub>fin</sub> + T<sub>∞</sub>)/2.</p>
  <p><b>Forced convection</b> (cylinder in cross-flow, Hilpert): Nu = C Re<sup>n</sup> Pr<sup>1/3</sup>, with C, n = 0.683, 0.466 (40 &lt; Re &lt; 4000) or 0.193, 0.618 (4000–40 000).</p>
  <p><b>Things to try:</b> a high-k fin (copper) stays hot to the tip and has high efficiency; a stainless fin cools within a few centimetres, so most of its length is wasted. Forced convection raises h and lowers η but increases Q. A thicker fin has a smaller m = √(4h/kd) and so a higher efficiency.</p>
  <div class="eq">Orifice: Q<sub>air</sub> = C<sub>d</sub>A<sub>o</sub>√(2gh<sub>w</sub>ρ<sub>w</sub>/ρ<sub>a</sub>), &nbsp; V<sub>duct</sub> = Q<sub>air</sub>/A<sub>duct</sub></div>`,
  procedure: ["Natural convection: keep the blower off, set the heater and press Start. Wait for steady state, then record.",
    "Forced convection: switch the blower on, set the valve, wait for steady state, then record.",
    "From the manometer reading compute the duct velocity and Re. Compute h from the correlation.",
    "Compute m, the theoretical profile, Q, η and ε. Compare with the measured T1–T5."],
  hidden: r => ({ k: r.range(100, 122), kal: r.range(195, 215), kcu: r.range(370, 395), kss: r.range(14.5, 17), hf: r.range(0.92, 1.1), Rh: r.range(500, 560), Cd: r.range(0.6, 0.64) }),
  params: [
    { id: "mode", label: "Convection mode", type: "seg", options: [["nat", "Natural (blower off)"], ["forced", "Forced (blower on)"]], value: "nat", reset: false },
    { id: "V", label: "Heater voltage", unit: "V", min: 0, max: 150, step: 1, value: 80 },
    { id: "valve", label: "Blower valve opening", unit: "%", min: 10, max: 100, step: 5, value: 50 },
    { id: "mat", label: "Fin material", type: "seg", options: [["br", "Brass"], ["al", "Aluminium"], ["cu", "Copper"], ["ss", "Stainless steel"]], value: "br", reset: true },
    { id: "dmm", label: "Fin diameter", unit: "mm", min: 8, max: 20, step: 0.1, value: 12.7, reset: true },
    { id: "Ta", label: "Duct air temperature", unit: "°C", min: 15, max: 40, step: 1, value: 29, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.d = 0.0127; S.L = 0.15; S.Ta = 29; S.Ad = 0.015; S.Ao = Math.PI * 0.07 * 0.07 / 4; S.xs = VLab.linspace(0, S.L, 31); },
  kh(S) { return { br: 110, al: 205, cu: 385, ss: 16 }[S.p.mat]; },
  kt(S) { return { br: S.h.k, al: S.h.kal, cu: S.h.kcu, ss: S.h.kss }[S.p.mat]; },
  reset(S) { S.d = S.p.dmm / 1000; S.Ta = S.p.Ta; S.t = 0; S.T = S.xs.map(() => S.Ta); S.hist = []; },
  hcorr(S, Tm, Vd) {
    const Tf = VLab.K((Tm + S.Ta) / 2), a = VLab.air(Tf), d = S.d;
    if (S.p.mode === "nat") {
      const Ra = VLab.g * (1 / Tf) * Math.max(0.5, Tm - S.Ta) * d ** 3 / (a.nu * a.alpha);
      const Nu = Math.pow(0.60 + 0.387 * Math.pow(Ra, 1 / 6) / Math.pow(1 + Math.pow(0.559 / a.Pr, 9 / 16), 8 / 27), 2);
      return { h: Nu * a.k / d, Nu, Ra };
    }
    const Re = Vd * d / a.nu, [C, n] = Re < 4000 ? [0.683, 0.466] : [0.193, 0.618], Nu = C * Math.pow(Re, n) * Math.pow(a.Pr, 1 / 3);
    return { h: Nu * a.k / d, Nu, Re };
  },
  compute(S) {
    S.d = S.p.dmm / 1000; S.Ta = S.p.Ta; const kT = this.kt(S);
    const H = S.h, d = S.d, A = Math.PI * d * d / 4, P = Math.PI * d, L = S.L;
    const hw = S.p.mode === "forced" ? 0.004 + 0.146 * Math.pow(S.p.valve / 100, 2) : 0; // manometer m of water
    const rhoA = VLab.air(VLab.K(S.Ta)).rho;
    const Qair = H.Cd * S.Ao * Math.sqrt(2 * 9.81 * hw * 1000 / rhoA), Vd = Qair / S.Ad;
    const Pw = S.p.V * S.p.V / H.Rh, Gloss = 0.12;
    let Tm = S.Ta + 20, hc, m, G, th0;
    for (let it = 0; it < 8; it++) {
      hc = this.hcorr(S, Tm, Vd); const htrue = hc.h * H.hf;
      m = Math.sqrt(htrue * P / (kT * A)); G = Math.sqrt(htrue * P * kT * A) * Math.tanh(m * L);
      th0 = Pw / (G + Gloss); Tm = S.Ta + th0 * Math.tanh(m * L) / (m * L);
    }
    const Tss = S.xs.map(x => S.Ta + th0 * Math.cosh(m * (L - x)) / Math.cosh(m * L));
    S.res = { hw, Vd, Pw, hc, m, Q: G * th0, eta: Math.tanh(m * L) / (m * L), Tss, I: S.p.V / H.Rh };
  },
  step(S, dt) { const f = 1 - Math.exp(-dt / 420); S.T = S.T.map((T, i) => T + (S.res.Tss[i] - T) * f); S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 15) S.hist.push([S.t, ...this.tc(S)]); },
  tc(S) { return [0, 7.5, 15, 22.5, 30].map(f => { const j = Math.floor(f), u = f - j; return S.T[j] * (1 - u) + S.T[Math.min(30, j + 1)] * u; }); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 60, x1 = w - 40, y0 = 30, y1 = h - 40, cy = (y0 + y1) / 2, lo = S.Ta, hi = Math.max(60, S.res.Tss[0] + 3);
    D.box(ctx, x0, y0, x1 - x0, y1 - y0, "#f8fafc", "#64748b", 2);
    D.text(ctx, "duct", x1 - 6, y0 + 10, { align: "right", size: 10.5, color: "#64748b" });
    const fx0 = x0 + 6, fx1 = fx0 + (x1 - x0) * 0.75, fr = 9;
    D.box(ctx, x0 - 40, cy - 26, 40, 52, "#7f1d1d"); D.text(ctx, "heater", x0 - 20, cy + 36, { align: "center", size: 10.5 });
    const n = S.T.length;
    for (let i = 0; i < n - 1; i++) { ctx.fillStyle = VLab.heatT(S.T[i], lo, hi); ctx.fillRect(fx0 + (fx1 - fx0) * i / (n - 1), cy - fr, (fx1 - fx0) / (n - 1) + 1, 2 * fr); }
    ctx.strokeStyle = "#374151"; ctx.strokeRect(fx0, cy - fr, fx1 - fx0, 2 * fr);
    this.tc(S).forEach((T, i) => D.tc(ctx, fx0 + (fx1 - fx0) * i / 4, cy - fr, "T" + (i + 1), T));
    if (S.p.mode === "forced") { const sp = 20 + S.res.Vd * 12; for (let j = 0; j < 7; j++) for (let k = 0; k < 4; k++) { const X = x0 + (x1 - x0) * (j + .5) / 7, Y = y1 - ((S.t * sp + k * (y1 - y0) / 4 + j * 17) % (y1 - y0 - 20)); D.arrow(ctx, X, Y, X, Y - 14, "rgba(37,99,235,.4)", 1.5, 5); } D.text(ctx, "air ↑ " + S.res.Vd.toFixed(2) + " m/s", x0 + 6, y1 + 14, { size: 11, color: "#2563eb", bold: true }); }
    else { for (let j = 0; j < 6; j++) { const X = fx0 + (fx1 - fx0) * (j + .5) / 6, ph = (S.t * 6 + j * 13) % 30; ctx.strokeStyle = "rgba(234,88,12,.35)"; ctx.beginPath(); ctx.moveTo(X, cy - fr - 4); ctx.bezierCurveTo(X - 6, cy - fr - 15 - ph, X + 6, cy - fr - 25 - ph, X, y0 + 4); ctx.stroke(); } D.text(ctx, "natural convection plume", x0 + 6, y1 + 14, { size: 11, color: "#c2410c" }); }
    D.tc(ctx, x1 - 20, y1 - 20, "T6 air", S.Ta);
    D.colorbar(ctx, w - 130, 4, 120, 7, lo, hi);
  },
  readouts: S => [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(3), "A"], ["Manometer h<sub>w</sub>", (S.res.hw * 1000).toFixed(1), "mm H₂O"]].concat(S.cfg.tc(S).map((T, i) => ["T" + (i + 1), T.toFixed(1), "°C"])).concat([["T6 (duct air)", S.Ta.toFixed(1), "°C"]]),
  plots: [{ id: "p", title: "Fin temperature profile", make(S) {
    const tc = S.cfg.tc(S), th0 = tc[0] - S.Ta, Tm = tc.reduce((a, b) => a + b) / 5, hc = S.cfg.hcorr(S, Tm, S.res.Vd), mth = Math.sqrt(hc.h * Math.PI * S.d / (S.cfg.kh(S) * Math.PI * S.d * S.d / 4));
    return { xlabel: "x from base (mm)", ylabel: "T (°C)", series: [{ name: "measured", type: "scatter", pts: tc.map((T, i) => [37.5 * i, T]) }, { name: "theory (correlation h, handbook k)", dash: true, pts: S.xs.map(x => [x * 1000, S.Ta + th0 * Math.cosh(mth * (S.L - x)) / Math.cosh(mth * S.L)]) }], hlines: [{ y: S.Ta, label: "air" }] };
  } }, { id: "t", title: "Approach to steady state", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: [0, 2, 4].map(i => ({ name: "T" + (i + 1), pts: S.hist.map(p => [p[0] / 60, p[i + 1]]) })) }) }],
  record: { cols: ["mode", "V", "I (A)", "h<sub>w</sub> (mm)", "T1", "T2", "T3", "T4", "T5", "T6", "fin"], dp: [null, 0, 3, 1, 1, 1, 1, 1, 1, 1, null],
    row: S => [S.p.mode, VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .002, .001), VLab.meas(S.res.hw * 1000, .3, .5), ...S.cfg.tc(S).map(T => VLab.meas(T, .12, .1)), S.Ta, S.p.mat + " Ø" + S.p.dmm] },
  last(S) { const r = S.rows.at(-1); if (!r) return null; const Tm = (r[4] + r[5] + r[6] + r[7] + r[8]) / 5; const rhoA = VLab.air(VLab.K(S.Ta)).rho; const Vd = r[0] === "forced" ? 0.62 * S.Ao * Math.sqrt(2 * 9.81 * r[3] / 1000 * 1000 / rhoA) / S.Ad : 0; const save = S.p.mode; S.p.mode = r[0]; const hc = this.hcorr(S, Tm, Vd); S.p.mode = save; const A = Math.PI * S.d * S.d / 4, P = Math.PI * S.d, kh = this.kh(S), m = Math.sqrt(hc.h * P / (kh * A)); return { hc, m, Vd, eta: Math.tanh(m * S.L) / (m * S.L), Q: Math.sqrt(hc.h * P * kh * A) * (r[4] - r[9]) * Math.tanh(m * S.L), eps: Math.sqrt(kh * P / (hc.h * A)) * Math.tanh(m * S.L) }; },
  checks: [
    { label: "h from the correlation (use your last reading)", unit: "W/m²K", answer: S => { const l = S.cfg.last(S); return l ? l.hc.h : NaN; }, tol: .1 },
    { label: "Fin efficiency η (handbook k)", unit: "", answer: S => { const l = S.cfg.last(S); return l ? l.eta : NaN; }, tol: .06 },
    { label: "Fin effectiveness ε", unit: "", answer: S => { const l = S.cfg.last(S); return l ? l.eps : NaN; }, tol: .08 },
    { label: "Heat transfer from the fin Q", unit: "W", answer: S => { const l = S.cfg.last(S); return l ? l.Q : NaN; }, tol: .1 }],
  checkNote: "Use C<sub>d</sub> = 0.62, the handbook k of your fin material, your fin diameter and air properties at the film temperature. The tolerance allows for chart and property-table differences.",
  viva: [["Why is efficiency lower in forced convection?", "h is higher, so m is higher. The temperature falls off faster along the fin, so the outer part is less effective."],
    ["When is a fin worth adding?", "When ε ≫ 1, roughly when kP/(hA) &gt; 5, or Bi = hd/4k ≪ 1. Fins help most with low h, as in gases."],
    ["Why does the measured tip temperature differ from the insulated-tip theory?", "The tip also convects, k is uncertain, and h varies around and along the fin. A corrected length L<sub>c</sub> = L + d/4 improves the comparison."],
    ["What does 'mL' physically represent?", "The ratio of fin length to the characteristic decay length 1/m. For mL &gt; 3 the fin acts as if it were infinitely long."],
    ["Why is brass chosen and not stainless steel?", "Its high k gives a measurable but not too steep gradient over 150 mm. Steel would cool to air temperature within a few centimetres."]]
});
