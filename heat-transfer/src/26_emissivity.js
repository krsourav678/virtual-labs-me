VLab.lab({
  id: "emissivity", no: "26", title: "Emissivity of a Test Plate", unit: "Unit 8 · Radiation", std: true,
  blurb: "Balance two heaters until a black plate and a test plate sit at the same temperature. The power difference gives the test plate's ε. Choose the test surface, enclosure temperature and plate size.",
  aim: "To determine the <b>emissivity</b> of a grey test plate by comparing it with a black plate held at the same temperature.",
  theory: `<p>Two identical copper discs (Ø 160 mm, radiating from both faces) are mounted side by side in an enclosure. One is coated with lamp black (ε<sub>b</sub> = 0.95); the other is the grey test plate. Each has its own heater and dimmerstat. When both are at the <b>same steady temperature</b>, their convection losses are equal, so the difference in electrical input is due entirely to radiation:</p>
  <div class="eq">W<sub>b</sub> − W<sub>g</sub> = (ε<sub>b</sub> − ε<sub>g</sub>) σ A (T<sub>s</sub>⁴ − T<sub>a</sub>⁴)</div>
  <div class="eq">ε<sub>g</sub> = ε<sub>b</sub> − (W<sub>b</sub> − W<sub>g</sub>) / [σA(T<sub>s</sub>⁴ − T<sub>a</sub>⁴)], &nbsp; A = 2 × πd²/4 (0.0402 m² for d = 160 mm)</div>
  <p><b>Test surfaces:</b> polished aluminium, oxidised copper, painted steel or an unknown "grey" plate. Real emissivities also change with temperature: metals rise slightly as they get hotter. A low-ε surface needs only a small power difference to balance, so its result is the most sensitive to reading errors — repeat at a higher temperature to improve it.</p>`,
  procedure: ["Set both dimmerstats and press Start.", "Watch both plate temperatures. Adjust the grey plate's voltage until the two steady temperatures match within 0.5 °C.",
    "Record both voltmeters, both ammeters, the two plate temperatures and the enclosure temperature.", "Compute ε<sub>g</sub>. Repeat at a second temperature level."],
  hidden: r => ({ eg: r.range(0.3, 0.7), ePA: r.range(0.04, 0.08), eOC: r.range(0.55, 0.7), ePS: r.range(0.85, 0.93), hc: r.range(7, 11), Rb: r.range(380, 420), Rg: r.range(380, 420) }),
  params: [{ id: "Vb", label: "Black plate heater voltage", unit: "V", min: 0, max: 230, step: 1, value: 120 },
    { id: "Vg", label: "Test plate heater voltage", unit: "V", min: 0, max: 230, step: 0.5, value: 100 },
    { id: "sf", label: "Test surface", type: "seg", options: [["g", "Unknown grey"], ["pa", "Polished Al"], ["oc", "Oxidised Cu"], ["ps", "Painted steel"]], value: "g", reset: true },
    { id: "dp", label: "Plate diameter", unit: "mm", min: 100, max: 200, step: 10, value: 160, reset: true },
    { id: "Ta", label: "Enclosure temperature", unit: "°C", min: 15, max: 45, step: 1, value: 30, reset: true }],
  speeds: [10, 60, 300], speed: 60,
  init(S) { S.A = 2 * Math.PI * 0.16 * 0.16 / 4; S.Ta = 30; S.eb = 0.95; },
  geo(S) { const d = S.p.dp / 1000; S.A = 2 * Math.PI * d * d / 4; S.Ta = S.p.Ta; },
  eg(S, T) { const e0 = { g: S.h.eg, pa: S.h.ePA, oc: S.h.eOC, ps: S.h.ePS }[S.p.sf]; return Math.min(0.97, e0 * (1 + (S.p.sf === "pa" || S.p.sf === "oc" ? 0.0012 : 0.0003) * (T - 100))); },
  reset(S) { this.geo(S); S.t = 0; S.Tb = S.Ta; S.Tg = S.Ta; S.hist = []; },
  Tss(S, W, eps) { return VLab.bisect(T => (typeof eps === "function" ? eps(T) : eps) * 5.67e-8 * S.A * (VLab.K(T) ** 4 - VLab.K(S.Ta) ** 4) + S.h.hc * S.A * (T - S.Ta) - W, S.Ta, 800); },
  compute(S) { this.geo(S); const Wb = S.p.Vb ** 2 / S.h.Rb, Wg = S.p.Vg ** 2 / S.h.Rg; S.res = { Wb, Wg, Ib: S.p.Vb / S.h.Rb, Ig: S.p.Vg / S.h.Rg, Tbs: this.Tss(S, Wb, S.eb), Tgs: this.Tss(S, Wg, T => this.eg(S, T)) }; if (S.Tb === undefined) this.reset(S); },
  step(S, dt) { const f = 1 - Math.exp(-dt / 600); S.Tb += (S.res.Tbs - S.Tb) * f; S.Tg += (S.res.Tgs - S.Tg) * f; S.t += dt; if (!S.hist.length || S.t - S.hist.at(-1)[0] > 20) S.hist.push([S.t, S.Tb, S.Tg]); },
  draw(ctx, w, h, S) {
    const D = VLab.draw, cy = h / 2, r = Math.min(70, w * .15);
    D.box(ctx, 10, 10, w - 20, h - 20, "rgba(241,245,249,.7)", "#94a3b8");
    [[w * .3, S.Tb, "#111827", "black plate (ε = 0.95)"], [w * .7, S.Tg, "#cbd5e1", ({ g: "grey test plate", pa: "polished aluminium", oc: "oxidised copper", ps: "painted steel" })[S.p.sf]]].forEach(([x, T, col, lab]) => {
      ctx.fillStyle = col; ctx.fillRect(x - 8, cy - r, 16, 2 * r); ctx.strokeStyle = VLab.heatT(T, 30, 200); ctx.lineWidth = 4; ctx.strokeRect(x - 8, cy - r, 16, 2 * r); ctx.lineWidth = 1;
      const n = 6, len = 8 + 30 * Math.max(0, (T - S.Ta) / 150); for (let i = 0; i < n; i++) { const y = cy - r + 2 * r * (i + .5) / n; D.arrow(ctx, x - 10, y, x - 10 - len * (col === "#111827" ? 1 : .55), y, "rgba(249,115,22,.7)", 1.5, 5); D.arrow(ctx, x + 10, y, x + 10 + len * (col === "#111827" ? 1 : .55), y, "rgba(249,115,22,.7)", 1.5, 5); }
      D.text(ctx, lab, x, cy + r + 16, { align: "center", size: 11 }); D.text(ctx, T.toFixed(1) + " °C", x, cy - r - 12, { align: "center", size: 14, bold: true });
    });
    const d = S.Tb - S.Tg; D.text(ctx, "ΔT = " + d.toFixed(2) + " K " + (Math.abs(d) < .5 ? "✓ balanced" : ""), w / 2, 26, { align: "center", size: 13, bold: true, color: Math.abs(d) < .5 ? "#047857" : "#b91c1c" });
  },
  readouts: S => [["V<sub>b</sub>", S.p.Vb, "V"], ["I<sub>b</sub>", S.res.Ib.toFixed(3), "A"], ["V<sub>g</sub>", S.p.Vg, "V"], ["I<sub>g</sub>", S.res.Ig.toFixed(3), "A"], ["T black", S.Tb.toFixed(1), "°C"], ["T grey", S.Tg.toFixed(1), "°C"], ["Enclosure T<sub>a</sub>", S.Ta, "°C"]],
  plots: [{ id: "t", title: "Plate temperatures", make: S => ({ xlabel: "time (min)", ylabel: "T (°C)", series: [{ name: "black", pts: S.hist.map(p => [p[0] / 60, p[1]]) }, { name: "grey", pts: S.hist.map(p => [p[0] / 60, p[2]]) }] }) }],
  record: { cols: ["V<sub>b</sub>", "I<sub>b</sub>", "V<sub>g</sub>", "I<sub>g</sub>", "T<sub>b</sub>", "T<sub>g</sub>", "T<sub>a</sub>", "plate"], dp: [1, 3, 1, 3, 1, 1, 1, null], row: S => [VLab.meas(S.p.Vb, .2, .5), VLab.meas(S.res.Ib, .001, .001), VLab.meas(S.p.Vg, .2, .5), VLab.meas(S.res.Ig, .001, .001), VLab.meas(S.Tb, .1, .1), VLab.meas(S.Tg, .1, .1), S.Ta, S.p.sf + " Ø" + S.p.dp] },
  checks: [{ label: "Emissivity of the test plate ε<sub>g</sub> at its current temperature", unit: "", answer: S => S.cfg.eg(S, S.Tg), tol: .1, abs: false }],
  checkNote: "Checked against your plate's true emissivity. It passes only if the two plates were really at the same steady temperature.",
  viva: [["Why must both plates be at the same temperature?", "Then their convection losses are identical and cancel in W<sub>b</sub> − W<sub>g</sub>, leaving only the radiation difference."],
    ["What is a grey surface?", "One whose spectral emissivity is the same at all wavelengths, so ε = α at any temperature."],
    ["Why is polished metal a poor emitter?", "Its free electrons reflect most of the incident radiation. By Kirchhoff's law, low absorptivity means low emissivity."],
    ["How does emissivity of metals vary with temperature?", "It usually rises with temperature and rises sharply with oxidation."]]
});
