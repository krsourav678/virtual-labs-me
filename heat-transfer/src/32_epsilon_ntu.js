VLab.lab({
  id: "epsilon-ntu", no: "32", title: "Effectiveness–NTU Rating Calculator", unit: "Unit 9 · Heat exchangers",
  blurb: "Rate any exchanger (parallel, counter, shell-and-tube, cross-flow, condenser) from UA and flows. Live ε–NTU charts.",
  aim: "To use the <b>ε–NTU method</b> to rate heat exchangers of different configurations when the outlet temperatures are unknown, and to compare their performance charts.",
  theory: `<div class="eq">C = ṁc<sub>p</sub>, &nbsp; C<sub>r</sub> = C<sub>min</sub>/C<sub>max</sub>, &nbsp; NTU = UA/C<sub>min</sub>, &nbsp; q = ε C<sub>min</sub>(T<sub>h,i</sub> − T<sub>c,i</sub>)</div>
  <div class="eq">Parallel: ε = [1 − e<sup>−NTU(1+C<sub>r</sub>)</sup>]/(1 + C<sub>r</sub>) &nbsp;&nbsp; Counter: ε = [1 − e<sup>−NTU(1−C<sub>r</sub>)</sup>]/[1 − C<sub>r</sub>e<sup>−NTU(1−C<sub>r</sub>)</sup>]</div>
  <div class="eq">Shell-and-tube (1 shell, 2,4,… passes): ε = 2{1 + C<sub>r</sub> + √(1+C<sub>r</sub>²)·[1+e<sup>−Γ</sup>]/[1−e<sup>−Γ</sup>]}<sup>−1</sup>, Γ = NTU√(1+C<sub>r</sub>²)</div>
  <div class="eq">Cross-flow, both unmixed: ε ≈ 1 − exp{(NTU<sup>0.22</sup>/C<sub>r</sub>)[e<sup>−C<sub>r</sub>NTU<sup>0.78</sup></sup> − 1]} &nbsp;&nbsp; C<sub>r</sub> = 0 (all types): ε = 1 − e<sup>−NTU</sup></div>`,
  procedure: ["Choose the configuration and enter the fluid streams.", "Read NTU, C<sub>r</sub>, ε and the outlet temperatures.", "Compare configurations at the same UA. Which gives the most heat?", "Increase UA (a bigger exchanger) and watch ε saturate: diminishing returns."],
  params: [
    { id: "cfg", label: "Configuration", type: "select", options: [["par", "Parallel flow"], ["cnt", "Counter flow"], ["st", "Shell-and-tube, 1 shell pass"], ["st2", "Shell-and-tube, 2 shell passes"], ["cf", "Cross-flow, both unmixed"], ["cfm", "Cross-flow, C_max mixed"]], value: "cnt" },
    { id: "Thi", label: "Hot inlet T<sub>h,i</sub>", unit: "°C", min: 40, max: 300, step: 1, value: 150 },
    { id: "Tci", label: "Cold inlet T<sub>c,i</sub>", unit: "°C", min: 5, max: 100, step: 1, value: 25 },
    { id: "mh", label: "Hot flow ṁ<sub>h</sub>", unit: "kg/s", min: 0.05, max: 5, step: 0.05, value: 1.0 },
    { id: "cph", label: "Hot fluid", type: "select", options: [["2100", "Oil (c<sub>p</sub> 2.1 kJ/kg·K)"], ["4180", "Water (4.18)"], ["1050", "Flue gas / air (1.05)"]], value: "2100" },
    { id: "mc", label: "Cold flow ṁ<sub>c</sub> (water)", unit: "kg/s", min: 0.05, max: 5, step: 0.05, value: 0.6 },
    { id: "UA", label: "UA", unit: "kW/K", min: 0.1, max: 30, step: 0.1, value: 4 }],
  eps(cfg, N, Cr) {
    if (Cr < 1e-6) return 1 - Math.exp(-N);
    switch (cfg) {
      case "par": return (1 - Math.exp(-N * (1 + Cr))) / (1 + Cr);
      case "cnt": return Cr > 0.9999 ? N / (1 + N) : (1 - Math.exp(-N * (1 - Cr))) / (1 - Cr * Math.exp(-N * (1 - Cr)));
      case "st": { const G = N * Math.sqrt(1 + Cr * Cr); return 2 / (1 + Cr + Math.sqrt(1 + Cr * Cr) * (1 + Math.exp(-G)) / (1 - Math.exp(-G))); }
      case "st2": { const e1 = this.eps("st", N / 2, Cr); if (Cr > 0.9999) return 2 * e1 / (1 + e1); const a = Math.pow((1 - e1 * Cr) / (1 - e1), 2); return (a - 1) / (a - Cr); }
      case "cf": return 1 - Math.exp(Math.pow(N, 0.22) / Cr * (Math.exp(-Cr * Math.pow(N, 0.78)) - 1));
      case "cfm": return (1 - Math.exp(-Cr * (1 - Math.exp(-N)))) / Cr;
    }
  },
  compute(S) {
    const Ch = S.p.mh * +S.p.cph, Cc = S.p.mc * 4180, Cmin = Math.min(Ch, Cc), Cmax = Math.max(Ch, Cc), Cr = Cmin / Cmax, NTU = S.p.UA * 1000 / Cmin, e = this.eps(S.p.cfg, NTU, Cr);
    const q = e * Cmin * (S.p.Thi - S.p.Tci); S.res = { Ch, Cc, Cmin, Cr, NTU, eps: e, q, Tho: S.p.Thi - q / Ch, Tco: S.p.Tci + q / Cc, qmax: Cmin * (S.p.Thi - S.p.Tci) };
  },
  draw(ctx, w, h, S) {
    const D = VLab.draw, r = S.res, x0 = 30, x1 = w - 30, y = h / 2;
    D.box(ctx, x0 + 60, y - 50, x1 - x0 - 120, 100, "#f1f5f9", "#475569", 2);
    D.text(ctx, { par: "parallel", cnt: "counter", st: "shell & tube (1-2)", st2: "shell & tube (2-4)", cf: "cross-flow, unmixed", cfm: "cross-flow, C_max mixed" }[S.p.cfg], (x0 + x1) / 2, y - 30, { align: "center", size: 13, bold: true });
    D.text(ctx, "UA = " + S.p.UA + " kW/K", (x0 + x1) / 2, y - 8, { align: "center", size: 12 });
    D.text(ctx, "ε = " + r.eps.toFixed(4) + "   NTU = " + r.NTU.toFixed(3) + "   C_r = " + r.Cr.toFixed(3), (x0 + x1) / 2, y + 14, { align: "center", size: 12 });
    D.text(ctx, "q = " + (r.q / 1000).toFixed(2) + " kW  (" + (100 * r.eps).toFixed(1) + "% of q_max)", (x0 + x1) / 2, y + 36, { align: "center", size: 13, bold: true, color: "#c2410c" });
    D.arrow(ctx, x0, y - 30, x0 + 58, y - 30, "#dc2626", 3); D.text(ctx, S.p.Thi + "°C", x0, y - 44, { size: 11, color: "#dc2626" });
    D.arrow(ctx, x1 - 58, y - 30, x1, y - 30, "#dc2626", 3); D.text(ctx, r.Tho.toFixed(1) + "°C", x1, y - 44, { size: 11, color: "#dc2626", align: "right" });
    const cnt = S.p.cfg !== "par"; if (cnt) { D.arrow(ctx, x1, y + 30, x1 - 58, y + 30, "#1d4ed8", 3); D.text(ctx, S.p.Tci + "°C", x1, y + 46, { size: 11, color: "#1d4ed8", align: "right" }); D.arrow(ctx, x0 + 58, y + 30, x0, y + 30, "#1d4ed8", 3); D.text(ctx, r.Tco.toFixed(1) + "°C", x0, y + 46, { size: 11, color: "#1d4ed8" }); }
    else { D.arrow(ctx, x0, y + 30, x0 + 58, y + 30, "#1d4ed8", 3); D.text(ctx, S.p.Tci + "°C", x0, y + 46, { size: 11, color: "#1d4ed8" }); D.arrow(ctx, x1 - 58, y + 30, x1, y + 30, "#1d4ed8", 3); D.text(ctx, r.Tco.toFixed(1) + "°C", x1, y + 46, { size: 11, color: "#1d4ed8", align: "right" }); }
  },
  readouts: S => [["C<sub>h</sub>", (S.res.Ch / 1000).toFixed(3), "kW/K"], ["C<sub>c</sub>", (S.res.Cc / 1000).toFixed(3), "kW/K"], ["C<sub>r</sub>", S.res.Cr.toFixed(4)], ["NTU", S.res.NTU.toFixed(4)], ["ε", S.res.eps.toFixed(4)], ["q", (S.res.q / 1000).toFixed(3), "kW"], ["T<sub>h,o</sub>", S.res.Tho.toFixed(2), "°C"], ["T<sub>c,o</sub>", S.res.Tco.toFixed(2), "°C"]],
  plots: [{ id: "e", title: "ε vs NTU at the current C_r", make(S) { const N = VLab.linspace(0.01, 5, 120), Cr = S.res.Cr, c = S.cfg; return { xlabel: "NTU", ylabel: "ε", ylim: [0, 1], legend: "br", series: [["cnt", "counter"], ["st", "1-2 shell&tube"], ["cf", "cross unmixed"], ["par", "parallel"]].map(([k, n]) => ({ name: n, pts: N.map(x => [x, c.eps(k, x, Cr)]), dash: k !== S.p.cfg, width: k === S.p.cfg ? 3 : 1.5 })), marks: [{ x: S.res.NTU, y: S.res.eps, color: "#c2410c" }] }; } },
    { id: "c", title: "Chart for this configuration (C_r = 0, .25, .5, .75, 1)", make(S) { const N = VLab.linspace(0.01, 5, 100); return { xlabel: "NTU", ylabel: "ε", ylim: [0, 1], legend: "br", series: [0, .25, .5, .75, 1].map(Cr => ({ name: "Cr " + Cr, pts: N.map(x => [x, S.cfg.eps(S.p.cfg, x, Cr)]) })), marks: [{ x: S.res.NTU, y: S.res.eps, color: "#111" }] }; } }],
  record: { cols: ["config", "UA (kW/K)", "NTU", "ε", "q (kW)", "T<sub>h,o</sub>", "T<sub>c,o</sub>"], dp: [null, 2, 3, 4, 3, 2, 2], row: S => [S.p.cfg, S.p.UA, S.res.NTU, S.res.eps, S.res.q / 1000, S.res.Tho, S.res.Tco] },
  checks: [{ label: "NTU", unit: "", answer: S => S.res.NTU, tol: .02 }, { label: "Effectiveness ε", unit: "", answer: S => S.res.eps, tol: .02 }, { label: "Hot outlet T<sub>h,o</sub>", unit: "°C", answer: S => S.res.Tho, tol: .01 }, { label: "Cold outlet T<sub>c,o</sub>", unit: "°C", answer: S => S.res.Tco, tol: .01 }],
  viva: [["When is ε–NTU preferable to LMTD?", "For rating problems, where outlet temperatures are unknown. LMTD would need iteration; ε–NTU gives them directly."],
    ["What is the maximum possible heat transfer?", "q<sub>max</sub> = C<sub>min</sub>(T<sub>h,i</sub> − T<sub>c,i</sub>): the fluid with the smaller capacity rate undergoes the largest possible temperature change."],
    ["Why does ε level off at large NTU?", "The temperature difference driving heat transfer becomes tiny, so extra area adds little. For parallel flow ε is capped at 1/(1+C<sub>r</sub>)."],
    ["Why is C<sub>r</sub> = 0 for a condenser?", "The condensing fluid's temperature doesn't change, so its effective c<sub>p</sub> and C are infinite."]]
});
