VLab.lab({
  id: "metal-rod", no: "3", title: "Thermal Conductivity of a Metal Rod", unit: "Unit 1 · Steady conduction", std: true,
  blurb: "Heated metal rod with a water-cooled end and eight thermocouples. Choose the rod material and diameter, lagging quality and water temperature. Get k from the temperature gradient and the water's heat gain.",
  aim: "To determine the thermal conductivity of a metal rod using a <b>steady axial temperature gradient</b>, with the heat flow measured by the cooling water at the cold end.",
  theory: `<p>A metal rod (brass, copper, aluminium or mild steel; diameter you choose), 450 mm long, is heated electrically at one end and cooled by a water jacket at the other. It is lagged so heat flows mainly along its axis. Eight thermocouples are spaced 50 mm apart. The heat carried away by the water gives Q, and the slope of T against x gives the gradient.</p>
  <div class="eq">Q = ṁ c<sub>p</sub> (T<sub>w,out</sub> − T<sub>w,in</sub>)</div>
  <div class="eq">Q = −k A (dT/dx) &nbsp; ⇒ &nbsp; k = Q / (A |dT/dx|) &nbsp;&nbsp; A = πd²/4</div>
  <p class="note">The lagging is not perfect: a little heat leaks out sideways, so Q at the heater end is larger than Q at the water end. Use the gradient <b>near the cold end</b>, where the heat flow matches what the water picks up, or fit the last few thermocouples.</p>
  <p><b>Things to try:</b> a low-k rod (mild steel) needs a much steeper gradient for the same Q, so side losses matter more; poor lagging makes the T–x line curve and the heater-end gradient misleading; a thicker rod carries more heat for the same gradient.</p>`,
  procedure: ["Set the water flow and the heater voltage, then press Start.", "Wait for steady state: thermocouples and the water outlet temperature stop changing.",
    "Record V, I, water flow, T<sub>w,in</sub>, T<sub>w,out</sub> and T1…T8.", "Plot T against x and fit a line through T5…T8 to get dT/dx.", "Compute Q from the water and then k."],
  hidden: r => ({ k: r.range(100, 125), kc: r.range(370, 395), ka: r.range(195, 215), km: r.range(45, 54), U: r.range(0.6, 1.4), Rh: r.range(600, 700) }),
  params: [{ id: "V", label: "Heater voltage", unit: "V", min: 0, max: 150, step: 1, value: 100 },
    { id: "Lpm", label: "Cooling water flow", unit: "L/min", min: 0.1, max: 1, step: 0.05, value: 0.3 },
    { id: "mat", label: "Rod material", type: "seg", options: [["b", "Brass"], ["c", "Copper"], ["a", "Aluminium"], ["m", "Mild steel"]], value: "b", reset: true },
    { id: "dmm", label: "Rod diameter", unit: "mm", min: 20, max: 40, step: 1, value: 32, reset: true },
    { id: "lag", label: "Lagging", type: "seg", options: [["g", "Good"], ["p", "Poor / damaged"]], value: "g", reset: true },
    { id: "Twi", label: "Water inlet temperature", unit: "°C", min: 15, max: 35, step: 0.5, value: 25, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.d = 0.032; S.A = Math.PI * S.d * S.d / 4; S.Lr = 0.45; S.Ta = 28; S.Twi = 25; S.N = 46; S.xs = VLab.linspace(0, S.Lr, S.N); S.tcx = [1, 2, 3, 4, 5, 6, 7, 8].map(i => i * 0.05); },
  geo(S) { S.d = S.p.dmm / 1000; S.A = Math.PI * S.d * S.d / 4; S.Twi = S.p.Twi; },
  kr(S) { return { b: S.h.k, c: S.h.kc, a: S.h.ka, m: S.h.km }[S.p.mat]; },
  reset(S) { this.geo(S); S.t = 0; S.T = S.xs.map(() => S.Ta); S.Two = S.Twi; S.hist = []; },
  compute(S) {
    this.geo(S); const N = S.N, dx = S.Lr / (N - 1), k = this.kr(S), A = S.A, P = Math.PI * S.d, U = S.h.U * (S.p.lag === "p" ? 6 : 1);
    const I = S.p.V / S.h.Rh, Pw = S.p.V * I;
    const md = S.p.Lpm / 60, cp = 4180, G = 1 / (1 / 25 + 1 / (2 * md * cp)); // jacket conductance incl. water warming
    const a = [], b = [], c = [], d = [];
    for (let i = 0; i < N; i++) {
      const g = U * P * dx * (i === 0 || i === N - 1 ? 0.5 : 1);
      if (i === 0) { a.push(0); b.push(k * A / dx + g); c.push(-k * A / dx); d.push(Pw + g * S.Ta); }
      else if (i === N - 1) { a.push(-k * A / dx); b.push(k * A / dx + G + g); c.push(0); d.push(G * S.Twi + g * S.Ta); }
      else { a.push(-k * A / dx); b.push(2 * k * A / dx + g); c.push(-k * A / dx); d.push(g * S.Ta); }
    }
    const T = VLab.tridiag(a, b, c, d), Qw = G * (T[N - 1] - S.Twi);
    S.res = { I, Pw, Tss: T, Qw, G, md, cp };
    if (!S.T) this.reset(S);
  },
  step(S, dt) {
    const f = 1 - Math.exp(-dt / 700);
    S.T = S.T.map((T, i) => T + (S.res.Tss[i] - T) * f);
    S.Two = S.Twi + S.res.G * (S.T[S.N - 1] - S.Twi) / (S.res.md * S.res.cp);
    S.t += dt;
    if (!S.hist.length || S.t - S.hist[S.hist.length - 1][0] > 20) S.hist.push([S.t, ...this.tc(S), S.Two]);
  },
  tc(S) { return S.tcx.map(x => { const i = x / S.Lr * (S.N - 1), j = Math.floor(i), f = i - j; return S.T[j] * (1 - f) + S.T[Math.min(S.N - 1, j + 1)] * f; }); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, x0 = 70, x1 = w - 90, cy = h / 2 - 10, rh = 26, lo = S.Twi, hi = Math.max(60, S.res.Tss[0] + 5);
    D.box(ctx, x0 - 10, cy - rh - 14, x1 - x0 + 10, 2 * rh + 28, "#f3f4f6", "#d1d5db");
    D.text(ctx, "lagging", (x0 + x1) / 2, cy - rh - 22, { align: "center", size: 10.5, color: "#6b7280" });
    const n = S.N;
    for (let i = 0; i < n - 1; i++) { const xa = x0 + (x1 - x0) * i / (n - 1); ctx.fillStyle = VLab.heatT(S.T[i], lo, hi); ctx.fillRect(xa, cy - rh / 2, (x1 - x0) / (n - 1) + 1, rh); }
    ctx.strokeStyle = "#374151"; ctx.strokeRect(x0, cy - rh / 2, x1 - x0, rh);
    D.box(ctx, x0 - 46, cy - rh, 40, 2 * rh, "#7f1d1d", "#450a0a"); D.text(ctx, "heater", x0 - 26, cy + rh + 10, { align: "center", size: 10.5 });
    D.box(ctx, x1, cy - rh - 6, 60, 2 * rh + 12, "#bfdbfe", "#1d4ed8"); D.text(ctx, "water jacket", x1 + 30, cy + rh + 16, { align: "center", size: 10.5, color: "#1d4ed8" });
    D.arrow(ctx, x1 + 30, h - 10, x1 + 30, cy + rh + 4, "#2563eb", 2); D.arrow(ctx, x1 + 30, cy - rh - 6, x1 + 30, 12, "#ef4444", 2);
    D.text(ctx, "in " + S.Twi.toFixed(1) + "°C", x1 + 34, h - 22, { size: 10.5, color: "#2563eb" });
    D.text(ctx, "out " + S.Two.toFixed(1) + "°C", x1 + 34, 22, { size: 10.5, color: "#b91c1c" });
    this.tc(S).forEach((T, i) => { const X = x0 + (x1 - x0) * S.tcx[i] / S.Lr; D.tc(ctx, X, cy - rh / 2, i % 2 ? "" : "T" + (i + 1), T); if (i % 2) D.text(ctx, "T" + (i + 1) + " " + T.toFixed(1), X, cy + rh / 2 + 12, { size: 10.5, align: "center", bg: "rgba(255,255,255,.85)" }); });
    D.colorbar(ctx, 10, 6, 110, 8, lo, hi);
  },
  readouts(S) { return [["Voltmeter", S.p.V, "V"], ["Ammeter", S.res.I.toFixed(2), "A"], ["Water flow", S.p.Lpm, "L/min"], ["T<sub>w,in</sub>", S.Twi.toFixed(1), "°C"], ["T<sub>w,out</sub>", S.Two.toFixed(1), "°C"], ["Heater power", S.res.Pw.toFixed(1), "W"]]; },
  plots: [
    { id: "tx", title: "Temperature along the rod", make(S) { const tc = S.cfg.tc(S), fit = VLab.linfit(S.tcx.slice(4).map(x => x * 1000), tc.slice(4)); return { xlabel: "x from heater end (mm)", ylabel: "T (°C)", series: [{ name: "rod (true)", pts: S.xs.map((x, i) => [x * 1000, S.T[i]]), color: "#9ca3af" }, { name: "thermocouples", type: "scatter", pts: S.tcx.map((x, i) => [x * 1000, tc[i]]) }, fit ? { name: "fit T5–T8, slope " + (fit.m * 1000).toFixed(1) + " K/m", dash: true, pts: [[200, fit.m * 200 + fit.c], [450, fit.m * 450 + fit.c]] } : null] }; } },
    { id: "tt", title: "Approach to steady state", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", legend: "br", series: [{ name: "T1", pts: S.hist.map(p => [p[0] / 60, p[1]]) }, { name: "T8", pts: S.hist.map(p => [p[0] / 60, p[8]]) }, { name: "water out", pts: S.hist.map(p => [p[0] / 60, p[9]]) }] }) }
  ],
  record: { cols: ["V", "I (A)", "Flow (L/min)", "T<sub>w,in</sub>", "T<sub>w,out</sub>", "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"], dp: [0, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    row: S => [VLab.meas(S.p.V, .3, 1), VLab.meas(S.res.I, .004, .01), S.p.Lpm, VLab.meas(S.Twi, .05, .1), VLab.meas(S.Two, .08, .1), ...S.cfg.tc(S).map(T => VLab.meas(T, .12, .1))] },
  checks: [
    { label: "Heat carried by water Q = ṁc<sub>p</sub>ΔT<sub>w</sub>", unit: "W", answer: S => { const r = S.rows.at(-1); return r ? r[2] / 60 * 4180 * (r[4] - r[3]) : NaN; }, tol: .05 },
    { label: "Thermal conductivity of your rod, k", unit: "W/m·K", answer: S => S.cfg.kr(S), tol: .08 }
  ],
  checkNote: "k is checked against the true conductivity of your specimen (±8%). Recording before steady state, or using the hot-end gradient, will push you outside the band.",
  viva: [
    ["Why is the gradient steeper near the heater?", "Some heat leaks sideways through the lagging, so more heat flows near the heater than near the cold end. A larger Q needs a larger dT/dx."],
    ["Why use the cooling water to measure Q instead of V·I?", "V·I includes heat lost from the heater and through the lagging. The water picks up only what actually conducted through the rod's cold end."],
    ["What happens if the water flow is increased?", "ΔT<sub>w</sub> becomes small and harder to measure accurately. The rod's cold end gets a little cooler, but Q changes only slightly."],
    ["Would a stainless steel rod give a better or worse experiment?", "With k ≈ 16 the gradient is much larger, but Q is small, so lagging losses become a larger fraction of it and the error grows."],
    ["State Fourier's law.", "q = −k dT/dx: heat flux is proportional to the temperature gradient and flows from hot to cold."]
  ]
});
