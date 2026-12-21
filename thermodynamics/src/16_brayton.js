VLab.lab({
  id: "brayton-cycle", no: "16", title: "Gas-Turbine (Brayton) Cycle with Regeneration", unit: "Unit 4 · Power cycles and IC engines",
  blurb: "Pressure ratio, turbine inlet temperature, component efficiencies and a regenerator. Optimum pressure ratio, back-work ratio and specific work.",
  aim: "To analyse the <b>Brayton cycle</b> of a gas turbine, find the pressure ratio for maximum work and for maximum efficiency, and see the effect of component efficiencies and a <b>regenerator</b>.",
  theory: `<div class="eq">T₂ₛ = T₁ r<sub>p</sub><sup>(γ−1)/γ</sup>, &nbsp; w<sub>c</sub> = c<sub>p</sub>(T₂ₛ − T₁)/η<sub>c</sub> &nbsp;&nbsp; T₄ₛ = T₃ / r<sub>p</sub><sup>(γ−1)/γ</sup>, &nbsp; w<sub>t</sub> = η<sub>t</sub>c<sub>p</sub>(T₃ − T₄ₛ)</div>
  <div class="eq">Ideal: η = 1 − 1/r<sub>p</sub><sup>(γ−1)/γ</sup>; maximum work at r<sub>p</sub> = (T₃/T₁)<sup>γ/[2(γ−1)]</sup></div>
  <div class="eq">Regenerator effectiveness ε: T<sub>x</sub> = T₂ + ε(T₄ − T₂), so q<sub>in</sub> = c<sub>p</sub>(T₃ − T<sub>x</sub>) (only when T₄ &gt; T₂)</div>
  <p>Air: c<sub>p</sub> = 1.005 kJ/kg·K, γ = 1.4.</p>`,
  procedure: ["Set T₁ = 27 °C and T₃ = 1100 °C. Vary r<sub>p</sub> and record η and w<sub>net</sub>.", "Lower the component efficiencies to 0.85 and see the back-work ratio jump.", "Add a regenerator (ε = 0.8) and find the r<sub>p</sub> range where it helps."],
  params: [{ id: "rp", label: "Pressure ratio r<sub>p</sub>", min: 2, max: 40, step: 0.5, value: 10 }, { id: "T1", label: "Compressor inlet T₁", unit: "°C", min: -10, max: 45, step: 1, value: 27 }, { id: "T3", label: "Turbine inlet T₃", unit: "°C", min: 600, max: 1500, step: 10, value: 1100 },
    { id: "ec", label: "Compressor efficiency", min: 0.7, max: 1, step: 0.01, value: 0.85 }, { id: "etu", label: "Turbine efficiency", min: 0.7, max: 1, step: 0.01, value: 0.88 }, { id: "eps", label: "Regenerator effectiveness (0 = none)", min: 0, max: 0.95, step: 0.05, value: 0 }],
  calc(S, rp) { const cp = 1.005, k = 0.4 / 1.4, T1 = S.p.T1 + 273.15, T3 = S.p.T3 + 273.15, T2 = T1 + T1 * (Math.pow(rp, k) - 1) / S.p.ec, T4 = T3 - S.p.etu * T3 * (1 - Math.pow(rp, -k)), wc = cp * (T2 - T1), wt = cp * (T3 - T4), Tx = T4 > T2 ? T2 + S.p.eps * (T4 - T2) : T2, qin = cp * (T3 - Tx); return { T1, T2, T3, T4, Tx, wc, wt, wn: wt - wc, qin, eta: (wt - wc) / qin, bwr: wc / wt }; },
  compute(S) { S.res = this.calc(S, S.p.rp); let bw = 0, rw = 0, be = 0, re = 0; for (let r = 1.5; r <= 60; r += 0.1) { const c = this.calc(S, r); if (c.wn > bw) { bw = c.wn; rw = r; } if (c.eta > be && c.wn > 0) { be = c.eta; re = r; } } S.res.rw = rw; S.res.re = re; },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, y = h * 0.42, x0 = 30;
    D.box(ctx, x0, y - 40, 80, 80, "#cbd5e1", "#334155", 2); D.text(ctx, "C", x0 + 40, y, { align: "center", size: 18, bold: true }); D.box(ctx, x0 + 140, y - 30, 80, 60, "#fecaca", "#b91c1c", 2); D.text(ctx, "burner", x0 + 180, y, { align: "center", size: 12 }); D.box(ctx, x0 + 250, y - 40, 80, 80, "#cbd5e1", "#334155", 2); D.text(ctx, "T", x0 + 290, y, { align: "center", size: 18, bold: true });
    D.arrow(ctx, x0 + 82, y, x0 + 138, y, "#475569", 3); D.arrow(ctx, x0 + 222, y, x0 + 248, y, "#475569", 3); D.arrow(ctx, x0 + 332, y, x0 + 380, y, "#475569", 3);
    if (S.p.eps > 0) { D.box(ctx, x0 + 120, y + 60, 120, 30, "#fde68a", "#a16207"); D.text(ctx, "regenerator ε " + S.p.eps, x0 + 180, y + 75, { align: "center", size: 11 }); }
    [["T₂", r.T2, x0 + 110], ["T₃", r.T3, x0 + 235], ["T₄", r.T4, x0 + 360]].forEach(([l, T, x]) => D.text(ctx, l + " " + (T - 273.15).toFixed(0) + " °C", x, y - 52, { align: "center", size: 11, bold: true }));
    const yy = h - 60; [["η", (100 * r.eta).toFixed(2) + " %"], ["w_net", r.wn.toFixed(1) + " kJ/kg"], ["back-work", (100 * r.bwr).toFixed(1) + " %"]].forEach(([k, v], i) => D.text(ctx, k + " = " + v, x0 + i * 170, yy, { size: 14, bold: true, color: "#c2410c" }));
    D.text(ctx, "max-work r_p ≈ " + r.rw.toFixed(1) + " · max-η r_p ≈ " + r.re.toFixed(1), x0, yy + 26, { size: 12 });
  },
  readouts: S => [["T₂", (S.res.T2 - 273.15).toFixed(1), "°C"], ["T₄", (S.res.T4 - 273.15).toFixed(1), "°C"], ["w<sub>c</sub>", S.res.wc.toFixed(1), "kJ/kg"], ["w<sub>t</sub>", S.res.wt.toFixed(1), "kJ/kg"], ["q<sub>in</sub>", S.res.qin.toFixed(1), "kJ/kg"]],
  plots: [{ id: "r", title: "Efficiency and specific work vs pressure ratio", make(S) { const rs = VLab.linspace(2, 40, 120); return { xlabel: "r_p", ylabel: "η (%) · w_net/10 (kJ/kg)", series: [{ name: "η %", pts: rs.map(r => [r, 100 * S.cfg.calc(S, r).eta]) }, { name: "w_net/10", pts: rs.map(r => [r, S.cfg.calc(S, r).wn / 10]) }], vlines: [{ x: S.p.rp, label: "now" }], ylim: [0, 70] }; } }],
  record: { cols: ["r<sub>p</sub>", "T₃ (°C)", "ε", "η (%)", "w<sub>net</sub>"], dp: [1, 0, 2, 2, 1], row: S => [S.p.rp, S.p.T3, S.p.eps, 100 * S.res.eta, S.res.wn] },
  checks: [{ label: "Thermal efficiency", unit: "", answer: S => S.res.eta, tol: .02 }, { label: "Net specific work", unit: "kJ/kg", answer: S => S.res.wn, tol: .02 }, { label: "Pressure ratio for maximum net work (ideal components, no regenerator)", unit: "", answer: S => Math.pow((S.p.T3 + 273.15) / (S.p.T1 + 273.15), 1.4 / 0.8), tol: .03 }],
  viva: [["Why is the back-work ratio of a gas turbine so high?", "Compressing a gas takes much more work than pumping a liquid: typically 40–60% of the turbine output."],
    ["When does a regenerator stop helping?", "At high r<sub>p</sub>, when the compressor exit is hotter than the turbine exhaust."],
    ["Why are turbine blades cooled?", "To allow turbine inlet temperatures above the metal's melting limit, which raises both η and w<sub>net</sub>."],
    ["Why does η of the ideal cycle depend only on r<sub>p</sub>?", "Both heat-addition and heat-rejection temperatures scale by the same factor r<sub>p</sub><sup>(γ−1)/γ</sup>."]]
});
